import { supabaseAdmin } from "@/services/supabase/queries";
import { getCustomerGps, getMaterialTypes } from "@/services/supabase/queries";
import { resolveMaterial } from "@/engines/material-resolver";
import { tryQuoteMaterialPrice } from "@/engines/quote-price";
import { readCommissionRate } from "@/engines/commission";
import { previewDocumentCreate } from "@/gateway/actions";
import type { DataScope } from "@/core/authority/data-scope";
import {
  SYSTEM_RUN_TITLE_PREFIX,
  SYSTEM_RUN_EVENT_TYPE,
  appendSystemRunEvent,
  newSystemRunId,
  type SystemRunEvent,
} from "./systemRunStore";

/**
 * ONE real process: a received material request → resource match → price →
 * commission calculation → quotation preview.
 *
 * Every processor below already existed; this file only connects them and
 * records what each one actually received and returned. Nothing is written to
 * a business table and nothing is sent to a customer — the run is read-only
 * except for the event log itself. Failures are recorded, never replaced with
 * an invented success.
 */
export async function runQuotationProcess(args: {
  ownerProfileId: string;
  scope: DataScope;
  sourceEventId?: string | null;
  materialText?: string | null;
  quantity?: number | null;
}): Promise<{ runId: string; status: "completed" | "blocked" | "failed"; title: string }> {
  const runId = newSystemRunId();
  const startedAt = Date.now();
  const title = `${SYSTEM_RUN_TITLE_PREFIX}คำขอราคา → ใบเสนอราคา`;
  const processors = new Set<string>();
  const tables = new Set<string>();
  let seq = 0;

  const record = async (
    step: SystemRunEvent["step"],
    actor: string,
    to: string,
    text: string,
    status: SystemRunEvent["status"] = "ok",
    extra: { capability?: string | null; processor?: string | null } = {},
  ) => {
    seq += 1;
    const ok = await appendSystemRunEvent({
      runId,
      ownerProfileId: args.ownerProfileId,
      title,
      seq,
      event: { step, actor, to, text, status, ...extra },
    });
    if (!ok) throw new Error("SYSTEM_RUN_EVENT_WRITE_FAILED");
    if (extra.processor) processors.add(extra.processor);
  };

  const finish = async (status: "completed" | "blocked" | "failed", summary: string) => {
    const elapsed = Date.now() - startedAt;
    const stats =
      `ประมวลผล ${seq} เหตุการณ์ · ใช้ตัวประมวลผล ${processors.size} ตัว ` +
      `(${[...processors].join(", ") || "none"}) · แตะตาราง ${tables.size} ตาราง ` +
      `(${[...tables].join(", ") || "none"}) · ใช้เวลา ${elapsed} ms`;
    seq += 1;
    await appendSystemRunEvent({
      runId,
      ownerProfileId: args.ownerProfileId,
      title,
      seq,
      runStatus: status,
      summary,
      event: {
        step: "result",
        actor: "DNA OS · WorkspaceFrame",
        to: "ผู้ใช้ (Workspace chat)",
        status: status === "completed" ? "ok" : status,
        text: `ผลลัพธ์สุดท้าย: ${summary}\n${stats}`,
        capability: "workspace.system_run",
        processor: "systemRunStore",
      },
    });
    return { runId, status, title };
  };

  try {
    await record(
      "request",
      "ผู้ใช้ (Workspace) → /api/workspace/system-runs",
      "ตัวรับคำสั่ง Workspace",
      `เริ่มกระบวนการตรวจสอบด้วยคำสั่งของผู้ใช้ · ยังไม่มีการส่งข้อมูลออกนอกระบบ · ` +
        `อ้างอิงเหตุการณ์จริง ${args.sourceEventId ? args.sourceEventId : "(เลือกจากเหตุการณ์ล่าสุด)"}`,
      "ok",
      { capability: "workspace.system_run.start", processor: "system-runs route" },
    );

    // ── 1. Real received request ────────────────────────────────────────────
    let query = supabaseAdmin()
      .from("business_events")
      .select(
        "id, event_code, event_type, title, description, material_text, quantity, quantity_unit, destination, partner_id, contact_name, created_at",
      )
      .neq("event_type", SYSTEM_RUN_EVENT_TYPE)
      .not("material_text", "is", null)
      .not("quantity", "is", null)
      .not("partner_id", "is", null);

    if (args.sourceEventId) query = query.eq("id", args.sourceEventId);
    else query = query.order("created_at", { ascending: false }).limit(1);

    const { data: source, error: sourceError } = await query.maybeSingle();
    tables.add("business_events");
    if (sourceError || !source) {
      await record(
        "request",
        "business_events",
        "ตัวรับคำสั่ง Workspace",
        `ไม่พบเหตุการณ์คำขอราคาจริงในระบบ (${sourceError?.message ?? "no matching event"}) — หยุดก่อนประมวลผล`,
        "blocked",
        { capability: "business_events.read", processor: "canonical business_events" },
      );
      return await finish("blocked", "ติดขัดที่ขั้นตอนรับคำขอ: ไม่พบเหตุการณ์จริง");
    }

    const sourceText = [source.title, source.description].filter(Boolean).join(" · ");
    const maskedLineUser = source.contact_name ? "มีชื่อผู้ติดต่อ" : "ไม่ระบุชื่อ";
    await record(
      "request",
      "LINE webhook → business_events (ตัวสร้างเหตุการณ์)",
      "ตัวรับคำสั่ง Workspace",
      `รับข้อมูลจริงจาก LINE แล้ว: เหตุการณ์ ${source.event_code ?? source.id.slice(0, 8)} ` +
        `เวลา ${source.created_at} · ข้อความ/ข้อมูลที่รับเข้ามา: "${sourceText}" · ` +
        `วัสดุที่แปลงได้: ${source.material_text} · จำนวน ${source.quantity} ${source.quantity_unit ?? ""} · ` +
        `สถานที่: ${source.destination ?? "ไม่ระบุ"} · ผู้ติดต่อ: ${maskedLineUser}`,
      "ok",
      { capability: "business_events.read", processor: "canonical business_events" },
    );

    const requestedQuantity = Number(args.quantity ?? source.quantity ?? 0);
    if (!requestedQuantity || requestedQuantity <= 0) {
      await record("request", "ตัวรับคำสั่ง Workspace", "ผู้ใช้", "จำนวนวัสดุไม่ถูกต้อง — หยุดก่อนประมวลผล", "blocked");
      return await finish("blocked", "ติดขัดที่ขั้นตอนรับคำขอ: จำนวนไม่ถูกต้อง");
    }

    // ── 2. Resource check ───────────────────────────────────────────────────
    const materialTypes = await getMaterialTypes();
    tables.add("material_types");
    const requestedMaterial = (args.materialText ?? source.material_text ?? "").trim();
    const match = resolveMaterial(requestedMaterial, materialTypes);
    await record(
      "resource",
      "ตัวรับคำสั่ง Workspace",
      "engines/material-resolver",
      `ตรวจทรัพยากรสำหรับข้อความ "${requestedMaterial}" จากทะเบียนวัสดุจริง ${materialTypes.length} รายการ · ` +
        `ผล: ${match.matched ? `ตรงกับ ${match.matched.name}` : match.candidates.length > 0 ? `กำกวม (${match.candidates.map((c) => c.name).join(", ")})` : "ไม่พบวัสดุที่ตรง"}`,
      match.matched ? "ok" : "blocked",
      { capability: "material.list", processor: "material-resolver" },
    );

    if (!match.matched) {
      if (match.candidates.length > 0) {
        await record(
          "resource",
          "engines/material-resolver",
          "ผู้ใช้ (Workspace)",
          `ต้องขอคำยืนยันวัสดุก่อนดำเนินการ: คำขอเดิม "${requestedMaterial}" ตรงได้หลายรายการ ` +
            `(${match.candidates.map((c) => c.name).join(", ")}) — ยังไม่เรียกราคาเพื่อไม่ให้เดาวัสดุ`,
          "blocked",
          { capability: "material.list", processor: "material-resolver" },
        );
        return await finish("blocked", "ติดขัดที่ขั้นตอนตรวจทรัพยากร: วัสดุกำกวม ต้องยืนยันก่อน");
      }
      return await finish("blocked", "ติดขัดที่ขั้นตอนตรวจทรัพยากร: ไม่พบวัสดุ");
    }

    const materialName = match.matched.name;
    if (args.materialText && args.materialText.trim() !== (source.material_text ?? "").trim()) {
      await record(
        "resource",
        "ผู้ใช้ (Workspace)",
        "engines/material-resolver",
        `ผู้ใช้ยืนยันวัสดุที่ต้องการ: "${args.materialText}" → ใช้ ${materialName} ในการเรียกราคา ` +
          `(คำขอเดิม "${source.material_text}")`,
        "ok",
        { capability: "workspace.system_run.clarify", processor: "material-resolver" },
      );
    }

    // ── 3. Real pricing ─────────────────────────────────────────────────────
    const gps = await getCustomerGps(String(source.partner_id), args.scope);
    tables.add("customer_sites");
    tables.add("company_line_links");
    if (!gps) {
      await record(
        "pricing",
        "engines/quote-price",
        "ผู้ใช้ (Workspace)",
        "ไม่มีพิกัดลูกค้าในระบบ จึงเรียกราคาไม่ได้ (ระบบไม่เดาพิกัด)",
        "blocked",
        { capability: "quote.price", processor: "quote-price" },
      );
      return await finish("blocked", "ติดขัดที่ขั้นตอนเรียกราคา: ไม่มีพิกัดลูกค้า");
    }

    const quote = await tryQuoteMaterialPrice(materialName, requestedQuantity, gps);
    tables.add("pit_materials");
    await record(
      "pricing",
      "engines/quote-price",
      "engines/commission",
      quote.ok
        ? `เรียกราคาจริงสำเร็จ: ${quote.text} · ข้อมูลส่งต่อ: ราคาฐาน ${quote.unitPrice} บาท/${quote.quantityUnit ?? "หน่วย"}, ` +
            `ระยะทาง ${quote.distanceKm?.toFixed(2)} กม., บ่ออ้างอิง ${quote.pitProfileId ? quote.pitProfileId.slice(0, 8) : "-"}`
        : `เรียกราคาไม่สำเร็จ: ${quote.text} — หยุดโดยไม่สร้างตัวเลขแทน`,
      quote.ok ? "ok" : "blocked",
      { capability: "quote.price", processor: "quote-price" },
    );
    if (!quote.ok || quote.unitPrice == null) {
      return await finish("blocked", `ติดขัดที่ขั้นตอนเรียกราคา: ${quote.text}`);
    }

    // ── 4. Commission calculation ───────────────────────────────────────────
    let rate: number;
    try {
      rate = await readCommissionRate();
      tables.add("app_configs");
    } catch (error) {
      const message = error instanceof Error ? error.message : "commission config unavailable";
      await record(
        "calculation",
        "engines/commission",
        "ผู้ใช้ (Workspace)",
        `คำนวณค่าคอมมิชชันไม่ได้ เพราะอ่านอัตราจาก app_configs ไม่สำเร็จ (${message}) — หยุดแบบ fail-closed`,
        "blocked",
        { capability: "pricing.commission", processor: "commission" },
      );
      return await finish("blocked", "ติดขัดที่ขั้นตอนคำนวณ: ไม่มีอัตราค่าคอมมิชชันที่ยืนยันได้");
    }

    const unitPriceCustomer = quote.unitPrice * (1 + rate);
    const totalCustomer = unitPriceCustomer * requestedQuantity;
    await record(
      "calculation",
      "engines/commission",
      "gateway/actions",
      `คำนวณจริง: ราคาฐาน ${quote.unitPrice} × ${requestedQuantity} ${quote.quantityUnit ?? "หน่วย"} = ` +
        `${(quote.unitPrice * requestedQuantity).toLocaleString()} บาท · ค่าคอมมิชชันแพลตฟอร์ม ${(rate * 100).toFixed(2)}% · ` +
        `ราคาลูกค้า ${unitPriceCustomer.toLocaleString()} บาท/${quote.quantityUnit ?? "หน่วย"} · ยอดรวม ${totalCustomer.toLocaleString()} บาท ` +
        `(ยังไม่รวมค่าขนส่ง — กระบวนการนี้ใช้เส้นทางราคาวัสดุของ LINE)`,
      "ok",
      { capability: "pricing.commission", processor: "commission" },
    );

    // ── 5. Quotation preview (existing gateway; no document is created) ─────
    const { data: company } = await supabaseAdmin()
      .from("companies")
      .select("name")
      .eq("id", String(source.partner_id))
      .maybeSingle();
    tables.add("companies");
    const partyName = company?.name ?? "ลูกค้า";

    const preview = await previewDocumentCreate({
      document_type: "quotation",
      party_name: partyName,
      customer_company_id: String(source.partner_id),
      net_amount: totalCustomer,
      items: [
        {
          description: materialName,
          qty: requestedQuantity,
          unit: quote.quantityUnit ?? "คิว",
          unitPrice: unitPriceCustomer,
        },
      ],
      note: "ตัวอย่างจากการทดสอบกระบวนการ — ยังไม่ส่งและยังไม่ออกเอกสารจริง",
    });
    tables.add("kv_cache");
    const previewData = preview.preview as
      | { document_number?: string; summary?: { total?: number }; will_create?: { table?: string } }
      | undefined;

    await record(
      "quotation",
      "gateway/actions.previewDocumentCreate",
      "engines/documents",
      preview.ok
        ? `สร้างตัวอย่างใบเสนอราคาสำเร็จ: เลขที่ ${previewData?.document_number} · คู่ค้า ${partyName} · ` +
            `ยอดรวม ${Number(previewData?.summary?.total ?? totalCustomer).toLocaleString()} บาท · ` +
            `จะเขียนลงตาราง ${String(previewData?.will_create?.table ?? "standalone_documents")} เมื่อยืนยัน · ` +
            `ออก preview token แล้ว (ไม่แสดงและไม่ใช้ token ในข้อความนี้)`
        : `สร้างตัวอย่างใบเสนอราคาไม่สำเร็จ: ${preview.error} — ไม่มีเอกสารถูกเขียน`,
      preview.ok ? "ok" : "failed",
      { capability: "document.preview", processor: "previewDocumentCreate" },
    );

    if (!preview.ok) {
      return await finish("blocked", `ติดขัดที่ขั้นตอนสร้างใบเสนอราคา: ${preview.error}`);
    }

    // ── 6. Outbound: intentionally not executed ─────────────────────────────
    await record(
      "delivery",
      "gateway/actions",
      "registry/communication.sendLineMessage",
      "ยังไม่ส่งข้อความหรือเอกสารออกไป: การทดสอบนี้เป็นโหมดตรวจสอบ (dry-run) และยังไม่ได้รับอนุญาตให้ส่งจริง · " +
        "ช่องทางที่เตรียมไว้คือ LINE send-document ของผู้ใช้รายนี้ · ไม่มีการเรียกผู้ให้บริการภายนอก",
      "info",
      { capability: "communication.sendLineMessage", processor: "none (not invoked)" },
    );

    return await finish(
      "completed",
      `ตัวอย่างใบเสนอราคา ${previewData?.document_number} ยอด ${Number(previewData?.summary?.total ?? totalCustomer).toLocaleString()} บาท ` +
        `พร้อมส่ง · ยังไม่ส่งจริงและยังไม่เขียนเอกสาร (dry-run)`,
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "unknown error";
    const safeMessage = /KEY|SECRET|TOKEN|SERVICE_ROLE|PASSWORD/i.test(message)
      ? "internal error (redacted)"
      : message;
    seq += 1;
    await appendSystemRunEvent({
      runId,
      ownerProfileId: args.ownerProfileId,
      title,
      seq,
      runStatus: "failed",
      summary: `หยุดเพราะข้อผิดพลาด: ${safeMessage}`,
      event: {
        step: "result",
        actor: "DNA OS · system run",
        to: "ผู้ใช้ (Workspace)",
        status: "failed",
        text: `กระบวนการหยุดเพราะข้อผิดพลาด: ${safeMessage}`,
        capability: "workspace.system_run",
        processor: "systemRunStore",
      },
    }).catch(() => undefined);
    return { runId, status: "failed", title };
  }
}

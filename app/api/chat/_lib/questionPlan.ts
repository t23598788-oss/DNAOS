/**
 * QUESTION PLAN — ประสานหลายเครื่องยนต์เดิมสำหรับคำถามที่มีหลายองค์ประกอบ
 * (Workspace selection/composition layer, owner 2026-12-11)
 *
 * หลักการ: แต่ละองค์ประกอบของคำถาม (จาก questionFrame.parseQuestion) ถูกจับคู่กับ
 * คำสั่ง/ตัวอ่านที่มีอยู่จริงในทะเบียน + capabilityCanAnswer เดิม แล้วรันผ่าน
 * ฟังก์ชันเดิมเท่านั้น (dispatcher / timelineResult / documentResult /
 * accountFinanceResult / businessCommandResult / systemInfoResult) — ไม่มี
 * reader ใหม่ ไม่มี AI และไม่มีการคำนวณข้อมูลใหม่
 *
 * หลังรันทุกองค์ประกอบ ระบบตรวจ "ความครบถ้วนเทียบคำถามต้นฉบับ" ก่อนแสดงผล:
 *   answered   = อ่านได้และมีข้อมูลจริง
 *   empty      = อ่านสำเร็จแต่ไม่มีข้อมูล
 *   unsupported= ไม่มีคำสั่ง/ตัวอ่านที่ผูกกับหัวข้อนั้นในทะเบียน
 *   denied     = ถูกปฏิเสธโดย DataScope/สิทธิ์เดิม
 *   failed     = อ่านไม่สำเร็จ
 * ผลที่ขาดจะถูกแสดงเป็น "ส่วนที่ยังขาด" พร้อม reader ที่ต้องมี — ไม่เดาคำตอบ
 */
import type { DataScope } from "@/core/authority/data-scope";
import type { DisplayBlock } from "@/presentation/business-display/businessDisplayModel";
import type { ChatResult } from "./chatResultTypes";
import type { ParsedQuestion, QuestionComponent, QuestionFrame } from "./questionFrame";
import { capabilityCanAnswer } from "./questionFrame";
import { accountFinanceResult } from "./accountFinance";
import { businessCommandResult } from "./businessCommand";
import { systemInfoResult } from "./systemInfoResult";
import {
  dispatcherTableResult,
  documentIntentType,
  documentResult,
  financeResult,
  messageInboxResult,
  timelineResult,
} from "./resultContract";

export interface PlanContext {
  request: Request;
  scope: DataScope;
  actorProfileId: string;
  traceId: string;
}

export type ComponentStatus = "answered" | "empty" | "unsupported" | "denied" | "failed";

export interface ComponentRead {
  index: number;
  question: string;
  topic: QuestionFrame["topic"];
  reader: string | null;
  status: ComponentStatus;
  detail: string;
  rowCount: number;
  result?: ChatResult;
  /** ใช้ผลขององค์ประกอบก่อนหน้า (reader+ตัวตนเดียวกัน) — ไม่แสดง block ซ้ำ */
  dedupeOf?: number;
}

export interface CoverageReport {
  total: number;
  answered: number;
  gaps: ComponentRead[];
  reads: string[];
  account: { scopeMode: string; profileId: string | null; label: string };
}

type Resolver = { reader: string; run: () => Promise<ChatResult | null> };
/** คำถามระบุราย/เอกสารเฉพาะ แต่ระบบสกัดตัวตนไม่ได้ → ห้ามตอบด้วยข้อมูลกว้างกว่า */
type Skip = { skip: string };

/** คำบอกว่าคำถามเจาะจงรายใดรายหนึ่ง (แม้สกัดชื่อไม่ได้) */
const NAMED_CUE = /(บริษัท|ลูกค้า|คู่ค้า|พาร์ทเนอร์|นิติบุคคล|บุคคล|ร้าน|ผู้ขาย)\s*\S/;

/** จับคู่องค์ประกอบ → คำสั่ง/ตัวอ่านเดิม (ไม่มีชื่อคำสั่งใหม่) */
function resolveComponent(
  component: QuestionComponent,
  ctx: PlanContext,
): Resolver | Skip | null {
  const frame = component.frame;
  const named = frame.party.kind === "named-party" ? frame.party.name : null;
  const raw = component.raw;

  switch (frame.topic) {
    case "system-info":
      return { reader: "capability registry (registry.load + capabilityRegistryAccess + existence.json)", run: () => systemInfoResult() };

    case "message-inbox":
      return { reader: "/api/workspace/messages", run: () => messageInboxResult(ctx.request) };

    case "finance-statement":
    case "finance-cash":
    case "finance-aggregate": {
      const verdict = capabilityCanAnswer(frame, "finance.summary");
      if (!verdict.adequate) return { skip: verdict.reason };
      if (ctx.scope.mode === "platform") {
        return { reader: "/api/admin/finance-summary", run: () => financeResult(ctx.request) };
      }
      return {
        reader: "accountFinanceResult (document_canonical + payment_allocations + company_debt_current + expenses)",
        run: async () => (await accountFinanceResult(ctx.scope, ctx.actorProfileId)).result,
      };
    }

    case "debt":
      if (named) {
        return { reader: "partner.find → partner.timeline + debt.all + invoice.payments", run: () => timelineResult(ctx.request, named) };
      }
      if (NAMED_CUE.test(raw)) {
        return { skip: "ระบุคู่ค้ารายเดียวแต่ระบบสกัดชื่อไม่ได้ (ชื่อสั้น/ติดวลี) — ไม่ใช้ยอดรวมทั้งบัญชีแทนคำถามรายนี้" };
      }
      return { reader: "debt.list", run: () => dispatcherTableResult("debt.list", {}) };

    case "partner-dossier":
      if (named) {
        return { reader: "partner.find → profile + timeline + debts + payments + messages + locations", run: () => timelineResult(ctx.request, named) };
      }
      return { skip: "ไม่มีชื่อคู่ค้ารายเดียวที่ชัดเจนในอนุประโยคนี้ — ไม่เดาราย" };

    case "partner-list":
      return { reader: "partner.list", run: () => dispatcherTableResult("partner.list", {}) };

    case "job-list":
      return { reader: "job.list", run: () => dispatcherTableResult("job.list", {}) };

    case "material-list":
      return { reader: "material.list", run: () => dispatcherTableResult("material.list", {}) };

    case "document-list":
      return { reader: "document.list", run: () => dispatcherTableResult("document.list", {}) };

    case "receipt-evidence":
      // receipt_documents ไม่มี owner_user_id — ต้องอ่านผ่านเส้นทางที่กรองด้วย
      // customer_company_id ของบัญชีนี้เท่านั้น (businessCommandResult เดิม)
      return {
        reader: "receipt.list (กรองด้วยบริษัทของบัญชีนี้)",
        run: () => businessCommandResult(raw, ctx.scope),
      };

    case "document-single": {
      const docType = documentIntentType(raw);
      if (!docType) return { skip: "ระบุเอกสารแต่ไม่รู้ชนิด/เลขเอกสารที่ชัดเจน" };
      return { reader: `document.list + getDocumentDetail (${docType})`, run: () => documentResult(ctx.request, docType, raw) };
    }

    default:
      return null;
  }
}

function isEmptyResult(result: ChatResult): boolean {
  if (result.type === "table") return result.table.rows.length === 0;
  if (result.type === "timeline") return result.items.length === 0;
  if (result.type === "sections") return result.blocks.length === 0;
  if (result.type === "text") return result.text.trim().length === 0;
  return false;
}

function rowCountOf(result: ChatResult | undefined): number {
  if (!result) return 0;
  if (result.type === "table") return result.table.rows.length;
  if (result.type === "timeline") return result.items.length;
  if (result.type === "finance_summary") return result.table.rows.length;
  if (result.type === "sections") return result.blocks.length;
  return 1;
}

function toBlocks(result: ChatResult, prefix: string, title: string): DisplayBlock[] {
  switch (result.type) {
    case "table":
      return [{ kind: "table", id: `${prefix}-table`, title, columns: result.table.columns, rows: result.table.rows }];
    case "sections":
      return result.blocks.map((block, i) => ({ ...block, id: `${prefix}-${block.id ?? i}` }));
    case "finance_summary":
      return [
        {
          kind: "fields",
          id: `${prefix}-summary`,
          title,
          fields: result.summary.map((f, i) => ({ kind: "field" as const, id: `${prefix}-f${i}`, label: f.label, value: f.value })),
        },
        { kind: "table", id: `${prefix}-table`, title: result.title, columns: result.table.columns, rows: result.table.rows },
      ];
    case "timeline":
      return [
        {
          kind: "table",
          id: `${prefix}-timeline`,
          title,
          columns: [
            { key: "date", label: "วันที่" },
            { key: "title", label: "เหตุการณ์" },
            { key: "status", label: "สถานะ" },
            { key: "amount", label: "จำนวนเงิน" },
          ],
          rows: result.items.slice(0, 20).map((item) => [
            String(item.date ?? "—"),
            String(item.title ?? "—"),
            String(item.status ?? "—"),
            item.amount === null || item.amount === undefined ? "—" : `${Number(item.amount).toLocaleString("th-TH")} THB`,
          ]),
        },
      ];
    case "document":
      return [{ kind: "document", id: `${prefix}-document`, title, html: result.html }];
    case "text":
      return [
        {
          kind: "lines",
          id: `${prefix}-text`,
          title,
          items: result.text.split("\n").filter(Boolean).map((line, i) => ({ kind: "text" as const, id: `${prefix}-l${i}`, text: line })),
        },
      ];
    case "narrative":
      // คำอธิบายเชิงธุรกิจในคำถามหลายองค์ประกอบ — ย่อหน้าตามจริง + ลิงก์หน้าจอ
      return [
        {
          kind: "lines",
          id: `${prefix}-narrative`,
          title: result.title || title,
          items: [
            ...result.paragraphs.map((paragraph, i) => ({ kind: "text" as const, id: `${prefix}-n${i}`, text: paragraph })),
            ...result.links.map((link, i) => ({ kind: "text" as const, id: `${prefix}-nl${i}`, text: `${link.label}: ${link.href}` })),
          ],
        },
      ];
    case "error":
      return [
        {
          kind: "lines",
          id: `${prefix}-error`,
          title,
          items: [{ kind: "text" as const, id: `${prefix}-e0`, text: `${result.code ?? "QUERY_FAILED"}: ${result.message}` }],
        },
      ];
    default:
      return [];
  }
}

/**
 * รันทุกองค์ประกอบ แล้วตรวจความครบถ้วนก่อนแสดงผล
 * - reader เดียวกันกับตัวตนเดียวกัน (เช่น "สรุปการเงิน" + "เงินสดคงเหลือของบริษัท")
 *   จะรันจริงครั้งเดียวและใช้ผลร่วมกัน (ไม่ยิงอ่านซ้ำ)
 */
export async function runQuestionPlan(
  question: ParsedQuestion,
  ctx: PlanContext,
): Promise<{ result: ChatResult; coverage: CoverageReport }> {
  const reads: ComponentRead[] = [];
  const cache = new Map<string, Promise<{ result: ChatResult | null; status: ComponentStatus; detail: string }>>();
  const keyOwner = new Map<string, number>();

  for (let i = 0; i < question.components.length; i += 1) {
    const component = question.components[i];
    const resolver = resolveComponent(component, ctx);
    if (resolver && "skip" in resolver) {
      reads.push({
        index: i,
        question: component.raw,
        topic: component.frame.topic,
        reader: null,
        status: "unsupported",
        detail: resolver.skip,
        rowCount: 0,
      });
      continue;
    }
    if (!resolver) {
      reads.push({
        index: i,
        question: component.raw,
        topic: component.frame.topic,
        reader: null,
        status: "unsupported",
        detail: "ไม่มีคำสั่ง/ตัวอ่านในทะเบียนที่ผูกกับหัวข้อนี้ (capabilityCanAnswer ไม่ผ่าน)",
        rowCount: 0,
      });
      continue;
    }

    const key = `${resolver.reader}|${component.frame.party.name ?? ""}`;
    const firstOwner = keyOwner.get(key);
    if (firstOwner === undefined) keyOwner.set(key, i);
    let pending = cache.get(key);
    if (!pending) {
      pending = (async () => {
        try {
          const result = await resolver.run();
          if (!result) return { result: null, status: "unsupported" as ComponentStatus, detail: "ตัวอ่านไม่คืนผลสำหรับคำถามนี้" };
          if (result.type === "error") {
            const status: ComponentStatus = result.code === "ACCESS_DENIED" ? "denied" : "failed";
            return { result, status, detail: result.message };
          }
          if (isEmptyResult(result)) return { result, status: "empty" as ComponentStatus, detail: "อ่านสำเร็จแต่ไม่มีข้อมูลในขอบเขตบัญชีนี้" };
          return { result, status: "answered" as ComponentStatus, detail: "อ่านข้อมูลจริงสำเร็จ" };
        } catch (error) {
          return {
            result: null,
            status: "failed" as ComponentStatus,
            detail: error instanceof Error ? error.message : "อ่านข้อมูลไม่สำเร็จ",
          };
        }
      })();
      cache.set(key, pending);
    }
    const outcome = await pending;

    reads.push({
      index: i,
      question: component.raw,
      topic: component.frame.topic,
      reader: resolver.reader,
      status: outcome.status,
      detail: outcome.detail,
      rowCount: rowCountOf(outcome.result ?? undefined),
      result: outcome.result ?? undefined,
      ...(firstOwner !== undefined ? { dedupeOf: firstOwner } : {}),
    });
  }

  const gaps = reads.filter((read) => read.status !== "answered");
  const readers = [...new Set(reads.map((read) => read.reader).filter((value): value is string => Boolean(value)))];
  const coverage: CoverageReport = {
    total: reads.length,
    answered: reads.length - gaps.length,
    gaps,
    reads: readers,
    account: {
      scopeMode: ctx.scope.mode,
      profileId: ctx.scope.profileId ?? ctx.actorProfileId ?? null,
      label:
        ctx.scope.mode === "platform"
          ? "ผู้ดูแลระบบ (platform scope)"
          : ctx.scope.mode === "organization"
            ? `บัญชีของฉัน ใน ${ctx.scope.organizationIds.length} องค์กร`
            : "บัญชีของฉัน",
    },
  };

  const blocks: DisplayBlock[] = [];
  reads
    .filter((read) => read.status === "answered" && read.result && read.dedupeOf === undefined)
    .forEach((read) => {
      const shared = reads.filter((other) => other.dedupeOf === read.index).map((other) => `ส่วนที่ ${other.index + 1}`);
      const suffix = shared.length > 0 ? ` (ตอบร่วมกับ ${shared.join(", ")} — ข้อมูลชุดเดียวกัน ไม่แสดงซ้ำ)` : "";
      blocks.push(...toBlocks(read.result as ChatResult, `c${read.index}`, `ส่วนที่ ${read.index + 1}: ${read.question}${suffix}`));
    });

  if (gaps.length > 0) {
    blocks.push({
      kind: "lines",
      id: "coverage.gaps",
      title: `ส่วนที่ยังขาด (${gaps.length} จาก ${reads.length} องค์ประกอบ)`,
      items: gaps.map((gap, i) => ({
        kind: "text" as const,
        id: `coverage-gap-${i}`,
        text: `• ${gap.question} — ${gap.status}: ${gap.detail}${gap.reader ? ` (ตัวอ่าน: ${gap.reader})` : ""}`,
      })),
    });
  }

  blocks.push({
    kind: "fields",
    id: "coverage.evidence",
    title: "หลักฐานการดำเนินงาน (ตรวจครบถ้วนก่อนแสดงผล)",
    fields: [
      { kind: "field" as const, id: "cov-total", label: "องค์ประกอบที่ตรวจ", value: `${coverage.total} (ตอบได้ ${coverage.answered} · ขาด ${gaps.length})` },
      { kind: "field" as const, id: "cov-account", label: "บัญชีที่ใช้ตอบ", value: coverage.account.label },
      { kind: "field" as const, id: "cov-readers", label: "คำสั่ง/เครื่องยนต์ที่อ่านจริง", value: coverage.reads.join(" · ") || "—" },
      { kind: "field" as const, id: "cov-trace", label: "Trace", value: ctx.traceId },
    ],
  });

  return { result: { type: "sections", blocks }, coverage };
}

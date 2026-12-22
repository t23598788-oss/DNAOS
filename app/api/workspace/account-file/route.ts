import { NextResponse } from "next/server";
import { requireAuth } from "@/core/auth/requireAuth";
import { supabaseAdmin } from "@/services/supabase/queries";
import { listOwnedLineAccounts } from "@/engines/connect/contactState";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const chunk = <T,>(rows: T[], size = 100): T[][] => {
  const out: T[][] = [];
  for (let i = 0; i < rows.length; i += size) out.push(rows.slice(i, i + size));
  return out;
};

/**
 * Opens one stored object only if the authenticated session user provably owns
 * the row that references it (owned document artefact, or attachment on a
 * message from an owned LINE channel). A path parameter is never trusted alone.
 */
export async function GET(req: Request) {
  const auth = await requireAuth();
  if (auth instanceof NextResponse) {
    auth.headers.set("Cache-Control", "private, no-store");
    return auth;
  }

  const path = new URL(req.url).searchParams.get("path") ?? "";
  if (!path || path.includes("..") || path.startsWith("/")) {
    return NextResponse.json({ ok: false, error: "INVALID_PATH" }, { status: 400 });
  }

  const db = supabaseAdmin();
  const ownerId = auth.id;

  const ownedInvoiceIds = (await db.from("invoices")
    .select("id").eq("owner_user_id", ownerId).limit(2000)).data?.map(r => r.id) ?? [];
  const ownedStandaloneIds = (await db.from("standalone_documents")
    .select("id").eq("owner_user_id", ownerId).limit(2000)).data?.map(r => r.id) ?? [];

  const versionIds: string[] = [];
  for (const part of chunk(ownedInvoiceIds)) {
    const rows = await db.from("document_versions").select("id").in("invoice_id", part).limit(2000);
    versionIds.push(...(rows.data ?? []).map(r => r.id));
  }
  for (const part of chunk(ownedStandaloneIds)) {
    const rows = await db.from("document_versions").select("id").in("standalone_document_id", part).limit(2000);
    versionIds.push(...(rows.data ?? []).map(r => r.id));
  }

  let owned = false;
  for (const part of chunk(versionIds)) {
    const row = await db.from("document_artifacts")
      .select("id").eq("storage_path", path).in("document_version_id", part).limit(1);
    if (row.error) {
      return NextResponse.json({ ok: false, error: "FILE_INDEX_UNAVAILABLE" }, { status: 503 });
    }
    if ((row.data ?? []).length) { owned = true; break; }
  }

  if (!owned) {
    // attachment on a message inside a conversation this account owns
    const convByOwner = await db.from("conversations")
      .select("id").eq("owner_user_id", ownerId).limit(2000);
    if (convByOwner.error) {
      return NextResponse.json({ ok: false, error: "OWNER_SCOPE_UNAVAILABLE" }, { status: 503 });
    }
    const conversationIds = new Set((convByOwner.data ?? []).map(c => c.id));

    const accounts = await listOwnedLineAccounts(db, ownerId);
    const accountIds = accounts.map(a => a.externalAccountId);
    if (accountIds.length) {
      const convByAccount = await db.from("conversations")
        .select("id").in("external_account_id", accountIds).limit(2000);
      if (convByAccount.error) {
        return NextResponse.json({ ok: false, error: "OWNER_SCOPE_UNAVAILABLE" }, { status: 503 });
      }
      for (const c of convByAccount.data ?? []) conversationIds.add(c.id);
    }

    for (const part of chunk([...conversationIds])) {
      const msgs = await db.from("messages")
        .select("id").eq("provider", "line").in("conversation_id", part).limit(2000);
      if (msgs.error) {
        return NextResponse.json({ ok: false, error: "OWNER_SCOPE_UNAVAILABLE" }, { status: 503 });
      }
      const messageIds = (msgs.data ?? []).map(m => m.id);
      for (const mp of chunk(messageIds)) {
        const att = await db.from("message_attachments")
          .select("id").eq("storage_path", path).in("message_id", mp).limit(1);
        if (att.error) {
          return NextResponse.json({ ok: false, error: "FILE_INDEX_UNAVAILABLE" }, { status: 503 });
        }
        if ((att.data ?? []).length) { owned = true; break; }
      }
      if (owned) break;
    }
  }
  if (!owned) {
    // receipt media (สลิป/หลักฐานรับเงิน) — เจ้าของพิสูจน์ทาง customer_company_id
    // ของบัญชีนี้ (เส้นทางเดียวกับ receiptTable ในแชท: getVisibleCompanyIds ของ
    // scope) ไม่เชื่อ path จาก payload: ต้องมีแถว receipt_documents ที่ media_path
    // ตรง path นี้จริงและบริษัทของแถวนั้นอยู่ในชุดที่มองเห็นของบัญชีนี้เท่านั้น
    const { getVisibleCompanyIds } = await import("@/services/supabase/queries");
    const { resolveSessionDataScope } = await import("@/engines/authority/session-scope");
    const scope = await resolveSessionDataScope(auth).catch(() => null);
    const visible = scope ? await getVisibleCompanyIds(scope).catch(() => null) : null;
    if (visible) {
      const receipts = await db.from("receipt_documents")
        .select("id").eq("media_path", path).in("customer_company_id", [...visible]).limit(1);
      if (!receipts.error && (receipts.data ?? []).length) owned = true;
    }
  }

  if (!owned) {
    return NextResponse.json({ ok: false, error: "FILE_NOT_AUTHORIZED" }, { status: 403 });
  }

  const signed = await db.storage.from("attachments").createSignedUrl(path, 300);
  if (signed.error || !signed.data?.signedUrl) {
    return NextResponse.json({ ok: false, error: "FILE_UNAVAILABLE" }, { status: 503 });
  }

  return NextResponse.redirect(signed.data.signedUrl, {
    headers: { "Cache-Control": "private, no-store" },
  });
}

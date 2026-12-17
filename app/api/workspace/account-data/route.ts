import { NextResponse } from "next/server";
import { requireAuth } from "@/core/auth/requireAuth";
import { supabaseAdmin } from "@/services/supabase/queries";
import { listOwnedLineAccounts } from "@/engines/connect/contactState";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const headers = { "Cache-Control": "private, no-store" };

const chunk = <T,>(rows: T[], size = 100): T[][] => {
  const out: T[][] = [];
  for (let i = 0; i < rows.length; i += size) out.push(rows.slice(i, i + size));
  return out;
};

type Category = {
  key: string;
  label: string;
  state: "VERIFIED" | "PARTIAL" | "UNVERIFIED";
  count: number;
  bytes?: number;
  note?: string;
  items: unknown[];
};

type ArtifactRow = {
  storage_path?: string | null;
  mime_type?: string | null;
  size_bytes?: number | string | null;
  created_at?: string | null;
  [key: string]: unknown;
};

type AttachmentRow = ArtifactRow;

type MessageRow = {
  occurred_at?: string | null;
  created_at?: string | null;
  body_text?: string | null;
  message_type?: string | null;
  direction?: string | null;
  external_account_id?: string | null;
  [key: string]: unknown;
};

type SlipRow = {
  vendor_name?: string | null;
  document_type?: string | null;
  amount?: number | string | null;
  payment_verified?: boolean | null;
  status?: string | null;
  document_date?: string | null;
  [key: string]: unknown;
};

/**
 * ACCOUNT-DATA-BINDING
 * Every category below is read with the authenticated session user as the only
 * owner axis. Nothing is inferred from a query parameter or a hardcoded id.
 * Rows whose owner cannot be proven are excluded from account totals.
 */
export async function GET() {
  const auth = await requireAuth();

  if (auth instanceof NextResponse) {
    auth.headers.set("Cache-Control", "private, no-store");
    return auth;
  }

  if (
    auth.resolvedBy !== "id" ||
    auth.canonicalProfileId !== auth.id ||
    auth.emailConfirmed !== true
  ) {
    return NextResponse.json(
      { ok: false, error: "IDENTITY_NOT_VERIFIED" },
      { status: 403, headers },
    );
  }

  const db = supabaseAdmin();
  const ownerId = auth.id;
  const fail = (error: string) =>
    NextResponse.json({ ok: false, error }, { status: 503, headers });

  // owned LINE channels (channel_send_permission authority)
  const accounts = await listOwnedLineAccounts(db, ownerId);
  const accountIds: string[] = accounts.map(a => a.externalAccountId);

  // owner axis 1: LINE conversations this account owns.
  // conversations.owner_user_id is the authoritative owner column for a
  // thread; external_account_id covers threads bound to an owned channel.
  let conversationIds: string[] = [];
  {
    const byOwner = await db.from("conversations")
      .select("id").eq("owner_user_id", ownerId).limit(2000);
    if (byOwner.error) return fail("OWNER_SCOPE_UNAVAILABLE");
    conversationIds.push(...(byOwner.data ?? []).map(c => c.id));

    if (accountIds.length) {
      const byAccount = await db.from("conversations")
        .select("id").in("external_account_id", accountIds).is("owner_user_id", null).limit(2000);
      if (byAccount.error) return fail("OWNER_SCOPE_UNAVAILABLE");
      conversationIds.push(...(byAccount.data ?? []).map(c => c.id));
    }
    conversationIds = [...new Set(conversationIds)];
  }

  let ownedMessageIds: string[] = [];
  if (conversationIds.length) {
    for (const part of chunk(conversationIds)) {
      const rows = await db.from("messages")
        .select("id")
        .eq("provider", "line")
        .in("conversation_id", part)
        .limit(2000);
      if (rows.error) return fail("OWNER_SCOPE_UNAVAILABLE");
      ownedMessageIds.push(...(rows.data ?? []).map(m => m.id));
    }
  }
  ownedMessageIds = [...new Set(ownedMessageIds)];

  // line events on the owned channels, used only for payment evidence
  let ownedEventIds: string[] = [];
  if (accountIds.length) {
    const events = await db.from("line_events")
      .select("id")
      .in("extracted->>channel_destination", accountIds)
      .limit(5000);
    if (events.error) return fail("OWNER_SCOPE_UNAVAILABLE");
    ownedEventIds = (events.data ?? []).map(e => e.id);
  }

  // owner axis 2: documents / bills this account owns
  const [invoicesRes, standalonesRes, companiesRes] = await Promise.all([
    db.from("invoices")
      .select("id,invoice_no,invoice_status,invoice_date,total_amount,owner_user_id")
      .eq("owner_user_id", ownerId)
      .order("created_at", { ascending: false })
      .limit(200),
    db.from("standalone_documents")
      .select("id,document_no,document_type,document_date,total_amount,status,owner_user_id")
      .eq("owner_user_id", ownerId)
      .order("created_at", { ascending: false })
      .limit(200),
    db.from("companies")
      .select("id,name,tax_id,type,status,is_individual,line_user_id")
      .eq("owner_user_id", ownerId)
      .order("created_at", { ascending: true })
      .limit(200),
  ]);

  if (invoicesRes.error || standalonesRes.error || companiesRes.error) {
    return fail("OWNED_RECORD_READ_FAILED");
  }

  const invoices = invoicesRes.data ?? [];
  const standalones = standalonesRes.data ?? [];
  const companies = companiesRes.data ?? [];

  let ownedVersionIds: string[] = [];
  for (const part of chunk(invoices.map(i => i.id))) {
    const rows = await db.from("document_versions")
      .select("id").in("invoice_id", part).limit(2000);
    if (rows.error) return fail("OWNER_SCOPE_UNAVAILABLE");
    ownedVersionIds.push(...(rows.data ?? []).map(v => v.id));
  }
  for (const part of chunk(standalones.map(s => s.id))) {
    const rows = await db.from("document_versions")
      .select("id").in("standalone_document_id", part).limit(2000);
    if (rows.error) return fail("OWNER_SCOPE_UNAVAILABLE");
    ownedVersionIds.push(...(rows.data ?? []).map(v => v.id));
  }
  ownedVersionIds = [...new Set(ownedVersionIds)];

  // artefacts behind owned document versions
  const artifacts: ArtifactRow[] = [];
  for (const part of chunk(ownedVersionIds)) {
    const rows = await db.from("document_artifacts")
      .select("id,document_version_id,kind,storage_bucket,storage_path,size_bytes,mime_type,created_at")
      .in("document_version_id", part)
      .limit(2000);
    if (rows.error) return fail("FILE_INDEX_UNAVAILABLE");
    artifacts.push(...(rows.data ?? []));
  }

  // attachments on owned LINE messages
  const attachments: AttachmentRow[] = [];
  for (const part of chunk(ownedMessageIds)) {
    const rows = await db.from("message_attachments")
      .select("id,message_id,storage_path,mime_type,size_bytes,created_at")
      .in("message_id", part)
      .limit(2000);
    if (rows.error) return fail("FILE_INDEX_UNAVAILABLE");
    attachments.push(...(rows.data ?? []));
  }

  const media = [
    ...artifacts.map(a => ({
      path: a.storage_path as string,
      mime: (a.mime_type as string | null) ?? null,
      bytes: Number(a.size_bytes ?? 0),
      at: (a.created_at as string | null) ?? null,
      label: String(a.storage_path).split("/").pop() as string,
    })),
    ...attachments.map(a => ({
      path: a.storage_path as string,
      mime: (a.mime_type as string | null) ?? null,
      bytes: Number(a.size_bytes ?? 0),
      at: (a.created_at as string | null) ?? null,
      label: String(a.storage_path).split("/").pop() as string,
    })),
  ];

  const kindOf = (m: { mime: string | null; path: string }) => {
    const mime = (m.mime ?? "").toLowerCase();
    const ext = (m.path.split(".").pop() ?? "").toLowerCase();
    if (mime.startsWith("image/") || ["jpg", "jpeg", "png", "gif", "webp", "heic"].includes(ext)) return "images";
    if (mime.startsWith("video/") || ["mp4", "mov", "webm", "m4v"].includes(ext)) return "videos";
    return "files";
  };

  const fileItem = (m: typeof media[number]) => ({
    name: m.label,
    path: m.path,
    mime: m.mime,
    bytes: m.bytes,
    at: m.at,
    openUrl: "/api/workspace/account-file?path=" + encodeURIComponent(m.path),
  });

  const images = media.filter(m => kindOf(m) === "images");
  const videos = media.filter(m => kindOf(m) === "videos");
  const files = media.filter(m => kindOf(m) === "files");

  const msgs = await db.rpc("line_workspace_messages_for_owner", {
    p_owner_user_id: ownerId,
    p_limit: 1000,
  });
  if (msgs.error) return fail("MESSAGE_SOURCE_UNAVAILABLE");
  const messageRows: MessageRow[] = Array.isArray(msgs.data) ? (msgs.data as MessageRow[]) : [];
  const recentMessages = [...messageRows]
    .sort((a, b) =>
      Date.parse(b.occurred_at ?? b.created_at ?? "0") -
      Date.parse(a.occurred_at ?? a.created_at ?? "0"))
    .slice(0, 25);

  // slips / payment evidence, only through owned line events
  const slips: SlipRow[] = [];
  for (const part of chunk(ownedEventIds)) {
    const rows = await db.from("receipt_documents")
      .select("id,document_type,media_path,vendor_name,amount,document_date,status,payment_verified,media_size_bytes")
      .in("line_event_id", part)
      .order("created_at", { ascending: false })
      .limit(2000);
    if (rows.error) return fail("PAYMENT_EVIDENCE_UNAVAILABLE");
    slips.push(...(rows.data ?? []));
  }

  const profile = await db.from("profiles")
    .select("id,email,role").eq("id", ownerId).maybeSingle();
  const identities = await db.from("identities")
    .select("display_name").eq("auth_user_id", ownerId).maybeSingle();

  const ownedBytes = media.reduce((s, m) => s + m.bytes, 0);
  const bytesOf = (rows: typeof media) => rows.reduce((s, m) => s + m.bytes, 0);

  const categories: Category[] = [
    {
      key: "account",
      label: "ข้อมูลบัญชีผู้ใช้",
      state: "VERIFIED",
      count: 1,
      items: [
        {
          name: identities.data?.display_name ?? profile.data?.email ?? "บัญชีที่ล็อกอิน",
          sub: [
            profile.data?.email,
            profile.data?.role ? "role: " + profile.data.role : null,
            "user: " + ownerId.slice(0, 8) + "…",
          ].filter(Boolean).join(" · "),
          at: null,
        },
        ...accounts.map(a => ({
          name: a.label ?? a.externalAccountId,
          sub: "LINE OA · " + a.externalAccountId,
          at: null,
        })),
      ],
    },
    {
      key: "customers",
      label: "ลูกค้าและบริษัท",
      state: "VERIFIED",
      count: companies.length,
      items: companies.map(c => ({
        name: c.name,
        sub: [c.tax_id, c.type, c.status].filter(Boolean).join(" · "),
        at: null,
      })),
    },
    {
      key: "messages",
      label: "ประวัติข้อความ",
      state: "VERIFIED",
      count: messageRows.length,
      items: recentMessages.map(m => ({
        name: String(m.body_text ?? m.message_type ?? "ข้อความ").slice(0, 80),
        sub: [m.direction, m.external_account_id, m.occurred_at?.slice(0, 16)].filter(Boolean).join(" · "),
        at: m.occurred_at ?? m.created_at ?? null,
      })),
    },
    {
      key: "images",
      label: "รูปภาพ",
      state: "VERIFIED",
      count: images.length,
      bytes: bytesOf(images),
      items: images.slice(0, 50).map(fileItem),
    },
    {
      key: "videos",
      label: "วิดีโอ",
      state: "VERIFIED",
      count: videos.length,
      bytes: bytesOf(videos),
      items: videos.slice(0, 50).map(fileItem),
    },
    {
      key: "files",
      label: "ไฟล์ทั่วไป",
      state: "VERIFIED",
      count: files.length,
      bytes: bytesOf(files),
      items: files.slice(0, 50).map(fileItem),
    },
    {
      key: "documents",
      label: "เอกสารแยกตามประเภทเดิม",
      state: "VERIFIED",
      count: standalones.length + invoices.length,
      items: [
        ...invoices.map(i => ({
          name: i.invoice_no,
          sub: "invoice · " + i.invoice_status + " · " + Number(i.total_amount ?? 0).toLocaleString() + " THB",
          at: i.invoice_date,
        })),
        ...standalones.map(s => ({
          name: s.document_no,
          sub: s.document_type + " · " + s.status + " · " + Number(s.total_amount ?? 0).toLocaleString() + " THB",
          at: s.document_date,
        })),
      ],
    },
    {
      key: "bills",
      label: "บิลและใบเสร็จ",
      state: "PARTIAL",
      count: invoices.length + standalones.filter(s => s.document_type === "receipt").length,
      note: "นับเฉพาะบิล/ใบเสร็จที่ owner_user_id ตรงกับบัญชีนี้",
      items: [
        ...invoices.map(i => ({
          name: i.invoice_no,
          sub: "บิล · " + i.invoice_status,
          at: i.invoice_date,
        })),
        ...standalones.filter(s => s.document_type === "receipt").map(s => ({
          name: s.document_no,
          sub: "ใบเสร็จ",
          at: s.document_date,
        })),
      ],
    },
    {
      key: "slips",
      label: "สลิปและหลักฐานการชำระเงิน",
      state: "PARTIAL",
      count: slips.length,
      note: "เฉพาะสลิปที่ผูก line_event ของ LINE OA ที่บัญชีนี้เป็นเจ้าของ",
      items: slips.slice(0, 50).map(s => ({
        name: s.vendor_name ?? s.document_type,
        sub: [
          s.document_type,
          s.amount ? Number(s.amount).toLocaleString() + " THB" : null,
          s.payment_verified ? "verified" : s.status,
        ].filter(Boolean).join(" · "),
        at: s.document_date,
      })),
    },
    {
      key: "usage",
      label: "ประวัติการใช้งานและพื้นที่จัดเก็บ",
      state: "VERIFIED",
      count: media.length,
      bytes: ownedBytes,
      note: "นับเฉพาะไฟล์ที่ผูกกับเอกสาร/ข้อความของบัญชีนี้",
      items: [
        { name: "ไฟล์ทั้งหมด", sub: media.length + " ไฟล์ · " + (ownedBytes / 1048576).toFixed(2) + " MB", at: null },
        { name: "รูปภาพ", sub: images.length + " · " + (bytesOf(images) / 1048576).toFixed(2) + " MB", at: null },
        { name: "วิดีโอ", sub: videos.length + " · " + (bytesOf(videos) / 1048576).toFixed(2) + " MB", at: null },
        { name: "ไฟล์ทั่วไป", sub: files.length + " · " + (bytesOf(files) / 1048576).toFixed(2) + " MB", at: null },
        { name: "ข้อความ", sub: messageRows.length + " ข้อความ", at: null },
      ],
    },
  ];

  const unverified = [
    {
      key: "storage-resources",
      label: "พื้นที่จัดเก็บระดับเครื่อง (storage_resources)",
      count: 0,
      reason: "เป็นการสแกนดิสก์ของเครื่อง ไม่ผูกกับบัญชีผู้ใช้ — ไม่กำหนดเจ้าของ",
    },
  ];

  return NextResponse.json(
    {
      ok: true,
      userId: ownerId,
      canonicalProfileId: auth.canonicalProfileId,
      generatedAt: new Date().toISOString(),
      categories,
      unverified,
    },
    { headers },
  );
}

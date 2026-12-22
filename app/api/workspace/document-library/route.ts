import { NextResponse } from "next/server";
import { requireAuth } from "@/core/auth/requireAuth";
import { supabaseAdmin } from "@/services/supabase/queries";
import { listOwnedLineAccounts } from "@/engines/connect/contactState";
import { resolveDocumentTypeLabel } from "./_lib/documentTypes";
import { DOC_LABELS, type DocData, type DocType } from "@/engines/documents/types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const headers = { "Cache-Control": "private, no-store" };

const chunk = <T,>(rows: T[], size = 100): T[][] => {
  const out: T[][] = [];
  for (let i = 0; i < rows.length; i += size) out.push(rows.slice(i, i + size));
  return out;
};

type LibraryFile = {
  thumbUrl: string | null;
  openUrl: string | null;
  mime: string | null;
  bytes: number;
};

type ArtifactRow = {
  id: string;
  document_version_id: string;
  kind: string | null;
  storage_path: string | null;
  mime_type: string | null;
  size_bytes: number | null;
};

type PaymentEvidenceRow = {
  id: string;
  document_type: string | null;
  vendor_name: string | null;
  amount: number | null;
  payment_verified: boolean | null;
  status: string | null;
  document_date: string | null;
};

type LibraryVersionRef = {
  documentId: string;
  versionId: string | null;
  versionNo: number | null;
  imageArtifactId: string | null;
  pdfArtifactId: string | null;
  /** preview image and PDF resolve from the SAME document_version_id */
  sameVersion: boolean;
};

type LibraryDoc = {
  id: string;
  source: "standalone_document" | "invoice" | "payment_evidence";
  documentNo: string;
  status: string | null;
  date: string | null;
  amount: number | null;
  file: LibraryFile;
  version: LibraryVersionRef;
};

type Folder = {
  key: string;
  label: string;
  count: number;
  bytes: number;
  documents: LibraryDoc[];
};

/**
 * DOCUMENT LIBRARY (workspace)
 *
 * Display-only read of the documents that already exist in DNA OS. The folder
 * keys are the document_type values actually stored on the rows this session
 * owns — never a taxonomy written in this file. Thai folder names come from
 * the existing registries (see ./_lib/documentTypes.ts).
 *
 * Owner axis: the authenticated session only.
 *  - standalone_documents.owner_user_id / invoices.owner_user_id = auth.id
 *  - payment evidence only through line_events of a LINE OA this account owns
 * Rows with no provable owner are counted as UNVERIFIED, never assigned.
 */
export async function GET(req: Request) {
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

  // เอกสาร 1 ฉบับ + ฉบับ (version) ที่เลือก — อ่านเท่านั้น ไม่สร้าง/ไม่เขียน
  const requestedId = new URL(req.url).searchParams.get("documentId");
  if (requestedId) {
    const requestedVersion = new URL(req.url).searchParams.get("versionId");
    const { data: invoice } = await db.from("invoices")
      .select("id,invoice_no,invoice_date,invoice_status,customer_company_id,reference_no,recipient_address,notes,due_date")
      .eq("id", requestedId).eq("owner_user_id", ownerId).maybeSingle();
    const { data: standalone } = await db.from("standalone_documents")
      .select("id,document_no,document_date,status,document_type,customer_company_id,reference_no,recipient_address,notes")
      .eq("id", requestedId).eq("owner_user_id", ownerId).maybeSingle();

    if (!invoice && !standalone) {
      return NextResponse.json({ ok: false, error: "DOCUMENT_NOT_FOUND" }, { status: 404, headers });
    }
    const kind = invoice ? "invoice" : "standalone_document";

    const versionQuery = db.from("document_versions")
      .select("id,version_no,snapshot")
      .eq(kind === "invoice" ? "invoice_id" : "standalone_document_id", requestedId);
    const { data: versions } = requestedVersion
      ? await versionQuery.eq("id", requestedVersion).limit(1)
      : await versionQuery.order("version_no", { ascending: false }).limit(1);
    const version = versions?.[0];
    if (!version) {
      return NextResponse.json({ ok: false, error: "VERSION_NOT_FOUND" }, { status: 404, headers });
    }

    type StoredSnapshot = {
      items?: Array<{ description?: string; qty?: number; unit?: string; unit_price?: number; line_total?: number }>;
      financial?: { subtotal?: number; vat_rate?: number; vat_amount?: number; total_amount?: number; paid_amount?: number };
      issue_date?: string | null;
      document_no?: string;
      reference?: string | null;
    };
    const snapshot = (version.snapshot ?? {}) as StoredSnapshot;
    const fin = snapshot.financial;
    // ไม่มียอดที่บันทึกไว้ = แสดงไม่ได้ (ห้ามคิดยอดขึ้นจอเอง)
    if (!fin || fin.subtotal === undefined || fin.vat_amount === undefined || fin.total_amount === undefined) {
      return NextResponse.json({ ok: false, error: "STORED_TOTALS_MISSING" }, { status: 409, headers });
    }

    let docType: string | null = kind === "standalone_document" ? (standalone?.document_type ?? null) : null;
    if (!docType) {
      const { data: canonical } = await db.from("document_canonical")
        .select("document_type").eq("document_kind", "invoice").eq("document_id", requestedId).limit(1);
      docType = canonical?.[0]?.document_type ?? null;
    }
    if (!docType || !(docType in DOC_LABELS)) {
      return NextResponse.json({ ok: false, error: "DOCUMENT_TYPE_UNKNOWN" }, { status: 409, headers });
    }

    // ความสัมพันธ์ต้นทางแยกตามชนิดเอกสาร — ไม่ใช้ความสัมพันธ์ของ invoice ครอบทุกประเภท
    const source = invoice
      ? {
          docNumber: invoice.invoice_no as string,
          date: invoice.invoice_date as string | null,
          status: invoice.invoice_status as string | null,
          reference: invoice.reference_no as string | null,
          address: invoice.recipient_address as string | null,
          notes: invoice.notes as string | null,
          customerCompanyId: invoice.customer_company_id as string | null,
          dueDate: invoice.due_date as string | null,
        }
      : {
          docNumber: standalone?.document_no ?? "",
          date: standalone?.document_date ?? null,
          status: standalone?.status ?? null,
          reference: standalone?.reference_no ?? null,
          address: standalone?.recipient_address ?? null,
          notes: standalone?.notes ?? null,
          customerCompanyId: standalone?.customer_company_id ?? null,
          dueDate: null,
        };

    // ผู้รับ = บริษัทที่ผูกไว้กับเอกสารฉบับนี้ (ไม่มีก็ไม่เดา)
    let party: { name?: string; tax_id?: string | null; address?: string | null; phone?: string | null } | null = null;
    if (source.customerCompanyId) {
      const { data } = await db.from("companies")
        .select("name,tax_id,address,phone").eq("id", source.customerCompanyId).maybeSingle();
      party = data ?? null;
    }

    const thaiDate = (value: string | null | undefined) => {
      if (!value) return undefined;
      const d = new Date(value);
      if (Number.isNaN(d.getTime())) return value;
      const p = (n: number) => String(n).padStart(2, "0");
      return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`;
    };

    // ผู้ออกเอกสาร: Document ID → owner_user_id → ทะเบียนยืนยันตัวตนนิติบุคคลของเจ้าของรายนั้น
    // business_profiles (verified_status) → companies (owner_user_id ตรงกับเจ้าของเอกสารเท่านั้น)
    // ห้ามใช้ app_configs (global configuration), ข้อมูล seed หรือบริษัทของบัญชีอื่นแทน
    const { data: verifiedProfiles } = await db.from("business_profiles")
      .select("company_id,verified_status")
      .eq("verified_status", true).not("company_id", "is", null);
    const verifiedCompanyIds = [...new Set((verifiedProfiles ?? [])
      .map((row) => row.company_id as string | null)
      .filter((id): id is string => Boolean(id)))];
    const { data: issuerRows } = verifiedCompanyIds.length
      ? await db.from("companies")
          .select("id,name,tax_id")
          .in("id", verifiedCompanyIds)
          .eq("owner_user_id", ownerId)
      : { data: [] as Array<{ id: string; name: string | null; tax_id: string | null }> };
    // ต้องพิสูจน์ได้ว่าเป็นบริษัทผู้ออกเอกสาร "รายเดียว" — ห้ามหยิบตัวแรกด้วย limit(1)
    const issuerCandidates = (issuerRows ?? []) as Array<{ id: string; name: string | null; tax_id: string | null }>;
    const issuer = issuerCandidates.length === 1 ? issuerCandidates[0] : undefined;

    // หลักฐานต้นทางที่ผูกกับฉบับนี้ (ไม่พิมพ์ลงพื้นที่เอกสาร)
    const { data: evidence } = await db.from("debt_events")
      .select("id,event_type,amount,occurred_at,note,linked_invoice_id")
      .eq("linked_document_id", requestedId);

    // รายการ: snapshot → ตารางรายการของเอกสารต้นทาง → รายการของใบแจ้งหนี้ที่ผูกอยู่
    let items: DocData["items"] = (snapshot.items ?? []).map((item) => ({
      description: item.description ?? "",
      qty: item.qty ?? 0,
      unit: item.unit ?? "",
      unitPrice: item.unit_price ?? 0,
      lineTotal: item.line_total,
    }));
    let itemsSource: string | null = items.length ? "version_snapshot" : null;

    const loadInvoiceItems = async (invoiceId: string) => {
      const { data } = await db.from("invoice_items")
        .select("description,qty,unit,unit_price,line_total,sort_order")
        .eq("invoice_id", invoiceId).order("sort_order");
      return (data ?? []).map((item) => ({
        description: item.description ?? "",
        qty: Number(item.qty ?? 0),
        unit: item.unit ?? "",
        unitPrice: Number(item.unit_price ?? 0),
        lineTotal: item.line_total === null || item.line_total === undefined ? undefined : Number(item.line_total),
      }));
    };

    if (!items.length && invoice) {
      items = await loadInvoiceItems(invoice.id as string);
      if (items.length) itemsSource = "invoice_items";
    }
    if (!items.length && evidence?.length) {
      const linkedInvoiceId = evidence.find((row) => row.linked_invoice_id)?.linked_invoice_id as string | undefined;
      if (linkedInvoiceId) {
        items = await loadInvoiceItems(linkedInvoiceId);
        if (items.length) itemsSource = "debt_event.linked_invoice_id";
      }
    }

    // หมายเหตุที่เป็นหลักฐานภายใน (ระบุรหัสเหตุการณ์หนี้) ต้องไม่ลงพิมพ์
    const evidenceIds = (evidence ?? []).map((row) => String(row.id));
    const noteIsProvenance = (text: string) =>
      evidenceIds.some((id) => text.includes(id)) || /debt_events/i.test(text);
    const printedNote = source.notes && !noteIsProvenance(source.notes) ? source.notes : undefined;

    const docData: DocData = {
      type: docType as DocType,
      // ไม่พบทะเบียนที่ยืนยันเจ้าของได้ → ปล่อยว่าง (BLOCKED) ไม่แทนด้วยข้อมูลบริษัทใด ๆ
      company: issuer
        ? { name: issuer.name ?? "", taxId: issuer.tax_id ?? undefined }
        : undefined,
      docNumber: snapshot.document_no ?? source.docNumber,
      date: snapshot.issue_date ?? source.date ?? undefined,
      status: source.status ?? undefined,
      customer: party
        ? {
            name: party.name ?? "",
            taxId: party.tax_id ?? undefined,
            address: source.address ?? party.address ?? undefined,
            phone: party.phone ?? undefined,
          }
        : source.address
          ? { name: "", address: source.address }
          : undefined,
      reference: snapshot.reference ?? source.reference ?? undefined,
      notes: printedNote,
      paymentRequired: Boolean(source.dueDate),
      payment: source.dueDate ? { dueDate: thaiDate(source.dueDate) } : undefined,
      items,
      precomputedSummary: {
        subtotal: Number(fin.subtotal),
        vatRate: Number(fin.vat_rate ?? 0),
        vat: Number(fin.vat_amount),
        total: Number(fin.total_amount),
      },
      paidAmount: fin.paid_amount === undefined ? undefined : Number(fin.paid_amount),
    };

    return NextResponse.json(
      {
        ok: true,
        document: {
          id: requestedId,
          versionId: version.id,
          versionNo: version.version_no,
          type: docType,
          docData,
          // หลักฐานต้นทาง/รหัสอ้างอิง แยกจากพื้นที่พิมพ์เอกสาร
          provenance: {
            reference: snapshot.reference ?? source.reference ?? null,
            itemsSource,
            issuer: issuer
              ? { status: "VERIFIED", companyId: issuer.id, source: "business_profiles→companies" }
              : {
                  status: "BLOCKED",
                  reason: issuerCandidates.length
                    ? "พบบริษัทที่ยืนยันตัวตนมากกว่าหนึ่งรายและยังไม่มีหลักฐานว่าฉบับนี้ผู้ออกคือรายใด"
                    : "ไม่พบทะเบียนยืนยันตัวตนนิติบุคคลที่ผูกกับเจ้าของเอกสารรายนี้ (business_profiles.company_id ว่าง)",
                },
            noteIsProvenance: Boolean(source.notes) && !printedNote,
            evidence: (evidence ?? []).map((row) => ({
              id: row.id,
              eventType: row.event_type,
              amount: row.amount,
              occurredAt: row.occurred_at,
              linkedInvoiceId: row.linked_invoice_id,
              note: row.note,
            })),
          },
        },
      },
      { headers },
    );
  }


  const accounts = await listOwnedLineAccounts(db, ownerId);
  const accountIds: string[] = accounts.map(a => a.externalAccountId);

  // payment evidence is owner-bound through the owned LINE channels only
  let ownedEventIds: string[] = [];
  if (accountIds.length) {
    const events = await db.from("line_events")
      .select("id")
      .in("extracted->>channel_destination", accountIds)
      .limit(5000);
    if (events.error) return fail("OWNER_SCOPE_UNAVAILABLE");
    ownedEventIds = (events.data ?? []).map(e => e.id);
  }

  const [standalonesRes, invoicesRes] = await Promise.all([
    db.from("standalone_documents")
      .select("id,document_no,document_type,document_date,total_amount,status,owner_user_id")
      .eq("owner_user_id", ownerId)
      .order("document_date", { ascending: false })
      .limit(500),
    db.from("invoices")
      .select("id,invoice_no,invoice_status,invoice_date,total_amount,owner_user_id")
      .eq("owner_user_id", ownerId)
      .order("invoice_date", { ascending: false })
      .limit(500),
  ]);

  if (standalonesRes.error || invoicesRes.error) {
    return fail("OWNED_DOCUMENT_READ_FAILED");
  }

  const standalones = standalonesRes.data ?? [];
  const invoices = invoicesRes.data ?? [];

  // the document type of an invoice lives on its canonical row — read it, do
  // not assume a type here
  const canonicalType = new Map<string, string>();
  for (const part of chunk(invoices.map(i => i.id))) {
    const rows = await db.from("document_canonical")
      .select("document_kind,document_id,document_type")
      .eq("document_kind", "invoice")
      .in("document_id", part)
      .limit(2000);
    if (rows.error) return fail("DOCUMENT_TYPE_READ_FAILED");
    for (const row of rows.data ?? []) {
      if (row.document_type) canonicalType.set(row.document_id, row.document_type);
    }
  }

  // ONE version per document: the highest version_no. Preview and PDF are then
  // resolved from that same version only, so the two files can never be paired
  // from different versions of the document.
  type VersionRow = { id: string; version_no: number | null };
  const latestVersionByDoc = new Map<string, VersionRow>();
  const keepLatest = (docId: string, row: VersionRow) => {
    const prev = latestVersionByDoc.get(docId);
    if (!prev || (row.version_no ?? 0) > (prev.version_no ?? 0)) {
      latestVersionByDoc.set(docId, row);
    }
  };

  for (const part of chunk(standalones.map(s => s.id))) {
    const rows = await db.from("document_versions")
      .select("id,version_no,standalone_document_id").in("standalone_document_id", part).limit(2000);
    if (rows.error) return fail("DOCUMENT_FILE_INDEX_UNAVAILABLE");
    for (const r of rows.data ?? []) keepLatest(r.standalone_document_id, r);
  }
  for (const part of chunk(invoices.map(i => i.id))) {
    const rows = await db.from("document_versions")
      .select("id,version_no,invoice_id").in("invoice_id", part).limit(2000);
    if (rows.error) return fail("DOCUMENT_FILE_INDEX_UNAVAILABLE");
    for (const r of rows.data ?? []) keepLatest(r.invoice_id, r);
  }

  const versionIds: string[] = [...latestVersionByDoc.values()].map(v => v.id);

  const artifactsByVersion = new Map<string, ArtifactRow[]>();
  for (const part of chunk([...new Set(versionIds)])) {
    const rows = await db.from("document_artifacts")
      .select("id,document_version_id,kind,storage_path,mime_type,size_bytes")
      .in("document_version_id", part).limit(2000);
    if (rows.error) return fail("DOCUMENT_FILE_INDEX_UNAVAILABLE");
    for (const a of rows.data ?? []) {
      const prev = artifactsByVersion.get(a.document_version_id) ?? [];
      artifactsByVersion.set(a.document_version_id, [...prev, a]);
    }
  }

  const pickFiles = (docId: string) => {
    const version = latestVersionByDoc.get(docId) ?? null;
    const artifacts = version ? (artifactsByVersion.get(version.id) ?? []) : [];
    const image = artifacts.find(a => String(a.mime_type ?? "").startsWith("image/")) ?? null;
    const pdf = artifacts.find(a => a.kind === "pdf") ??
      artifacts.find(a => String(a.mime_type ?? "") === "application/pdf") ??
      null;
    return { version, image, pdf, original: pdf ?? image };
  };

  /** Provenance for the viewer: both files must sit on the same version row. */
  const versionRef = (docId: string, files: ReturnType<typeof pickFiles>): LibraryVersionRef => {
    const versionId = files.version?.id ?? null;
    return {
      documentId: docId,
      versionId,
      versionNo: files.version?.version_no ?? null,
      imageArtifactId: files.image?.id ?? null,
      pdfArtifactId: files.pdf?.id ?? null,
      sameVersion: Boolean(
        versionId && files.image && files.pdf &&
        files.image.document_version_id === versionId &&
        files.pdf.document_version_id === versionId,
      ),
    };
  };

  const paymentEvidence: PaymentEvidenceRow[] = [];
  for (const part of chunk(ownedEventIds)) {
    const rows = await db.from("receipt_documents")
      .select("id,document_type,media_path,vendor_name,amount,document_date,status,payment_verified")
      .in("line_event_id", part)
      .order("created_at", { ascending: false })
      .limit(2000);
    if (rows.error) return fail("PAYMENT_EVIDENCE_UNAVAILABLE");
    paymentEvidence.push(...(rows.data ?? []));
  }

  // signed thumbnail URLs (private bucket, 5 minutes, this response only)
  const thumbPaths = new Set<string>();
  const docs: Array<LibraryDoc & { type: string }> = [];

  for (const d of standalones) {
    if (!d.document_type) continue;
    const files = pickFiles(d.id);
    if (files.image?.storage_path) thumbPaths.add(files.image.storage_path);
    docs.push({
      type: d.document_type,
      id: d.id,
      source: "standalone_document",
      documentNo: d.document_no,
      status: d.status ?? null,
      date: d.document_date ?? null,
      amount: d.total_amount === null ? null : Number(d.total_amount),
      file: {
        thumbUrl: files.image?.storage_path ? "" : null,
        openUrl: files.original?.storage_path
          ? "/api/workspace/account-file?path=" + encodeURIComponent(files.original.storage_path)
          : null,
        mime: files.original?.mime_type ?? null,
        bytes: Number(files.original?.size_bytes ?? 0),
      },
      version: versionRef(d.id, files),
    });
  }

  for (const i of invoices) {
    const type = canonicalType.get(i.id);
    if (!type) continue; // no stored type — not guessed
    const files = pickFiles(i.id);
    if (files.image?.storage_path) thumbPaths.add(files.image.storage_path);
    docs.push({
      type,
      id: i.id,
      source: "invoice",
      documentNo: i.invoice_no,
      status: i.invoice_status ?? null,
      date: i.invoice_date ?? null,
      amount: i.total_amount === null ? null : Number(i.total_amount),
      file: {
        thumbUrl: files.image?.storage_path ? "" : null,
        openUrl: files.original?.storage_path
          ? "/api/workspace/account-file?path=" + encodeURIComponent(files.original.storage_path)
          : null,
        mime: files.original?.mime_type ?? null,
        bytes: Number(files.original?.size_bytes ?? 0),
      },
      version: versionRef(i.id, files),
    });
  }

  for (const r of paymentEvidence) {
    const documentType = r.document_type;
    if (!documentType) continue;
    docs.push({
      type: documentType,
      id: r.id,
      source: "payment_evidence",
      documentNo: r.vendor_name ?? documentType,
      status: r.payment_verified ? "verified" : (r.status ?? null),
      date: r.document_date ?? null,
      amount: r.amount === null || r.amount === undefined ? null : Number(r.amount),
      file: { thumbUrl: null, openUrl: null, mime: null, bytes: 0 },
      version: {
        documentId: r.id,
        versionId: null,
        versionNo: null,
        imageArtifactId: null,
        pdfArtifactId: null,
        sameVersion: false,
      },
    });
  }

  const thumbUrlByPath = new Map<string, string>();
  if (thumbPaths.size) {
    const signed = await db.storage.from("attachments")
      .createSignedUrls([...thumbPaths], 300);
    for (const s of signed.data ?? []) {
      if (s.path && s.signedUrl) thumbUrlByPath.set(s.path, s.signedUrl);
    }
  }

  const byType = new Map<string, LibraryDoc[]>();
  for (const d of docs) {
    const file: LibraryFile = {
      ...d.file,
      thumbUrl: d.file.thumbUrl === "" ? null : d.file.thumbUrl,
    };
    const row: LibraryDoc = {
      id: d.id, source: d.source, documentNo: d.documentNo,
      status: d.status, date: d.date, amount: d.amount, file, version: d.version,
    };
    const list = byType.get(d.type) ?? [];
    byType.set(d.type, [...list, row]);
  }

  // resolve the deferred thumbnail URLs now that signing is done
  const pathByDoc = new Map<string, string>();
  for (const d of [...standalones, ...invoices]) {
    const files = pickFiles(d.id);
    if (files.image?.storage_path) pathByDoc.set(d.id, files.image.storage_path);
  }
  for (const [, list] of byType) {
    for (const doc of list) {
      const path = pathByDoc.get(doc.id);
      if (path) doc.file.thumbUrl = thumbUrlByPath.get(path) ?? null;
    }
  }

  const folders: Folder[] = [...byType.entries()]
    .map(([type, list]) => ({
      key: type,
      label: resolveDocumentTypeLabel(type),
      count: list.length,
      bytes: list.reduce((s, d) => s + (d.file.bytes || 0), 0),
      documents: list.slice(0, 200),
    }))
    .sort((a, b) => a.label.localeCompare(b.label, "th"));

  const unverified = [
    {
      key: "standalone-without-type",
      label: "เอกสารที่ไม่มีประเภทในฐานข้อมูล",
      count: standalones.filter(s => !s.document_type).length,
      reason: "ไม่มีค่า document_type จึงไม่จัดเข้าโฟลเดอร์ใด (ไม่เดาประเภท)",
    },
    {
      key: "invoice-without-canonical-type",
      label: "ใบแจ้งหนี้ที่ไม่มีประเภทใน document_canonical",
      count: invoices.filter(i => !canonicalType.get(i.id)).length,
      reason: "ไม่พบแถว canonical ของเอกสารนี้ จึงไม่เดาประเภท",
    },
  ];

  return NextResponse.json(
    {
      ok: true,
      userId: ownerId,
      generatedAt: new Date().toISOString(),
      totalDocuments: docs.length,
      folders,
      unverified,
    },
    { headers },
  );
}

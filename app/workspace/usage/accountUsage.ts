/** Account usage reader: reads attachment files, account usage and usage snapshots for the usage contract. */

import { listOwnedPlatformAccounts } from "@/engines/connect/platformAccounts";
import { supabaseServiceRole } from "@/services/supabase/queries";
import {
  sumMeasurements,
  type UsageMetric,
  type UsageRecord,
  type UsageSnapshot,
} from "./usageContract";

type Database = NonNullable<ReturnType<typeof supabaseServiceRole>>;
type FileIndexRow = {
  id: string;
  mime_type: string | null;
  size_bytes: number | string | null;
  storage_bucket?: string | null;
  storage_path: string | null;
};
type Result<T> = PromiseLike<{ data: T[] | null; error: unknown }>;
const PAGE_SIZE = 200;

async function readPages<T>(get: (start: number, end: number) => Result<T>): Promise<T[]> {
  const rows: T[] = [];
  for (let offset = 0; ; offset += PAGE_SIZE) {
    const result = await get(offset, offset + PAGE_SIZE - 1);
    if (result.error || !result.data) throw Error("USAGE_SOURCE_UNAVAILABLE");
    rows.push(...result.data);
    if (result.data.length < PAGE_SIZE) return rows;
  }
}

function numberOrNull(value: unknown): number | null {
  if (typeof value !== "number" && (typeof value !== "string" || value.trim() === "")) return null;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : null;
}

async function readFiles(db: Database, ownerId: string) {
  const [attachments, invoiceFiles, standaloneFiles] = await Promise.all([
    readPages<FileIndexRow>((from, to) => db.from("message_attachments")
      .select("id,mime_type,size_bytes,storage_path,messages!inner(conversations!inner(owner_user_id))")
      .eq("messages.conversations.owner_user_id", ownerId).order("id").range(from, to)).catch(() => null),
    readPages<FileIndexRow>((from, to) => db.from("document_artifacts")
      .select("id,mime_type,size_bytes,storage_bucket,storage_path,document_versions!inner(invoices!inner(owner_user_id))")
      .eq("document_versions.invoices.owner_user_id", ownerId).order("id").range(from, to)).catch(() => null),
    readPages<FileIndexRow>((from, to) => db.from("document_artifacts")
      .select("id,mime_type,size_bytes,storage_bucket,storage_path,document_versions!inner(standalone_documents!inner(owner_user_id))")
      .eq("document_versions.standalone_documents.owner_user_id", ownerId).order("id").range(from, to)).catch(() => null),
  ]);

  const available = attachments !== null || invoiceFiles !== null || standaloneFiles !== null;
  const artifacts = [...new Map([...(invoiceFiles ?? []), ...(standaloneFiles ?? [])].map(row => [row.id, row])).values()];
  const media = [...(attachments ?? []).map(row => ({ ...row, storage_bucket: "attachments" })), ...artifacts];
  const objects = new Map<string, FileIndexRow>();
  for (const row of media) {
    const key = row.storage_bucket && row.storage_path ? JSON.stringify([row.storage_bucket, row.storage_path]) : row.id;
    const previous = objects.get(key);
    if (!previous || (previous.size_bytes === null && row.size_bytes !== null)) objects.set(key, row);
  }
  const known = [...objects.values()];
  return {
    attachments: attachments?.length ?? null,
    artifacts: invoiceFiles === null && standaloneFiles === null ? null : artifacts.length,
    images: available ? known.filter(row => row.mime_type?.startsWith("image/")).length : null,
    videos: available ? known.filter(row => row.mime_type?.startsWith("video/")).length : null,
    knownBytes: sumMeasurements(known.map(row => numberOrNull(row.size_bytes))),
    measuredObjects: known.filter(row => numberOrNull(row.size_bytes) !== null).length,
    indexedObjects: known.length,
    missingFileSource: attachments === null || invoiceFiles === null || standaloneFiles === null,
  };
}

async function countMessages(db: Database, ownerId: string, direction: "in" | "out") {
  const { error, count } = await db.from("messages")
    .select("id,conversations!inner(owner_user_id)", { count: "exact", head: true })
    .eq("conversations.owner_user_id", ownerId).eq("direction", direction);
  return error ? null : count;
}

async function countLineEvents(db: Database, ownerId: string) {
  const accounts = await listOwnedPlatformAccounts(db, ownerId, "line");
  if (!accounts.length) return null;
  const { count, error } = await db.from("line_events").select("id", { count: "exact", head: true })
    .in("channel_destination", accounts.map(account => account.externalAccountId)).eq("direction", "in");
  return error ? null : count;
}

async function readMeter(db: Database, ownerId: string): Promise<UsageRecord[]> {
  const { data, error } = await db.schema("system").from("usage_meter_logs")
    .select("usage_log_id,operation_key,usage_quantity,usage_unit,provider_cost_amount,currency_code,cost_basis,started_at,completed_at,created_at,metadata")
    .eq("metadata->>account_id", ownerId)
    .order("created_at", { ascending: false }).order("usage_log_id", { ascending: false }).limit(100);
  if (error) throw error;

  return data.map(row => {
    const meta = row.metadata ?? {};
    const quantity = numberOrNull(row.usage_quantity);
    const start = Date.parse(row.started_at ?? "");
    const end = Date.parse(row.completed_at ?? "");
    const measuredRequests = row.usage_unit === "request" ? quantity : null;
    const measuredBytesIn = numberOrNull(meta.payload_bytes_in);
    const measuredBytesOut = numberOrNull(meta.payload_bytes_out);
    const measuredDuration = Number.isFinite(start) && end >= start ? end - start : null;
    const measuredCost = row.currency_code === "THB" && row.cost_basis === "actual"
      ? numberOrNull(row.provider_cost_amount) : null;
    return {
      id: row.usage_log_id,
      occurredAt: row.completed_at ?? row.created_at,
      accountId: ownerId,
      category: "api",
      serviceLabel: row.operation_key,
      source: `system.usage_meter_logs · ${row.usage_log_id}`,
      quantity,
      // Contract numeric fields (UI): measured value, or 0 meaning "no measured
      // quantity in this dimension" — the honest null is preserved in
      // `unmeasured` below and is what snapshot metrics sum.
      requests: measuredRequests ?? 0,
      bytesIn: measuredBytesIn ?? 0,
      bytesOut: measuredBytesOut ?? 0,
      durationMs: measuredDuration ?? 0,
      tokens: row.usage_unit === "token" && meta.token_source === "PROVIDER_REPORTED" ? quantity : null,
      computeSeconds: row.usage_unit === "compute_second" ? quantity : null,
      unit: row.usage_unit ?? "",
      unitCostThb: 0,
      currency: "THB",
      costThb: measuredCost ?? 0,
      unmeasured: {
        requests: measuredRequests,
        bytesIn: measuredBytesIn,
        bytesOut: measuredBytesOut,
        durationMs: measuredDuration,
        costThb: measuredCost,
      },
      databaseReads: numberOrNull(meta.database_reads),
      databaseWrites: numberOrNull(meta.database_writes),
      externalCalls: numberOrNull(meta.external_calls),
    };
  });
}

export async function readAccountUsage(ownerId: string): Promise<UsageSnapshot | null> {
  const db = supabaseServiceRole();
  if (!db) return null;

  const [meter, inbox, outbox, events, files] = await Promise.all([
    readMeter(db, ownerId).catch(() => null),
    countMessages(db, ownerId, "in").catch(() => null),
    countMessages(db, ownerId, "out").catch(() => null),
    countLineEvents(db, ownerId).catch(() => null),
    readFiles(db, ownerId),
  ]);
  const records = meter ?? [];
  const measured = (key: "requests" | "bytesIn" | "bytesOut" | "durationMs" | "tokens" | "computeSeconds" |
    "costThb" | "databaseReads" | "databaseWrites" | "externalCalls") => sumMeasurements(records.map(record =>
    key === "requests" || key === "bytesIn" || key === "bytesOut" || key === "durationMs" || key === "costThb"
      ? record.unmeasured?.[key]
      : record[key]));
  const fileNote = files.missingFileSource ? "ข้อมูลจากดัชนีไฟล์ที่อ่านได้" : "ข้อมูลจากดัชนีไฟล์ของบัญชี";
  const metrics: UsageMetric[] = [
    { label: "API Requests", value: measured("requests"), unit: "count", source: "ทะเบียนกลาง" },
    { label: "Database Read", value: measured("databaseReads"), unit: "count", source: "จำนวนคำขออ่านที่ตัววัดบันทึก" },
    { label: "Database Write", value: measured("databaseWrites"), unit: "count", source: "จำนวนคำขอเขียนที่ตัววัดบันทึก" },
    { label: "Storage ทั้งบัญชี", value: null, unit: "bytes", source: "พื้นที่จัดเก็บที่ยืนยันได้ครบทุกแหล่ง" },
    { label: "ขนาดไฟล์ที่วัดได้", value: files.knownBytes, unit: "bytes",
      source: `${files.measuredObjects}/${files.indexedObjects} รายการในดัชนีมีขนาดบันทึกไว้` },
    { label: "รูปภาพที่ระบุประเภทได้", value: files.images, unit: "count", source: fileNote },
    { label: "วิดีโอที่ระบุประเภทได้", value: files.videos, unit: "count", source: fileNote },
    { label: "ไฟล์เอกสาร", value: files.artifacts, unit: "count", source: "document_artifacts" },
    { label: "ไฟล์แนบข้อความ", value: files.attachments, unit: "count", source: "message_attachments" },
    { label: "ข้อความรับ", value: inbox, unit: "count", source: "messages · บทสนทนาของบัญชี" },
    { label: "ข้อความส่งที่บันทึกไว้", value: outbox, unit: "count", source: "messages · บทสนทนาของบัญชี" },
    { label: "เหตุการณ์รับจาก LINE OA", value: events, unit: "count", source: "line_events · ยืนยัน OA ปลายทาง" },
    { label: "ข้อมูลขาเข้าที่วัดได้", value: measured("bytesIn"), unit: "bytes", source: "ขนาด payload ที่ตัววัดบันทึก" },
    { label: "ข้อมูลขาออกที่วัดได้", value: measured("bytesOut"), unit: "bytes", source: "ขนาด payload ที่ตัววัดบันทึก" },
    { label: "ระยะเวลาประมวลผล", value: measured("durationMs"), unit: "milliseconds", source: "เวลารวมเฉพาะรายการที่วัดได้" },
    { label: "AI Tokens", value: measured("tokens"), unit: "count", source: "จำนวนที่ผู้ให้บริการรายงาน" },
    { label: "Compute Usage", value: measured("computeSeconds"), unit: "seconds", source: "วินาทีประมวลผลที่ตัววัดบันทึก" },
    { label: "การเรียกบริการภายนอก", value: measured("externalCalls"), unit: "count", source: "จำนวนครั้งจากตัววัด" },
    { label: "ต้นทุนผู้ให้บริการที่บันทึกจริง", value: measured("costThb"), unit: "thb", source: "เฉพาะยอดจริงที่บันทึกเป็น THB" },
  ];
  return { records, metrics, meterAvailable: meter !== null };
}

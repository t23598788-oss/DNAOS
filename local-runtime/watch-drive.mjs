// Persistent Google Drive watcher — reads NEW financial document images from
// the locally-synced Google Drive folder using Cloud Runtime vision
// (the adapter-configured Cloud Runtime vision model, Migration Completion
// 2026-08-04 — no local Ollama), creates rows through the Connect inbound
// bridge (owner channel-expansion 2026-10-07 — NO direct receipt_documents
// insert; canonical writer + audit at /api/internal/connect/inbound-source,
// channel "drive"). Designed to run independently forever via a macOS
// LaunchAgent (see com.dnaos.drive-watcher.plist) — does NOT depend on any
// Claude/AI chat session being open. Tracks already-processed files in a local
// log so it never double-processes on repeated runs. Bridge failure = the file
// is NOT marked processed (fail-closed, retried next round — no fallback write).
import { createClient } from "@supabase/supabase-js";
import { runDeviceAiCapability } from "./ai/device-ai-runtime.mjs";
import { createDeviceEvidence } from "./ai/device-ai-evidence.mjs";
import { readFileSync, readdirSync, statSync, existsSync, appendFileSync, writeFileSync } from "fs";
import { createHash } from "crypto";
import { join } from "path";
import { getReadyOllamaUrl } from "./ollama-cloud-gateway.mjs";
import { sendConnectInboundSource } from "./connect-inbound.mjs";
import { fileURLToPath } from "url";
import { dirname } from "path";

const PROJECT_DIR = join(dirname(fileURLToPath(import.meta.url)), "..");
const DRIVE_ROOT = "/Users/tam/Library/CloudStorage/GoogleDrive-t23598788@gmail.com/ไดรฟ์ของฉัน";
const PROCESSED_LOG = "/Users/tam/dna-os-ollama/drive-processed.log";

const env = Object.fromEntries(
  readFileSync(join(PROJECT_DIR, ".env.local"), "utf8")
    .split("\n").filter((l) => l.includes("=") && !l.startsWith("#"))
    .map((l) => { const i = l.indexOf("="); return [l.slice(0, i), l.slice(i + 1)]; })
);
const db = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });

function loadProcessed() {
  if (!existsSync(PROCESSED_LOG)) return new Set();
  return new Set(readFileSync(PROCESSED_LOG, "utf8").split("\n").filter(Boolean));
}

function listImagesRecursive(dir, depth = 0, maxDepth = 3) {
  if (depth > maxDepth) return [];
  let out = [];
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  for (const e of entries) {
    if (e.name.startsWith(".")) continue;
    const full = join(dir, e.name);
    if (e.isDirectory()) {
      out = out.concat(listImagesRecursive(full, depth + 1, maxDepth));
    } else if (/\.(jpg|jpeg|png)$/i.test(e.name)) {
      out.push(full);
    }
  }
  return out;
}

async function extractSlip(imagePath) {
  const buf = readFileSync(imagePath);
  const b64 = buf.toString("base64");
  const endpoint = await getReadyOllamaUrl("[watch-drive]");
  if (!endpoint) throw new Error("Cloud Runtime ยังไม่พร้อม — จะลองใหม่รอบถัดไป");
  const result = await runDeviceAiCapability(
    "document.ocr",
    { prompt: "อ่านรูปนี้ ตอบเป็น JSON เท่านั้น format: {\"sender\":\"ชื่อผู้โอน หรือ null\",\"receiver\":\"ชื่อผู้รับ หรือ null\",\"amount\":ตัวเลขเงินอย่างเดียว หรือ null,\"bank\":\"ธนาคาร หรือ null\",\"is_receipt_type\":true หรือ false (true เฉพาะสลิปโอนเงิน/ใบเสร็จ/ใบแจ้งหนี้จริง)}", images: [b64], maxTokens: 500 },
    { endpoint, evidence: createDeviceEvidence({ db, origin: "local-runtime/watch-drive.mjs" }) },
  );
  if (!result.ok) throw new Error(result.error);
  return JSON.parse(result.output);
}

async function main() {
  if (!existsSync(DRIVE_ROOT)) {
    console.log(`[drive-watcher] ${new Date().toISOString()} ไม่พบโฟลเดอร์ Google Drive ที่ ${DRIVE_ROOT} — ข้ามรอบนี้`);
    return;
  }
  const processed = loadProcessed();
  const allFiles = listImagesRecursive(DRIVE_ROOT);
  const newFiles = allFiles.filter((f) => !processed.has(f));

  if (newFiles.length === 0) {
    console.log(`[drive-watcher] ${new Date().toISOString()} ไม่มีไฟล์ใหม่ (สแกน ${allFiles.length} ไฟล์ทั้งหมด)`);
    return;
  }

  console.log(`[drive-watcher] ${new Date().toISOString()} พบไฟล์ใหม่ ${newFiles.length} ไฟล์ — ประมวลผล...`);

  for (const f of newFiles) {
    try {
      const parsed = await extractSlip(f);
      if (parsed.is_receipt_type && parsed.amount) {
        const mtime = statSync(f).mtime.toISOString().slice(0, 10);
        // Connect inbound bridge (channel "drive") — canonical writer + audit.
        // Failure throws → caught below → file stays unprocessed → retried
        // next round. NO direct insert fallback (fail-closed by contract).
        const fileStat = statSync(f);
        const mediaSha256 = createHash("sha256").update(readFileSync(f)).digest("hex");
        const mediaMimeType = /\.png$/i.test(f) ? "image/png" : "image/jpeg";
        const created = await sendConnectInboundSource(env, {
          channel: "drive",
          media_path: `local_drive:${f}`,
          media_size_bytes: fileStat.size,
          media_mime_type: mediaMimeType,
          media_sha256: mediaSha256,
          document_type: "transfer_slip",
          vendor_name: parsed.receiver ?? null,
          sender_name: parsed.sender ?? null,
          amount: Number(parsed.amount) || null,
          document_date: mtime,
          confidence: 0.7,
          status: "ai_read",
          raw_ocr_text: JSON.stringify(parsed),
          provenance: { origin: "local-runtime/watch-drive.mjs", file: f, drive_root: DRIVE_ROOT, media_sha256: mediaSha256 },
        }, "local-runtime:watch-drive", env.DNA_OS_LOCAL_ACTOR_USER_ID ?? null);
        if (!created.ok) throw new Error(created.error ?? "INBOUND_BRIDGE_FAILED");
        console.log(`[drive-watcher]   ✓ บันทึกแล้ว: ${parsed.sender ?? "?"} -> ${parsed.receiver ?? "?"} : ${parsed.amount} บาท`);
      } else {
        console.log(`[drive-watcher]   - ข้าม (ไม่ใช่เอกสารการเงิน): ${f.split("/").pop()}`);
      }
      appendFileSync(PROCESSED_LOG, f + "\n");
    } catch (e) {
      console.log(`[drive-watcher]   ✗ ล้มเหลว ${f}: ${e.message}`);
      // ไม่บันทึกลง processed log ถ้าล้มเหลว — จะลองใหม่รอบหน้า
    }
  }
}

main().catch((e) => console.error("[drive-watcher] FATAL:", e));

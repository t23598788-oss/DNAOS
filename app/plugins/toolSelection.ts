/**
 * Per-account Workspace tool selection.
 *
 * แหล่งข้อมูลจริง = การตั้งค่าบัญชีใน app_configs (core/config/workspace-tool-settings.ts
 * ผ่าน /api/account/tool-selection) — ไม่ใช่ localStorage อีกต่อไป
 *
 * localStorage ที่นี่เป็นเพียง cache เพื่อให้ไอคอนขึ้นทันทีตอนเปิดหน้า
 * และเป็นที่เก็บชั่วคราวสำหรับผู้ใช้ที่ยังไม่ login (anonymous) เท่านั้น
 * key ยังแยกตามบัญชีเหมือนเดิม ไม่มีรหัสผ่านหรือข้อมูล Login ถูกเก็บ
 */

export const TOOL_SELECTION_EVENT = "dna-tool-selection-change";

export function toolSelectionKey(accountKey?: string | null): string {
  const account = (accountKey ?? "").trim().toLowerCase() || "anonymous";
  return `dna.plugins.selection.v1:${account}`;
}

function notify(accountKey?: string | null): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(TOOL_SELECTION_EVENT, { detail: { accountKey: accountKey ?? null } })
  );
}

/** อ่าน cache ในเบราว์เซอร์นี้ (ใช้เป็นค่าตั้งต้นระหว่างรอผลจากบัญชี) */
export function readSelectedTools(accountKey?: string | null): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(toolSelectionKey(accountKey));
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string")
      : [];
  } catch {
    return [];
  }
}

function writeCache(accountKey: string | null | undefined, ids: string[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(toolSelectionKey(accountKey), JSON.stringify(ids));
  } catch {
    // storage unavailable — server remains the source of truth
  }
}

/**
 * อ่านรายการเครื่องมือของบัญชีจาก Session กลาง (ไม่ต้องยืนยันตัวตนใหม่)
 * คืน null เมื่อยังไม่ได้ login/ยังไม่ได้กำหนดบัญชี เพื่อให้ผู้เรียกใช้ cache
 */
export async function fetchSelectedTools(accountKey?: string | null): Promise<string[] | null> {
  if (typeof window === "undefined" || !accountKey) return null;
  try {
    const res = await fetch("/api/account/tool-selection", { cache: "no-store" });
    if (!res.ok) return null;
    const json = (await res.json()) as { ok?: boolean; tools?: unknown };
    if (!json?.ok || !Array.isArray(json.tools)) return null;
    const ids = json.tools.filter((x): x is string => typeof x === "string");
    writeCache(accountKey, ids);
    return ids;
  } catch {
    return null;
  }
}

/**
 * บันทึกรายการเครื่องมือของบัญชีผ่าน API ที่ผูก session เดิม
 * (anonymous เก็บในเบราว์เซอร์นี้เท่านั้น) — โยน error เมื่อบันทึกไม่สำเร็จ
 */
export async function saveSelectedTools(
  accountKey: string | null | undefined,
  ids: string[]
): Promise<void> {
  if (typeof window === "undefined") return;
  if (!accountKey) {
    writeCache(accountKey, ids);
    notify(accountKey);
    return;
  }

  const res = await fetch("/api/account/tool-selection", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ tools: ids }),
  });
  if (!res.ok) throw new Error("TOOL_SELECTION_WRITE_FAILED");

  const json = (await res.json()) as { ok?: boolean; tools?: unknown };
  const saved = Array.isArray(json.tools)
    ? json.tools.filter((x): x is string => typeof x === "string")
    : ids;
  writeCache(accountKey, saved);
  notify(accountKey);
}

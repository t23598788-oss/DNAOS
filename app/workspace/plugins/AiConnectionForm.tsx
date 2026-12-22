"use client";

import { useEffect, useState, type FormEvent } from "react";
import { GEMINI_API_URL } from "@/services/ai/geminiEndpoint";

const SETTINGS_ROUTE = "/api/admin/ai-connection";
const ERRORS: Record<string, string> = {
  INVALID_SETTINGS: "ตรวจ API Key และ URL ของ Gemini แล้วลองใหม่",
  NO_ACTIVE_CONNECTOR: "ไม่พบ Connector Gemini กลางที่เปิดใช้งาน",
  AMBIGUOUS_CONNECTOR: "พบ Connector Gemini กลางที่เปิดใช้งานมากกว่าหนึ่งรายการ",
  OWNER_APPROVAL_REQUIRED: "การเปลี่ยนคีย์กลางต้องได้รับอนุมัติจากเจ้าของระบบ",
  GEMINI_VERIFICATION_FAILED: "Gemini ไม่รับคีย์หรือไม่อนุญาตให้เข้าถึงโมเดลที่ระบบกำหนด",
  MODEL_NOT_AVAILABLE: "โมเดลที่ระบบกำหนดไม่รองรับการเรียกประมวลผล",
  GEMINI_UNAVAILABLE: "ติดต่อ Gemini ไม่ได้ในขณะนี้ ลองใหม่อีกครั้ง",
  CONNECTOR_CHANGED: "มีการแก้การตั้งค่าพร้อมกัน กรุณาเปิดแผงใหม่ก่อนลองอีกครั้ง",
};

type Connection = { available: boolean; configured: boolean; ambiguous: boolean };

export default function AiConnectionForm() {
  const [connection, setConnection] = useState<Connection | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [apiUrl, setApiUrl] = useState(GEMINI_API_URL);
  const [apiKey, setApiKey] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);
  const [needsApproval, setNeedsApproval] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(SETTINGS_ROUTE, { cache: "no-store", signal: controller.signal });
        if (!response.ok) throw new Error("READ_FAILED");
        const result = await response.json();
        setConnection(result);
        setApiUrl(result.apiUrl);
      } catch {
        if (!controller.signal.aborted) setLoadFailed(true);
      }
    }
    void load();
    return () => controller.abort();
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || !connection?.available) return;
    setSaving(true);
    setFailed(false);
    setNeedsApproval(false);
    setMessage("");
    try {
      const response = await fetch(SETTINGS_ROUTE, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiUrl, apiKey }),
      });
      const result = await response.json();
      if (!response.ok || result.ok !== true) {
        setFailed(true);
        setNeedsApproval(result.error === "OWNER_APPROVAL_REQUIRED");
        setMessage(ERRORS[result.error] ?? "บันทึกการตั้งค่าไม่ได้");
        return;
      }
      setApiKey("");
      setConnection({ ...connection, configured: true });
      setMessage(result.changed ? "ตรวจคีย์กับ Gemini และบันทึกในตัวเชื่อมต่อเดิมแล้ว" : "ตรวจคีย์เดิมกับ Gemini ผ่านแล้ว");
    } catch {
      setFailed(true);
      setMessage("ติดต่อระบบไม่ได้ ลองใหม่อีกครั้ง");
    } finally {
      setSaving(false);
    }
  }

  async function requestApproval() {
    setSaving(true);
    try {
      const response = await fetch("/api/admin/provider-settings/gemini/request-approval", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "rotate" }),
      });
      if (!response.ok) throw new Error("REQUEST_FAILED");
      const result = await response.json();
      if (result.ok !== true) throw new Error("REQUEST_FAILED");
      setFailed(false);
      setNeedsApproval(false);
      setMessage(result.already_approved
        ? "ได้รับอนุมัติแล้ว กดตรวจและบันทึก API Key ได้"
        : "ส่งคำขอแล้ว หลังเจ้าของระบบอนุมัติ ให้กดตรวจและบันทึก API Key อีกครั้ง");
    } catch {
      setFailed(true);
      setMessage("ส่งคำขออนุมัติไม่สำเร็จ");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="mt-2 grid gap-3 border-t border-black/10 pt-4">
      <h3 className="font-semibold">ตั้งค่า Gemini สำหรับ Workspace</h3>
      <p className="text-sm">DNA OS เลือกโมเดลตามกฎของงานและเรียก API จากเซิร์ฟเวอร์ คีย์นี้ใช้กับตัวเชื่อมต่อกลางของ Workspace</p>
      <a className="text-sm underline" href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">
        เปิดหน้า API Key ใน Google AI Studio
      </a>
      {!connection?.available ? (
        <p className="text-sm">
          {loadFailed ? "อ่านการตั้งค่าไม่สำเร็จ" : connection?.ambiguous ? ERRORS.AMBIGUOUS_CONNECTOR
            : connection ? ERRORS.NO_ACTIVE_CONNECTOR : "กำลังอ่านการตั้งค่า"}
        </p>
      ) : (
        <fieldset disabled={saving} className="grid gap-3">
          <label className="grid gap-1">
            <span>URL ของ Gemini API</span>
            <input type="url" value={apiUrl} onChange={(event) => setApiUrl(event.target.value)}
              required maxLength={120} spellCheck={false} className="w-full rounded-lg border px-3 py-2" />
          </label>
          <label className="grid gap-1">
            <span>Gemini API Key</span>
            <input type="password" value={apiKey} onChange={(event) => setApiKey(event.target.value)}
              required minLength={20} maxLength={512} autoComplete="new-password"
              className="w-full rounded-lg border px-3 py-2" />
          </label>
          <p className="text-sm">{connection.configured ? "มีคีย์ในตัวเชื่อมต่อกลางแล้ว" : "ยังไม่มีคีย์ในตัวเชื่อมต่อกลาง"}</p>
          <button type="submit" className="justify-self-start rounded-lg border px-3 py-2">
            {saving ? "กำลังตรวจ API Key" : "ตรวจและบันทึก API Key"}
          </button>
        </fieldset>
      )}
      {message && <p role={failed ? "alert" : "status"} className="text-sm">{message}</p>}
      {needsApproval && (
        <button type="button" disabled={saving} onClick={requestApproval} className="justify-self-start rounded-lg border px-3 py-2">
          ขออนุมัติเปลี่ยน API Key
        </button>
      )}
    </form>
  );
}

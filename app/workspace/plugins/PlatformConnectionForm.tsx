"use client";

import { CopyConnectionValue } from "./ConnectionActions";

import { useEffect, useState } from "react";
import {
  CONNECTION_FIELDS,
  PLATFORM_NOTES,
  PLATFORM_SETUP,
  type AccountSettingsProvider,
  type ConnectionFieldSpec,
} from "./platformSpecs";

type SettingsResponse = {
  ok: boolean;
  label?: string | null;
  saved?: boolean;
  connected?: boolean;
  config?: Record<string, string>;
  credential_present?: Record<string, boolean>;
  webhook_url?: string | null;
  note?: string;
  fields?: ConnectionFieldSpec[];
  error?: string;
};

const FIELD =
  "w-full rounded-xl border border-neutral-300 bg-transparent px-3 py-3 text-sm outline-none focus:border-neutral-900";

/**
 * Owner-scoped settings form for Facebook Page / TikTok.
 *
 * - Secrets are never returned by the API and never prefilled here; an empty
 *   secret means "keep the stored value".
 * - Saving is independent of connecting: the button only saves, and the panel
 *   shows "บันทึกแล้ว" separately from "เชื่อมต่อแล้ว".
 */
export function PlatformConnectionForm({ provider }: { provider: AccountSettingsProvider }) {
  // Render the real field requirements immediately; the API response only
  // confirms them (and adds stored-value presence flags).
  const [fields, setFields] = useState<ConnectionFieldSpec[]>(CONNECTION_FIELDS[provider]);
  const [label, setLabel] = useState("");
  const [values, setValues] = useState<Record<string, string>>({});
  const [present, setPresent] = useState<Record<string, boolean>>({});
  const [saved, setSaved] = useState(false);
  const [connected, setConnected] = useState(false);
  const [webhookUrl, setWebhookUrl] = useState<string | null>(null);
  const [note, setNote] = useState(PLATFORM_NOTES[provider]);
  const [visible, setVisible] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");

  const setup = PLATFORM_SETUP[provider];

  const apply = (data: SettingsResponse) => {
    if (Array.isArray(data.fields)) setFields(data.fields);
    setLabel(data.label ?? "");
    setSaved(Boolean(data.saved));
    setConnected(Boolean(data.connected));
    setPresent(data.credential_present ?? {});
    setWebhookUrl(typeof data.webhook_url === "string" ? data.webhook_url : null);
    setNote(data.note ?? "");
    const next: Record<string, string> = {};
    for (const [key, value] of Object.entries(data.config ?? {})) {
      if (typeof value === "string") next[key] = value;
    }
    setValues(next);
  };

  const load = async () => {
    try {
      const res = await fetch(`/api/workspace/connections/${provider}`, { cache: "no-store" });
      const data = (await res.json().catch(() => null)) as SettingsResponse | null;
      if (!res.ok || !data?.ok) {
        setStatus(`อ่านการตั้งค่าไม่สำเร็จ (HTTP ${res.status})`);
        return;
      }
      apply(data);
    } catch {
      setStatus("เชื่อมต่อระบบเพื่ออ่านการตั้งค่าไม่สำเร็จ");
    }
  };

  useEffect(() => {
    setFields(CONNECTION_FIELDS[provider]);
    setNote(PLATFORM_NOTES[provider]);
    setValues({});
    setPresent({});
    setSaved(false);
    setConnected(false);
    setStatus("");
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [provider]);

  const save = async () => {
    setBusy(true);
    setStatus("");
    try {
      const body: Record<string, unknown> = { label };
      for (const field of fields) {
        const value = (values[field.key] ?? "").trim();
        if (value) body[field.key] = value;
      }
      const res = await fetch(`/api/workspace/connections/${provider}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await res.json().catch(() => null)) as SettingsResponse | null;
      if (!res.ok || !data?.ok) {
        setStatus(`บันทึกไม่สำเร็จ: ${data?.error ?? `HTTP ${res.status}`}`);
        return;
      }
      apply(data);
      // Clear only the newly typed secret inputs; stored values stay on the server.
      setValues((current) => {
        const next = { ...current };
        for (const field of fields) if (field.kind === "secret") next[field.key] = "";
        return next;
      });
      setSaved(true);
      setStatus("บันทึกการตั้งค่าแล้ว · สถานะเชื่อมต่อแยกจากสถานะบันทึก");
    } catch {
      setStatus("บันทึกการตั้งค่าไม่สำเร็จ");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 text-[11px]">
        <span
          className={`rounded-full border px-2 py-0.5 font-medium ${
            saved
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-neutral-300 bg-neutral-100 text-neutral-600"
          }`}
        >
          {saved ? "บันทึกแล้ว" : "ยังไม่บันทึก"}
        </span>
        <span
          className={`rounded-full border px-2 py-0.5 font-medium ${
            connected
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-amber-200 bg-amber-50 text-amber-800"
          }`}
        >
          {connected ? "เชื่อมต่อแล้ว" : "ยังไม่เชื่อมต่อ"}
        </span>
      </div>

      <p className="text-sm opacity-60">{note || "กรอกข้อมูลการเชื่อมต่อของบัญชีนี้"}</p>
      <p className="text-sm">เข้าสู่ระบบที่เว็บไซต์ของผู้ให้บริการ แล้วคัดลอกเฉพาะค่าของเพจหรือแอปตามช่องด้านล่าง</p>
      <nav aria-label="วิธีตั้งค่ากับผู้ให้บริการ" className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
        <a className="underline" href={setup.portal} target="_blank" rel="noopener noreferrer">{setup.portalLabel}</a>
        <a className="underline" href={setup.docs} target="_blank" rel="noopener noreferrer">เปิดคู่มือ API ทางการ</a>
      </nav>
      <hr className="opacity-20" />

      <label className="block space-y-2">
        <span className="text-sm font-medium">ชื่อที่ใช้แสดง</span>
        <input
          className={FIELD}
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="ชื่อบัญชี/เพจ"
          maxLength={120}
        />
      </label>

      {fields.map((field, index) => {
        const stored = field.kind === "secret" && present[field.key];
        const shown = visible[field.key] === true;
        return (
          <label key={field.key} className="block space-y-2">
            <span className="text-sm font-medium">
              {index + 1}. {field.label}
              {field.required ? <span className="opacity-50"> (จำเป็น)</span> : null}
            </span>
            <div className="relative">
              <input
                className={FIELD}
                style={field.kind === "secret" ? { paddingRight: 64 } : undefined}
                type={field.kind === "secret" && !shown ? "password" : "text"}
                autoComplete="new-password"
                placeholder={
                  stored
                    ? "มีค่าบันทึกแล้ว — เว้นว่างเพื่อใช้ค่าเดิม"
                    : field.placeholder
                }
                value={values[field.key] ?? ""}
                required={field.required && !stored}
                onChange={(e) => setValues((current) => ({ ...current, [field.key]: e.target.value }))}
              />
              {field.kind === "secret" && (
                <button
                  type="button"
                  onClick={() => setVisible((current) => ({ ...current, [field.key]: !shown }))}
                  aria-label={shown ? "ซ่อนค่า" : "แสดงค่า"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-neutral-500"
                >
                  {shown ? "ซ่อน" : "แสดง"}
                </button>
              )}
            </div>
            {field.help && <span className="block text-xs opacity-60">{field.help}</span>}
            {stored && (
              <span className="block text-xs opacity-60">รหัสลับถูกบันทึกไว้แล้วและจะไม่ถูกแสดงบนหน้านี้</span>
            )}
          </label>
        );
      })}

      {webhookUrl && (
        <div className="space-y-2">
          <span className="text-sm font-semibold">Webhook URL</span>
          <input readOnly value={webhookUrl} className={FIELD} aria-label="Webhook URL" />
          <CopyConnectionValue value={webhookUrl} label="คัดลอก Callback URL" />
          <p className="text-xs opacity-70">นำ URL นี้ไปกรอกในช่อง Callback URL ในส่วน Webhooks ของ Messenger</p>
        </div>
      )}

      <button
        type="button"
        onClick={() => void save()}
        disabled={busy}
        className="w-full rounded-xl bg-[#111111] py-3 text-sm font-medium text-white disabled:opacity-50"
      >
        {busy ? "กำลังบันทึก..." : "บันทึกการตั้งค่า"}
      </button>

      {status && (
        <p
          role="status"
          className={`text-center text-sm font-medium ${
            status.startsWith("บันทึกการตั้งค่าแล้ว") ? "text-green-600" : "text-red-600"
          }`}
        >
          {status}
        </p>
      )}
    </div>
  );
}

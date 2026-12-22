/** Kodchat form component (Kob Chat connection form). */

"use client";

import { CopyConnectionValue } from "./ConnectionActions";

import { useEffect, useState } from "react";
import { KOB_CHAT_DOCS } from "./platformSpecs";

type KodchatState = {
  account: { external_account_id: string; label: string | null } | null;
  connector: {
    id: string;
    status: string;
    enabled: boolean;
    last_error: string | null;
    config: Record<string, unknown>;
  } | null;
  webhook_url: string | null;
  saved?: boolean;
  connected?: boolean;
  credential_present?: Record<string, boolean>;
  fields: { base_url: string; send_message_path: string; test_path: string };
};

const FIELD = "w-full rounded-xl border border-neutral-300 bg-transparent px-3 py-3 text-sm outline-none focus:border-neutral-900";

export function KodchatForm() {
  const [baseUrl, setBaseUrl] = useState("https://kobchat.com/api/bot/v1");
  const [sendPath, setSendPath] = useState("/messages");
  const [testPath, setTestPath] = useState("/me");
  const [apiKey, setApiKey] = useState("");
  const [webhookSecret, setWebhookSecret] = useState("");
  const [keyVisible, setKeyVisible] = useState(false);
  const [secretVisible, setSecretVisible] = useState(false);
  const [webhookUrl, setWebhookUrl] = useState<string | null>(null);
  const [state, setState] = useState<KodchatState["connector"]>(null);
  const [account, setAccount] = useState<KodchatState["account"]>(null);
  const [saved, setSaved] = useState(false);
  const [connected, setConnected] = useState(false);
  const [present, setPresent] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [recipientType, setRecipientType] = useState<"userId" | "roomId">("userId");
  const [recipientId, setRecipientId] = useState("");
  const [testText, setTestText] = useState("");
  const [sendStatus, setSendStatus] = useState("");

  const load = async () => {
    try {
      const res = await fetch("/api/workspace/connectors/kodchat", { cache: "no-store" });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        setStatus(`อ่านการตั้งค่า Kob Chat ไม่สำเร็จ (HTTP ${res.status})`);
        return;
      }
      setState(data.connector ?? null);
      setAccount(data.account ?? null);
      setSaved(Boolean(data.saved));
      setConnected(Boolean(data.connected));
      setPresent(data.credential_present ?? {});
      setWebhookUrl(typeof data.webhook_url === "string" ? data.webhook_url : null);
      setBaseUrl(String(data.connector?.config?.base_url ?? data.fields?.base_url ?? "https://kobchat.com/api/bot/v1"));
      setSendPath(String(data.connector?.config?.send_message_path ?? data.fields?.send_message_path ?? "/messages"));
      setTestPath(String(data.connector?.config?.test_path ?? data.fields?.test_path ?? "/me"));
    } catch {
      setStatus("เชื่อมต่อระบบเพื่ออ่านการตั้งค่า Kob Chat ไม่สำเร็จ");
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const save = async () => {
    setBusy(true);
    setStatus("");
    try {
      const res = await fetch("/api/workspace/connectors/kodchat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          base_url: baseUrl,
          send_message_path: sendPath,
          test_path: testPath,
          api_key: apiKey,
          webhook_secret: webhookSecret,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || data?.ok !== true) {
        setStatus(`บันทึกหรือทดสอบไม่ผ่าน: ${data?.error ?? `HTTP ${res.status}`}`);
        setState(data?.connector ?? state);
        return;
      }
      setState(data.connector ?? null);
      if (data.account) setAccount(data.account);
      if (typeof data.webhook_url === "string") setWebhookUrl(data.webhook_url);
      setSaved(Boolean(data.saved));
      setConnected(Boolean(data.connected));
      if (data.credential_present) setPresent(data.credential_present);
      setApiKey("");
      setWebhookSecret("");
      setStatus(
        data.connected
          ? "บันทึกการตั้งค่าแล้ว · เชื่อมต่อแล้ว"
          : "บันทึกการตั้งค่าแล้ว · ยังไม่เชื่อมต่อ (การทดสอบเชื่อมต่อแยกจากสถานะบันทึก)",
      );
    } catch {
      setStatus("บันทึกการเชื่อมต่อไม่สำเร็จ");
    } finally {
      setBusy(false);
    }
  };

  const verifyToken = async () => {
    setBusy(true);
    setStatus("");
    try {
      const res = await fetch("/api/workspace/connectors/kodchat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verify_token", api_key: apiKey }),
      });
      const result = await res.json().catch(() => null);
      if (res.ok && result?.ok === true) {
        setStatus(`ตรวจ Bot Token ผ่าน · ${result.bot_name} · ยังต้องทดสอบ Webhook แยก`);
      } else if (result?.error === "KODCHAT_TOKEN_REJECTED") {
        setStatus("Kob Chat ไม่รับ Bot Token นี้ ตรวจว่าเป็นค่าของบอตที่เลือก");
      } else if (result?.error === "KODCHAT_TOKEN_FORMAT") {
        setStatus("Bot Token ต้องขึ้นต้นด้วย kobbot_ และไม่มีช่องว่าง");
      } else {
        setStatus("ตรวจ Bot Token ไม่สำเร็จ กรุณาลองใหม่");
      }
    } catch {
      setStatus("ติดต่อระบบเพื่อตรวจ Bot Token ไม่สำเร็จ");
    } finally {
      setBusy(false);
    }
  };

  const sendTest = async () => {
    setBusy(true);
    setSendStatus("");
    try {
      const res = await fetch("/api/workspace/connectors/kodchat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "send_test",
          recipient_type: recipientType,
          recipient_id: recipientId,
          text: testText,
        }),
      });
      const data = await res.json().catch(() => null);
      setSendStatus(
        res.ok && data?.ok
          ? `ส่งข้อความจริงสำเร็จ${data.request_id ? ` · request ${data.request_id}` : ""}`
          : `ส่งไม่สำเร็จ: ${data?.error ?? `HTTP ${res.status}`}`,
      );
    } catch {
      setSendStatus("ส่งข้อความจริงไม่สำเร็จ");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 text-[11px]">
        <span className={`rounded-full border px-2 py-0.5 font-medium ${saved ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-neutral-300 bg-neutral-100 text-neutral-600"}`}>
          {saved ? "บันทึกแล้ว" : "ยังไม่บันทึก"}
        </span>
        <span className={`rounded-full border px-2 py-0.5 font-medium ${connected ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-amber-200 bg-amber-50 text-amber-800"}`}>
          {connected ? "เชื่อมต่อแล้ว" : "ยังไม่เชื่อมต่อ"}
        </span>
      </div>
      <p className="text-sm opacity-60">
        เข้าสู่ระบบที่ Kob Chat แล้วนำ Bot Token กับ Webhook secret ของบอตมาใส่ในหน้านี้
      </p>
      <nav aria-label="คู่มือ Kob Chat" className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
        <a className="underline" href={KOB_CHAT_DOCS} target="_blank" rel="noopener noreferrer">เปิดเอกสาร Bot API</a>
        <a className="underline" href="https://kobchat.com/chats" target="_blank" rel="noopener noreferrer">เปิดแอป Kob Chat</a>
        <a className="underline" href={KOB_CHAT_DOCS + "#handoff"} target="_blank" rel="noopener noreferrer">คู่มือต่อบอตของร้าน</a>
        <a className="underline" href={KOB_CHAT_DOCS + "#webhook-security"} target="_blank" rel="noopener noreferrer">ดูหัวข้อ Webhook Security</a>
      </nav>
      {account && (
        <p className="text-xs opacity-60 break-all">
          บัญชีที่เชื่อมแล้ว: {account.label ?? "Kob Chat"} · {account.external_account_id}
        </p>
      )}
      <hr className="opacity-20" />

      <details className="space-y-3">
        <summary className="cursor-pointer text-sm font-medium">การตั้งค่า API ขั้นสูง</summary>
        <p className="text-xs opacity-70">ใช้ค่าเริ่มต้นที่ DNA OS ตั้งไว้ แก้เมื่อเอกสารของ Kob Chat ระบุเส้นทางอื่น</p>
        <label className="block space-y-2">
          <span className="text-sm font-medium">Base URL</span>
          <input className={FIELD} value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} required />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-2">
            <span className="text-sm font-medium">Send message path</span>
            <input className={FIELD} value={sendPath} onChange={(e) => setSendPath(e.target.value)} required />
          </label>
          <label className="block space-y-2">
            <span className="text-sm font-medium">Test path</span>
            <input className={FIELD} value={testPath} onChange={(e) => setTestPath(e.target.value)} required />
          </label>
        </div>
      </details>

      <label className="block space-y-2">
        <span className="text-sm font-medium">Bot Token</span>
        <span className="block text-xs opacity-70">ในแอปเปิดโปรไฟล์ → บอทของฉัน แล้วคัดลอกโทเค็นที่ขึ้นต้นด้วย kobbot_ สำหรับบัญชีร้านค้า ใช้แท็บผู้ตอบแชท → ต่อบอทของร้าน</span>
        <div className="relative">
          <input
            className={FIELD}
            style={{ paddingRight: 48 }}
            type={keyVisible ? "text" : "password"}
            autoComplete="new-password"
            placeholder={present.api_key ? "มีคีย์บันทึกแล้ว — เว้นว่างเพื่อใช้ค่าเดิม" : "วาง Bot Token ของ Kob Chat"}
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
          />
          <button
            type="button"
            onClick={() => setKeyVisible((v) => !v)}
            aria-label={keyVisible ? "ซ่อนค่า" : "แสดงค่า"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500"
          >
            {keyVisible ? "ซ่อน" : "แสดง"}
          </button>
        </div>
      </label>

      <label className="block space-y-2">
        <span className="text-sm font-medium">Webhook secret</span>
        <span className="block text-xs opacity-70">ใช้ค่าลับเดียวกับที่ตั้งไว้สำหรับตรวจลายเซ็น Webhook ของบอต</span>
        <div className="relative">
          <input
            className={FIELD}
            style={{ paddingRight: 48 }}
            type={secretVisible ? "text" : "password"}
            autoComplete="new-password"
            placeholder={present.webhook_secret ? "มี secret บันทึกแล้ว — เว้นว่างเพื่อใช้ค่าเดิม" : "16–200 ตัวอักษร ASCII ไม่มีช่องว่าง"}
            value={webhookSecret}
            onChange={(e) => setWebhookSecret(e.target.value)}
          />
          <button
            type="button"
            onClick={() => setSecretVisible((v) => !v)}
            aria-label={secretVisible ? "ซ่อนค่า" : "แสดงค่า"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500"
          >
            {secretVisible ? "ซ่อน" : "แสดง"}
          </button>
        </div>
      </label>

      <div className="space-y-2">
        <span className="text-sm font-semibold">Webhook URL สำหรับ Kob Chat</span>
        <input
          readOnly
          value={webhookUrl ?? ""}
          placeholder={saved ? "ยังไม่มี URL สาธารณะ HTTPS สำหรับ Webhook" : "บันทึกการตั้งค่าเพื่อรับ URL"}
          className={FIELD}
          aria-label="Kob Chat webhook URL"
        />
        {webhookUrl && <CopyConnectionValue value={webhookUrl} label="คัดลอก Webhook URL" />}
        <p className="text-xs opacity-60">
          URL นี้ผูกกับบัญชี DNA OS นี้ ใช้สำหรับตั้ง Webhook ของบอต และใช้ Webhook secret ด้านบนเพื่อตรวจลายเซ็น
        </p>
      </div>

      <button
        type="button"
        onClick={() => void verifyToken()}
        disabled={busy || !apiKey.trim()}
        className="w-full rounded-xl border border-neutral-300 py-3 text-sm font-medium disabled:opacity-50"
      >
        ตรวจ Bot Token
      </button>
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
            /^(บันทึกการตั้งค่าแล้ว|ตรวจ Bot Token ผ่าน)/.test(status) ? "text-green-600" : "text-red-600"
          }`}
        >
          {status}
        </p>
      )}

      <div className="space-y-2 rounded-xl border border-neutral-300 p-3">
        <p className="text-sm font-semibold">ทดสอบส่งข้อความจริง</p>
        {!connected && <p className="text-xs opacity-60">ต้องผ่าน Test และเปิดใช้งานก่อน</p>}
        <div className="grid grid-cols-3 gap-2">
          <select
            className={FIELD}
            value={recipientType}
            onChange={(e) => setRecipientType(e.target.value === "roomId" ? "roomId" : "userId")}
            disabled={!connected || busy}
            aria-label="ประเภทผู้รับ"
          >
            <option value="userId">userId</option>
            <option value="roomId">roomId</option>
          </select>
          <input
            className={FIELD}
            placeholder="recipient id"
            value={recipientId}
            onChange={(e) => setRecipientId(e.target.value)}
            disabled={!connected || busy}
          />
          <input
            className={FIELD}
            placeholder="ข้อความทดสอบ"
            value={testText}
            onChange={(e) => setTestText(e.target.value)}
            disabled={!connected || busy}
          />
        </div>
        <button
          type="button"
          onClick={() => void sendTest()}
          disabled={!connected || busy || !recipientId.trim() || !testText.trim()}
          className="w-full rounded-xl border border-neutral-400 py-2 text-sm font-medium disabled:opacity-40"
        >
          ส่งข้อความจริงผ่าน Kob Chat
        </button>
        {sendStatus && <p role="status" className="text-xs">{sendStatus}</p>}
      </div>

      {state?.last_error && <p className="text-xs text-red-600">Last error: {state.last_error}</p>}
    </div>
  );
}

/** Line OA form component (LINE out-of-app connection form). */

"use client";

import { LINE_CONSOLE, LINE_WEBHOOK_DOCS } from "./platformSpecs";

import { useEffect, useRef, useState } from "react";

type LineOAValues = {
  oaName: string;
  channelSecret: string;
  channelAccessToken: string;
};

type LoadedLine = {
  channel_id: string;
  label: string | null;
  token_verified_at: string | null;
  external_account_id: string | null;
  has_channel_secret: boolean;
  has_channel_access_token: boolean;
} | null;

export default function LineOAForm({
  webhookUrl,
  onSave,
}: {
  webhookUrl: string;
  onSave: (values: LineOAValues) => Promise<void>;
}) {
  const [oaName, setOaName] = useState("");
  const [channelSecret, setChannelSecret] = useState("");
  const [channelAccessToken, setChannelAccessToken] = useState("");
  const [secretVisible, setSecretVisible] = useState(false);
  const [tokenVisible, setTokenVisible] = useState(false);
  const [loaded, setLoaded] = useState<LoadedLine>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [savedState, setSavedState] = useState(false);
  const [connectedState, setConnectedState] = useState(false);
  const pendingSaveRef = useRef<LineOAValues | null>(null);
// คงค่าทั้งสามช่องหลังบันทึกสำเร็จ — ห้ามล้าง channelAccessToken หลังบันทึกสำเร็จ

  const field =
    "w-full rounded-xl border border-neutral-300 bg-transparent px-3 py-3 text-sm outline-none focus:border-green-500";

  // เมื่อเปิดหน้าตั้งค่าใหม่ ให้เรียกคืนข้อมูลของ LINE OA ที่ผูกกับบัญชีผู้ใช้ปัจจุบัน
  useEffect(() => {
    let cancelled = false;
    setLoadError(null);
    try {
      fetch("/api/account/line", {
        cache: "no-store"
      })
        .then((res) => res.json())
        .then((data) => {
          if (cancelled) return;
          if (data.ok && Array.isArray(data.line) && data.line.length > 0) {
            const row = data.line[0];
            setLoaded({
              channel_id: String(row.channel_id ?? ""),
              label: row.label ?? null,
              token_verified_at: row.token_verified_at ?? null,
              external_account_id: row.external_account_id ?? null,
              has_channel_secret: row.has_channel_secret === true,
              has_channel_access_token: row.has_channel_access_token === true,
            });
            setOaName(row.label ?? "");
            setSavedState(true);
            setConnectedState(Boolean(row.token_verified_at));
            // Never prefill stored secrets — blank means "keep the current value".
            setChannelSecret("");
            setChannelAccessToken("");
          } else {
            setLoaded(null);
          }
        })
        .catch((e) => {
          if (cancelled) return;
          setLoadError(e instanceof Error ? e.message : "อ่านการตั้งค้า LINE ไม่สำเร็จ");
        });
    } catch {
      // effect ของ React อาจ throw ก่อนเริ่ม; ไม่จำเป็นต้องแสดงค่า
    }
    return () => { cancelled = true; };
  }, []);

  const credentialCopied = (
    async (value: string, kind: "secret" | "token") => {
      try {
        await navigator.clipboard.writeText(value);
        setCopied(true);
        setStatus(`คัดลอก ${kind} สำเร็จ`);
      } catch {
        setStatus(`คัดลอก ${kind} ไม่สำเร็จ`);
      }
    }
  );

  const submitValues = async (
    values: LineOAValues,
    { keepFields, isRetry }: { keepFields?: boolean; isRetry?: boolean } = {}
  ) => {
    if (keepFields !== false) {
      // คงค่าทั้งสามช่องไว้หลังบันทึก — ห้ามล้าง channelAccessToken หลังบันทึกสำเร็จ
      pendingSaveRef.current = values;
    }
    await onSave(values);
    if (keepFields !== false) {
      setOaName(values.oaName);
      setChannelSecret(values.channelSecret);
      setChannelAccessToken(values.channelAccessToken);
    }

    if (!isRetry) {
      setSavedState(true);
      setConnectedState(true);
      setStatus("บันทึกการตั้งค่าแล้ว · ตรวจสอบ Channel Access Token ผ่าน");
    }
  };

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setSaving(true);
        setStatus("");
        try {
          const values = { oaName, channelSecret, channelAccessToken };
          if (pendingSaveRef.current) {
            values.oaName = pendingSaveRef.current.oaName;
            values.channelSecret = pendingSaveRef.current.channelSecret;
            values.channelAccessToken = pendingSaveRef.current.channelAccessToken;
          }
          await submitValues(values, { keepFields: true });
        } catch (error) {
          setStatus("Failed — " + (
            error instanceof Error
              ? error.message
              : "เชื่อมต่อไม่สำเร็จ"
          ));
        } finally {
          setSaving(false);
        }
      }}
    >

      <p className="text-sm opacity-60">
        เปิด LINE Developers แล้วเลือก Messaging API Channel ของ LINE Official Account ที่ต้องการเชื่อม
      </p>

      <a className="inline-block text-sm underline text-blue-600" href={LINE_CONSOLE} target="_blank" rel="noopener noreferrer">เปิด LINE Developers Console</a>
      <hr className="opacity-20" />

          <p className="mb-2 text-xs opacity-60">
            คัดลอก URL จาก DNA OS ไปวางที่ Messaging API → Webhook settings → Webhook URL แล้วกด Verify
            {" "}<a className="underline text-blue-600" href={LINE_WEBHOOK_DOCS} target="_blank" rel="noopener noreferrer">ดูวิธีตั้ง Webhook ของ LINE</a>
          </p>

      <div className="space-y-2">
        <span className="text-sm font-semibold">
          1. Webhook URL — ช่องทางรับข้อมูล
        </span>

        <div className="rounded-xl border border-neutral-300 p-3">


          <div className="flex items-center gap-2">
            <input
              readOnly
              value={webhookUrl}
              placeholder="Webhook URL"
              className="min-w-0 flex-1 bg-transparent text-xs outline-none"
            />

            <button
              type="button"
              disabled={!webhookUrl}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(webhookUrl);
                  setCopied(true);
                } catch {
                  setStatus("คัดลอก URL ไม่สำเร็จ");
                }
              }}
              className="text-xs font-medium"
            >

<svg
  width="18"
  height="18"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  strokeWidth="1.8"
  strokeLinecap="round"
  strokeLinejoin="round"
  aria-label={copied ? "คัดลอกแล้ว" : "คัดลอก URL"}
>
  {copied ? (
    <path d="m5 12 4 4L19 6" />
  ) : (
    <>
      <rect x="8" y="8" width="12" height="12" rx="2" />
      <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
    </>
  )}
</svg>

            </button>
          </div>
        </div>


      </div>

      <label className="block space-y-2">
        <span className="text-sm font-medium">
          2. ชื่อ LINE Official Account
        </span>
        <input
          className={field}
          placeholder="ชื่อ LINE Official Account"
          value={oaName}
          onChange={(e) => setOaName(e.target.value)}
          required
        />
      </label>

      <label className="block space-y-2">
        <span className="text-sm font-medium">
          3. Channel Secret — กุญแจตรวจสอบข้อมูลขาเข้า
        </span>
        <span className="block text-xs opacity-70">LINE → DNA OS | ตรวจสอบความถูกต้องของข้อมูลที่รับเข้ามา</span>
        <div className="relative">
          <input
          className={field} style={{ paddingRight: "48px" }}
          type={secretVisible ? "text" : "password"}
          autoComplete="new-password"
          placeholder={loaded?.has_channel_secret ? "มีค่าบันทึกแล้ว — เว้นว่างเพื่อใช้ค่าเดิม" : "กรอก Channel secret"}
          value={channelSecret}
          onChange={(e) => setChannelSecret(e.target.value)}
          required={!loaded?.has_channel_secret}
        />
          <button
            type="button"
            onClick={() => setSecretVisible(v => !v)}
            aria-label={secretVisible ? "ซ่อนค่า" : "แสดงค่า"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500"
          >
            <svg width="20" height="20" viewBox="0 0 24 24"
              fill="none" stroke="currentColor"
              strokeWidth="1.6" strokeLinecap="round"
              strokeLinejoin="round">
              <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/>
              <circle cx="12" cy="12" r="3"/>
              {!secretVisible && <path d="M3 3l18 18"/>}
            </svg>
          </button>
        </div>
      </label>

      <label className="block space-y-2">
        <span className="text-sm font-medium">
          4. Channel Access Token — กุญแจส่งข้อมูลขาออก
        </span>
        <span className="block text-xs opacity-70">DNA OS → LINE | อนุญาตให้ระบบส่งข้อความผ่านบัญชี LINE OA ของคุณ</span>
        <div className="relative">
          <input
          className={field} style={{ paddingRight: "48px" }}
          type={tokenVisible ? "text" : "password"}
          autoComplete="new-password"
          placeholder={loaded?.has_channel_access_token ? "มีค่าบันทึกแล้ว — เว้นว่างเพื่อใช้ค่าเดิม" : "กรอก Channel access token"}
          value={channelAccessToken}
          onChange={(e) => setChannelAccessToken(e.target.value)}
          required={!loaded?.has_channel_access_token}
        />
          <button
            type="button"
            onClick={() => setTokenVisible(v => !v)}
            aria-label={tokenVisible ? "ซ่อนค่า" : "แสดงค่า"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500"
          >
            <svg width="20" height="20" viewBox="0 0 24 24"
              fill="none" stroke="currentColor"
              strokeWidth="1.6" strokeLinecap="round"
              strokeLinejoin="round">
              <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/>
              <circle cx="12" cy="12" r="3"/>
              {!tokenVisible && <path d="M3 3l18 18"/>}
            </svg>
          </button>
        </div>
      </label>

      <hr className="opacity-20" />

      <button
        type="submit"
        disabled={saving}
        className={`w-full rounded-xl border py-3 text-sm font-medium transition-colors disabled:opacity-50 ${
          !saving && connectedState && !status.startsWith("Failed")
            ? "border-green-600 bg-[#06C755] text-white"
            : "border-neutral-300 bg-white text-neutral-900"
        }`}
      >
        {saving ? "Verifying... กำลังตรวจสอบ" : "บันทึกการเชื่อมต่อ"}
      </button>

      <p role="status" className={`text-center text-sm font-medium ${
      status.startsWith("บันทึกการตั้งค่าแล้ว")
        ? "text-green-600"
        : status.startsWith("Failed") || status.startsWith("บันทึกไม่สำเร็จ")
        ? "text-red-600"
        : "text-neutral-500"
    }`}>
        {status}
      </p>
    </form>
  );
}

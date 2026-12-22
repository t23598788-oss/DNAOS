/** Connection actions: CopyConnectionValue button component. */

"use client";

import { useState, type FormEvent } from "react";

const buttonStyle = "rounded-lg border border-neutral-400 px-3 py-2 text-sm font-semibold disabled:opacity-60";
const fieldStyle = "min-w-0 w-full rounded-lg border border-neutral-400 bg-white px-3 py-2 text-sm";

export function CopyConnectionValue({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <>
      <button type="button" className={buttonStyle} onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setFailed(false);
        } catch {
          setCopied(false);
          setFailed(true);
        }
      }}>{copied ? "คัดลอกแล้ว" : label}</button>
      {failed && <p role="status">คัดลอกอัตโนมัติไม่ได้ ให้เลือกข้อความแล้วคัดลอกเอง</p>}
    </>
  );
}

export function ErpReadCheck() {
  const [token, setToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const example = [
    'curl "https://dnaos.dev/api/v1/query"',
    '-H "X-DNA-Token: $DNA_TOKEN"',
    '-H "Content-Type: application/json"',
    '--data \'{"command":"debt.list","args":{}}\'',
  ].join(" ");

  async function runCheck(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !token.trim()) return;
    const value = token.trim();
    setToken("");
    setBusy(true);
    setStatus("กำลังอ่านยอดค้างจาก ERP…");
    try {
      const response = await fetch("/api/v1/query", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-DNA-Token": value },
        body: JSON.stringify({ command: "debt.list", args: {} }),
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(15000),
      });
      const result = await response.json().catch(() => null);
      if (response.ok && result?.ok === true && Array.isArray(result.data)) {
        setStatus(`ERP ตอบกลับสำเร็จ · พบ ${result.data.length} รายการตามสิทธิ์ของโทเค็น`);
      } else if (response.status === 401 || response.status === 403) {
        setStatus(`ระบบปฏิเสธโทเค็นหรือสิทธิ์ของคำขอนี้ (HTTP ${response.status})`);
      } else {
        setStatus(`ตรวจการอ่าน ERP ไม่สำเร็จ (HTTP ${response.status})`);
      }
    } catch {
      setStatus("ติดต่อ API ของ DNA OS ไม่สำเร็จ");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3 rounded-lg border border-neutral-300 bg-white p-3">
      <form className="space-y-2" onSubmit={runCheck}>
        <h3 className="font-bold">ทดสอบอ่านจาก ERP</h3>
        <p>เรียกคำสั่งอ่านยอดค้างบนระบบที่เปิดอยู่นี้ แสดงเฉพาะจำนวนรายการตามสิทธิ์</p>
        <label className="block space-y-1">
          <span>DNA API Token</span>
          <input className={fieldStyle} type="password" autoComplete="off" value={token}
            onChange={(event) => setToken(event.target.value)} disabled={busy} required />
        </label>
        <button className={buttonStyle} type="submit" disabled={!token.trim() || busy}>ทดสอบอ่านยอดค้าง</button>
        {status && <p role="status">{status}</p>}
      </form>
      <details>
        <summary className="cursor-pointer font-semibold">ติดตั้งบนระบบภายนอก</summary>
        <p>กำหนดตัวแปร DNA_TOKEN ในระบบหลังบ้านของคุณ แล้วเรียกคำสั่งนี้จากฝั่งเซิร์ฟเวอร์</p>
        <pre className="my-2 whitespace-pre-wrap break-all rounded bg-neutral-100 p-2 text-xs">{example}</pre>
        <CopyConnectionValue value={example} label="คัดลอกคำสั่งตัวอย่าง" />
      </details>
    </div>
  );
}

export function CheckMapCoordinates() {
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const valid = Boolean(latitude.trim() && longitude.trim()) &&
    Number.isFinite(Number(latitude)) && Number.isFinite(Number(longitude)) &&
    Math.abs(Number(latitude)) <= 90 && Math.abs(Number(longitude)) <= 180;

  return (
    <div className="space-y-2 rounded-lg border border-neutral-300 bg-white p-3">
      <h3 className="font-bold">ตรวจหมุดบนแผนที่</h3>
      <label className="block space-y-1"><span>ละติจูด</span>
        <input className={fieldStyle} inputMode="decimal" value={latitude} onChange={(event) => setLatitude(event.target.value)} />
      </label>
      <label className="block space-y-1"><span>ลองจิจูด</span>
        <input className={fieldStyle} inputMode="decimal" value={longitude} onChange={(event) => setLongitude(event.target.value)} />
      </label>
      {valid ? (
        <a className="inline-block underline" target="_blank" rel="noopener noreferrer"
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${Number(latitude)},${Number(longitude)}`)}`}>
          เปิดหมุดใน Google Maps
        </a>
      ) : <p>กรอกละติจูด −90 ถึง 90 และลองจิจูด −180 ถึง 180</p>}
      <p className="text-xs">เปิดเพื่อดูตำแหน่งบนแผนที่ การผูกหมุดกับงานหรือรถต้องทำในกระบวนงานนั้น</p>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import {
  GMAIL_ACCOUNT_SCOPES,
  GMAIL_CAPABILITY_GROUPS,
  GMAIL_DOWNSTREAM,
  GMAIL_NOTES,
  GMAIL_PROCESSING,
  GMAIL_SCOPES,
  GMAIL_SETUP_STEPS,
  GMAIL_SILOS,
  GMAIL_TRACKING_CATEGORIES,
  GMAIL_TRACKING_DEFAULTS,
  gmailScopeGrantedByUrls,
  parseGmailScopeString,
  type GmailConnectionView,
  type GmailTrackingSettings,
} from "./gmailSpecs";

const FIELD =
  "w-full rounded-xl border border-neutral-300 bg-transparent px-3 py-3 text-sm outline-none focus:border-neutral-900";

const card = "space-y-3 rounded-xl border border-neutral-300 bg-white p-4";

/**
 * Gmail plugin settings (Workspace) — ใช้ OAuth/Connector lifecycle เดิมทั้งหมด
 *
 * - ปุ่ม "อนุญาต" เรียก POST /api/workspace/connections/gmail เพื่อเตรียม connector
 *   ของ "บัญชีนี้" (ถ้ามีแล้วใช้ตัวเดิม) แล้วพาไป /api/connectors/oauth/authorize/<slug>
 *   พร้อม return=/workspace/plugins?plugin=gmail
 * - ไม่มีช่องกรอก secret ใด ๆ ในหน้านี้ และไม่แสดง token
 */
function grantedCapability(configLike: { granted_scope?: string; scope?: string }) {
  const hasKey = typeof configLike.granted_scope === "string";
  const urls = hasKey ? parseGmailScopeString(configLike.granted_scope) : parseGmailScopeString(configLike.scope);
  return {
    modify: gmailScopeGrantedByUrls(urls, "modify"),
    labels: gmailScopeGrantedByUrls(urls, "labels"),
    urls,
  };
}

export function GmailConnectionForm() {
  const [state, setState] = useState<GmailConnectionView | null>(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [tracking, setTracking] = useState<GmailTrackingSettings>(GMAIL_TRACKING_DEFAULTS);
  const [trackingBusy, setTrackingBusy] = useState(false);

  const load = async () => {
    try {
      const res = await fetch("/api/workspace/connections/gmail", { cache: "no-store" });
      const data = (await res.json().catch(() => null)) as GmailConnectionView | null;
      if (!res.ok || !data?.ok) {
        setStatus(`อ่านสถานะการเชื่อมต่อไม่สำเร็จ (HTTP ${res.status})`);
        return;
      }
      setState(data);
      setTracking(data.tracking ?? GMAIL_TRACKING_DEFAULTS);
    } catch {
      setStatus("เชื่อมต่อระบบเพื่ออ่านสถานะไม่สำเร็จ");
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("connected")) setStatus("อนุญาตสำเร็จ — ระบบบันทึกความสัมพันธ์กับบัญชีของคุณแล้ว");
    else if (params.get("error")) setStatus(`การอนุญาตไม่สำเร็จ (${params.get("error")})`);
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const connect = async () => {
    setBusy(true);
    setStatus("");
    try {
      const res = await fetch("/api/workspace/connections/gmail", { method: "POST" });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; authorize_url?: string; error?: string } | null;
      if (res.ok && data?.ok && !data.authorize_url) { await load(); return; }
      if (!res.ok || !data?.ok || !data.authorize_url) {
        setStatus(`เริ่มการอนุญาตไม่สำเร็จ: ${data?.error ?? `HTTP ${res.status}`}`);
        return;
      }
      window.location.assign(data.authorize_url);
    } catch {
      setStatus("เริ่มการอนุญาตไม่สำเร็จ");
    } finally {
      setBusy(false);
    }
  };

  const connected = Boolean(state?.connected);
  const email = state?.email ?? null;
  const granted = state ? grantedCapability(state) : { modify: false, labels: false, urls: [] as string[] };
  const needsReConsent = Boolean(state?.registered && state?.credential_status === "connected" && !(granted.modify && granted.labels));
  const trackingDirty =
    GMAIL_TRACKING_CATEGORIES.some((c) => tracking[c.id] !== (state?.tracking?.[c.id] ?? GMAIL_TRACKING_DEFAULTS[c.id]));

  const saveTracking = async () => {
    setTrackingBusy(true);
    setStatus("");
    try {
      const res = await fetch("/api/workspace/connections/gmail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tracking }),
      });
      const data = (await res.json().catch(() => null)) as GmailConnectionView | null;
      if (!res.ok || !data?.ok) {
        setStatus(`บันทึกประเภทข้อมูลไม่สำเร็จ: ${data?.blocked_reason ?? `HTTP ${res.status}`}`);
        return;
      }
      setState(data);
      setTracking(data.tracking ?? GMAIL_TRACKING_DEFAULTS);
      setStatus("บันทึกประเภทข้อมูลของบัญชีคุณแล้ว — หมวดที่ปิดอยู่จะไม่ถูกประมวลผล");
    } catch {
      setStatus("บันทึกประเภทข้อมูลไม่สำเร็จ");
    } finally {
      setTrackingBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 text-[11px]">
        <span
          className={`rounded-full border px-2 py-0.5 font-medium ${
            connected
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-amber-200 bg-amber-50 text-amber-800"
          }`}
        >
          {state?.registered ? "ลงทะเบียนแล้ว" : state ? "ยังไม่พบทะเบียนบัญชี" : "ยังไม่ทราบสถานะทะเบียน"}
        </span>
        <span className="rounded-full border border-neutral-300 bg-neutral-100 px-2 py-0.5 font-medium text-neutral-600">
          {email ? `ยืนยันบัญชีแล้ว · ${email}` : "ยังไม่ยืนยันบัญชี"}
        </span>
        <span>{state?.credential_status === "connected" ? "Credential ผ่านการตรวจครั้งล่าสุด" : state?.credential_status === "error" ? "Credential ตรวจไม่ผ่าน" : "ยังไม่ยืนยัน Credential"}</span>
      </div>

      <p className="text-sm opacity-60">
        หน้านี้แสดง Gmail ที่ผูกกับบัญชีที่ลงชื่อและใช้สิทธิ์ตามที่ Google อนุญาตให้บัญชีนี้โดยตรง — คำสั่งส่ง/ลบ/จัดการเกิดขึ้นเฉพาะเมื่อคุณสั่งเป็นครั้ง ๆ เท่านั้น ไม่มีประมวลผลอัตโนมัติจากสิทธิ์ที่ได้รับ
      </p>

      {needsReConsent && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 space-y-2">
          <p>สิทธิ์ที่ Google เคยอนุญาตยังไม่ครอบคลุมความสามารถเต็มรูปแบบ (ต้องการ gmail.modify + gmail.labels) — กดปุ่มด้านล่างเพื่ออนุญาตอีกครั้งที่ Google</p>
          <button type="button" onClick={() => void connect()} disabled={busy} className="rounded-xl bg-[#111111] px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
            {busy ? "กำลังเริ่มการอนุญาต..." : "อนุญาตสิทธิ์เพิ่มเติมที่ Google"}
          </button>
        </div>
      )}

      {state?.blocked_reason && (
        <p className="text-sm font-medium text-red-600">
          การเชื่อมต่อของบัญชีนี้ถูกระงับ: {state.blocked_reason} — ต้องให้เจ้าของบัญชีเดิมตรวจสอบก่อน
        </p>
      )}
      {email && !connected && (
        <p className="text-sm text-amber-700">
          อนุญาตแล้วและยืนยันบัญชีแล้ว — ยังต้องเปิดใช้งาน (Enable) ตาม Connector Lifecycle ก่อนระบบจึงจะอ่านอีเมลได้
        </p>
      )}
      {state?.last_error && (
        <p className="text-sm text-amber-700">สถานะล่าสุดของ connector: {state.last_error}</p>
      )}

      {state?.authorize_ready && !state.blocked_reason && !(email && state.credential_status === "connected") && (
      <button
        type="button"
        onClick={() => void connect()}
        disabled={busy || Boolean(state?.blocked_reason)}
        className="w-full rounded-xl bg-[#111111] py-3 text-sm font-medium text-white disabled:opacity-50"
      >
        {busy ? "กำลังเริ่มการอนุญาต..." : "ยืนยัน Connector เดิม"}
      </button>
      )}

      {status && (
        <p
          role="status"
          className={`text-center text-sm font-medium ${
            status.startsWith("อนุญาตสำเร็จ") ? "text-green-600" : "text-red-600"
          }`}
        >
          {status}
        </p>
      )}

      <section className={card}>
        <h3 className="font-bold">ประเภทข้อมูลที่ต้องการติดตาม</h3>
        <p className="text-xs opacity-60">
          ค่าเริ่มต้นทุกหมวดปิดอยู่ — เปิดเฉพาะหมวดที่ต้องการ และเฉพาะบัญชีของคุณเท่านั้น
          หมวดที่ระบุว่า “ยังไม่รองรับรายบัญชี” จะบันทึกตัวเลือกไว้ แต่ยังไม่มีการประมวลผลใด ๆ
        </p>
        <div className="space-y-3">
          {GMAIL_TRACKING_CATEGORIES.map((category) => (
            <label key={category.id} className="flex items-start gap-3 text-sm">
              <input
                type="checkbox"
                checked={tracking[category.id]}
                disabled={!state?.registered || trackingBusy}
                onChange={(event) =>
                  setTracking((prev) => ({ ...prev, [category.id]: event.target.checked }))
                }
                className="mt-1"
              />
              <span>
                <span className="font-semibold">{category.label}</span>
                {" — "}
                <span className={!category.supported ? "text-amber-700" : "opacity-80"}>
                  {category.supported ? category.reads : "ยังไม่รองรับรายบัญชี"}
                </span>
                <span className="block text-xs opacity-60">{category.note}</span>
              </span>
            </label>
          ))}
        </div>
        <button
          type="button"
          onClick={() => void saveTracking()}
          disabled={!state?.registered || !trackingDirty || trackingBusy || Boolean(state?.blocked_reason)}
          className="w-full rounded-xl bg-[#111111] py-3 text-sm font-medium text-white disabled:opacity-50"
        >
          {trackingBusy ? "กำลังบันทึก..." : "บันทึกประเภทข้อมูล"}
        </button>
        {!state?.registered && (
          <p className="text-xs opacity-60">เชื่อม Gmail ของบัญชีคุณก่อนจึงจะบันทึกประเภทข้อมูลได้</p>
        )}
      </section>

      <section className={card}>
        <h3 className="font-bold">วิธีเชื่อมต่อ</h3>
        <ol className="space-y-2 text-sm">
          {GMAIL_SETUP_STEPS.map((step) => (
            <li key={step.title}>
              <span className="font-semibold">{step.title}</span>
              <span className="block opacity-70">{step.text}</span>
            </li>
          ))}
        </ol>
        <p className="text-xs opacity-60">{GMAIL_NOTES.ownership}</p>
        <p className="text-xs opacity-60">{GMAIL_NOTES.duplicate}</p>
      </section>

      <section className={card}>
        <h3 className="font-bold">ขอบเขตการรับข้อมูล</h3>
        {GMAIL_SCOPES.map((scope) => (
          <div key={scope.scope} className="space-y-1 text-sm">
            <p className="font-semibold">{scope.label}</p>
            <p className="break-all text-xs opacity-60">{scope.scope}</p>
            <p className="opacity-80">อ่าน: {scope.reads}</p>
            <p className="opacity-80">ใช้เพื่อ: {scope.purpose}</p>
          </div>
        ))}
        <p className="text-xs opacity-60">{GMAIL_NOTES.readOnly}</p>
      </section>

      <section className={card}>
        <h3 className="font-bold">ความสามารถของ Gmail รายบัญชี (DNA-000239)</h3>
        <p className="text-xs opacity-60">
          รายการนี้คือสิ่งที่ API รองรับตามสิทธิ์ที่ Google อนุญาตให้บัญชีนี้ — ไม่มีการส่ง ลบ หรือประมวลผลอัตโนมัติ และยังไม่มีปุ่มดำเนินการในหน้านี้ (เรียกผ่าน POST /api/workspace/gmail ต่อคำสั่งเท่านั้น)
        </p>
        <p className="text-xs">
          grant ปัจจุบัน: {granted.modify ? "modify ✓" : "modify ✗"} · {granted.labels ? "labels ✓" : "labels ✗"}
          {granted.urls.length ? <> · <span className="break-all opacity-60">{granted.urls.join(" ")}</span></> : " · ยังไม่มี grant ชุดใหม่"}
        </p>
        <div className="space-y-3">
          {GMAIL_CAPABILITY_GROUPS.map((group) => (
            <div key={group.id} className="space-y-1 text-sm">
              <p className="font-semibold">{group.title}</p>
              <ul className="space-y-1">
                {group.actions.map((item) => (
                  <li key={`${group.id}:${item.action}`}>
                    <span className="font-medium">{item.label}</span> <span className="break-all text-xs opacity-60">({item.action})</span>
                    <span className="block text-xs opacity-60">{item.detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="text-xs opacity-60">สิทธิ์ที่ขอ: {GMAIL_ACCOUNT_SCOPES.map((s) => s.scope).join(" + ")} — ไม่ขอสิทธิ์ลบถาวร (mail.google.com) จึงไม่มีคำสั่งลบอีเมลถาวรในระบบ</p>
      </section>

      <section className={card}>
        <h3 className="font-bold">กลไกประมวลผล</h3>
        <ul className="space-y-2 text-sm">
          {GMAIL_PROCESSING.map((stage) => (
            <li key={stage.stage}>
              <span className="font-semibold">{stage.stage}</span>
              <span className="block opacity-80">{stage.mechanism}</span>
              <span className="block text-xs opacity-60">เก็บที่: {stage.where}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className={card}>
        <h3 className="font-bold">Silo ปลายทาง</h3>
        <ul className="space-y-2 text-sm">
          {GMAIL_SILOS.map((silo) => (
            <li key={silo.silo}>
              <span className="font-semibold">{silo.silo}</span>
              <span className="block text-xs opacity-60">{silo.tables}</span>
              <span className="block opacity-80">{silo.purpose}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className={card}>
        <h3 className="font-bold">ความสามารถที่นำข้อมูลไปใช้ต่อ</h3>
        <ul className="space-y-2 text-sm">
          {GMAIL_DOWNSTREAM.map((item) => (
            <li key={item.consumer}>
              <span className="font-semibold">{item.consumer}</span>
              <span className="block opacity-80">{item.what}</span>
            </li>
          ))}
        </ul>
        <input readOnly value={state?.scope ?? GMAIL_SCOPES[0].scope} className={`${FIELD} text-xs`} aria-label="OAuth scope" />
      </section>
    </div>
  );
}

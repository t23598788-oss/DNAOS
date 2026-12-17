"use client";

/**
 * BusinessDirectory — UI ของ DNA OS Plugin Directory (สาธารณะ)
 *
 * ขอบเขต: อ่านแค็ตตาล็อก static จาก ./catalog เท่านั้น
 *   - ไม่เรียก API/ไม่เขียน DB/ไม่มี credential ของลูกค้า
 *   - ไม่มีสถานะ "เชื่อมต่อแล้ว": ทุกใบคือ "มีช่องทางเชื่อมต่อทางการ"
 *   - โลโก้แบรนด์: ยังใช้ monogram จนได้รับอนุญาตให้ใช้ไฟล์โลโก้จริง
 */

import { useEffect, useMemo, useState } from "react";
import {
  BUSINESS_DIRECTORY,
  DIRECTORY_CATEGORIES,
  CATEGORY_BY_ID,
  type BusinessDirectoryEntry,
  type PluginCategoryId,
} from "./catalog";
import { WORKSPACE_TOOL_GROUPS, WORKSPACE_TOOLS } from "./workspaceTools";
import { fetchSelectedTools, readSelectedTools, saveSelectedTools } from "./toolSelection";

type CategoryFilter = "all" | PluginCategoryId;
type DirectoryView = "tools" | "external";

/** รายการที่ผู้ใช้เลือกไว้ว่าต้องการใช้ — บันทึกเป็นการตั้งค่าบัญชีใน app_configs
 *  ผ่าน session เดิม แยกตามบัญชี; ไม่ใช่สถานะการเชื่อมต่อ
 *  (การเชื่อมต่อจริงยังทำที่ /admin/connectors) */

const ORIGIN_LABEL: Record<BusinessDirectoryEntry["origin"], string> = {
  TH: "ไทย",
  INTL: "ต่างประเทศ",
};

/** สีตัวอักษรบนไทล์ monogram — แบรนด์สีอ่อน (เหลือง) ต้องใช้ตัวอักษรเข้มเพื่อให้อ่านได้ */
function onBrand(color: string): string {
  const hex = color.replace("#", "");
  if (hex.length !== 6) return "#fff";
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.62 ? "#292724" : "#fff";
}

export function BusinessDirectory({
  accountKey,
  initialSelected = [],
}: {
  accountKey?: string | null;
  initialSelected?: string[];
}) {
  const [view, setView] = useState<DirectoryView>("tools");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [picked, setPicked] = useState<string[]>(initialSelected);
  const [onlyPicked, setOnlyPicked] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // ค่าเริ่มต้นมาจากการตั้งค่าบัญชี (server) — ถ้ามี cache ในเครื่องให้แสดงก่อน
  // แล้วจึงยืนยันกับบัญชีอีกครั้งเมื่อเปิดหน้า (รองรับการเปลี่ยนเครื่อง/เบราว์เซอร์)
  useEffect(() => {
    let cancelled = false;
    const fallback = initialSelected.length > 0
      ? initialSelected
      : readSelectedTools(accountKey);
    setPicked(fallback);

    if (accountKey) {
      void fetchSelectedTools(accountKey).then((fromAccount) => {
        if (!cancelled && fromAccount) setPicked(fromAccount);
      });
    }
    return () => { cancelled = true; };
  }, [accountKey, initialSelected]);

  const togglePicked = async (id: string) => {
    const previous = picked;
    const next = previous.includes(id)
      ? previous.filter((x) => x !== id)
      : [...previous, id];
    setPicked(next);
    setSaveError(null);
    try {
      await saveSelectedTools(accountKey, next);
    } catch {
      setPicked(previous);
      setSaveError("บันทึกการตั้งค่าเครื่องมือไม่สำเร็จ — ลองอีกครั้ง");
    }
  };

  const toolGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return WORKSPACE_TOOL_GROUPS.map((group) => ({
      ...group,
      tools: WORKSPACE_TOOLS.filter((tool) => {
        if (tool.group !== group.id) return false;
        if (!q) return true;
        return (
          tool.label.toLowerCase().includes(q) ||
          tool.purpose.toLowerCase().includes(q) ||
          group.label.toLowerCase().includes(q)
        );
      }),
    })).filter((group) => group.tools.length > 0);
  }, [query]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BUSINESS_DIRECTORY.filter((entry) => {
      if (onlyPicked && !picked.includes(entry.id)) return false;
      if (category !== "all" && entry.category !== category) return false;
      if (!q) return true;
      const categoryLabel = CATEGORY_BY_ID.get(entry.category)?.label ?? "";
      return (
        entry.name.toLowerCase().includes(q) ||
        (entry.legalName ?? "").toLowerCase().includes(q) ||
        entry.benefit.toLowerCase().includes(q) ||
        categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [query, category, onlyPicked, picked]);

  const groups = useMemo(
    () =>
      DIRECTORY_CATEGORIES.map((cat) => ({
        ...cat,
        entries: visible.filter((e) => e.category === cat.id),
      })).filter((g) => g.entries.length > 0),
    [visible],
  );

  const selected = selectedId ? BUSINESS_DIRECTORY.find((e) => e.id === selectedId) ?? null : null;
  const selectedCategory = selected ? CATEGORY_BY_ID.get(selected.category) ?? null : null;

  return (
    <div className="pd-root">
      <style>{CSS}</style>

      <header className="pd-top">
        <a className="pd-wordmark" href="/">
          DNA<span>OS</span>
        </a>
        <nav className="pd-nav">
          <a href="/workspace">Workspace</a>
          <a href="/admin/connectors">การเชื่อมต่อ</a>
        </nav>
      </header>

      <main className="pd-main">
        <section className="pd-intro">
          <p className="pd-eyebrow">Plugin Directory</p>
          <h1>ปลั๊กอินและเครื่องมือของ DNA OS</h1>
          <p className="pd-lead">
            Workspace เดียวกันสำหรับทุกอาชีพ — ความสามารถที่ต่างกันมาจากปลั๊กอินและสิทธิ์
            ไม่ใช่หน้าจอแยกตามสายอาชีพ เลือกใช้เฉพาะเครื่องมือและบริการที่คุณต้องการ
          </p>
          <p className="pd-lead pd-lead--muted">
            เครื่องมือใน DNA OS เปิดหน้าเดิมตามสิทธิ์ของบัญชีคุณ ส่วนบริการภายนอกเป็นสารบบ
            ของแพลตฟอร์มที่มีช่องทางเชื่อมต่อทางการ — การมีเอกสาร API ไม่ได้หมายความว่าเชื่อมต่อแล้ว
          </p>
        </section>

        <div className="pd-views" role="tablist" aria-label="ประเภทปลั๊กอิน">
          <button
            type="button"
            role="tab"
            aria-selected={view === "tools"}
            className="pd-view"
            onClick={() => { setView("tools"); setSelectedId(null); }}
          >
            เครื่องมือใน DNA OS <span>{WORKSPACE_TOOLS.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === "external"}
            className="pd-view"
            onClick={() => setView("external")}
          >
            บริการภายนอก <span>{BUSINESS_DIRECTORY.length}</span>
          </button>
        </div>

        <section className="pd-controls" aria-label="ค้นหาและกรอง">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={view === "tools" ? "ค้นหาเครื่องมือ…" : "ค้นหาชื่อบริการหรือหมวดหมู่…"}
            aria-label={view === "tools" ? "ค้นหาเครื่องมือ" : "ค้นหาบริการ"}
            className="pd-search"
          />
          {view === "external" && (
            <div className="pd-chips" role="group" aria-label="หมวดหมู่">
              <button
                type="button"
                className="pd-chip"
                aria-pressed={category === "all" && !onlyPicked}
                onClick={() => { setCategory("all"); setOnlyPicked(false); }}
              >
                ทั้งหมด <span>{BUSINESS_DIRECTORY.length}</span>
              </button>
              {DIRECTORY_CATEGORIES.map((cat) => {
                const count = BUSINESS_DIRECTORY.filter((e) => e.category === cat.id).length;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    className="pd-chip"
                    aria-pressed={category === cat.id && !onlyPicked}
                    onClick={() => { setCategory(cat.id); setOnlyPicked(false); }}
                    title={cat.description}
                  >
                    {cat.label} <span>{count}</span>
                  </button>
                );
              })}
              <button
                type="button"
                className="pd-chip pd-chip--picked"
                aria-pressed={onlyPicked}
                onClick={() => setOnlyPicked((v) => !v)}
                title="รายการที่คุณเลือกไว้ว่าต้องการใช้ (เก็บในเบราว์เซอร์นี้)"
              >
                ★ รายการของฉัน <span>{picked.length}</span>
              </button>
            </div>
          )}
          <p className="pd-result-line">
            {view === "tools"
              ? `แสดง ${toolGroups.reduce((n, g) => n + g.tools.length, 0)} จาก ${WORKSPACE_TOOLS.length} เครื่องมือ`
              : `แสดง ${visible.length} จาก ${BUSINESS_DIRECTORY.length} บริการ${
                  category !== "all" ? ` · ${CATEGORY_BY_ID.get(category)?.label ?? ""}` : ""
                }${onlyPicked ? " · เฉพาะรายการของฉัน" : ""}`}
          </p>
        </section>

        {view === "tools" && (
          <div className="pd-tools">
            {toolGroups.length === 0 && (
              <p className="pd-empty">ไม่พบเครื่องมือที่ตรงกับคำค้น</p>
            )}
            {toolGroups.map((group) => (
              <section key={group.id} className="pd-group" aria-label={group.label}>
                <div className="pd-group-head">
                  <h2>{group.label}</h2>
                  <span className="pd-group-count">{group.tools.length}</span>
                </div>
                <p className="pd-group-desc">{group.description}</p>
                <div className="pd-grid">
                  {group.tools.map((tool) => {
                    const body = (
                      <>
                        <span className="pd-tool-glyph" aria-hidden="true">{tool.label.slice(0, 1)}</span>
                        <span className="pd-tile-text">
                          <span className="pd-tile-name">{tool.label}</span>
                          <span className="pd-tile-meta">{tool.purpose}</span>
                        </span>
                        <span className="pd-plus" aria-hidden="true">
                          {tool.disabledNote ? "–" : "→"}
                        </span>
                      </>
                    );
                    if (tool.disabledNote) {
                      return (
                        <div
                          key={tool.id}
                          className="pd-tile pd-tile--tool pd-tile--off"
                          title={tool.disabledNote}
                          aria-disabled="true"
                        >
                          {body}
                        </div>
                      );
                    }
                    const isPicked = picked.includes(tool.id);
                    return (
                      <div key={tool.id} className="pd-tile pd-tile--tool pd-tile--selectable">
                        <a
                          className="pd-tile-link"
                          href={tool.route ?? tool.external}
                          target={tool.external ? "_blank" : undefined}
                          rel={tool.external ? "noreferrer noopener" : undefined}
                        >
                          {body}
                        </a>
                        {tool.id === "line" ? (
                          <span className="pd-select pd-select--fixed">ใช้แชทเดิม</span>
                        ) : (
                          <button
                            type="button"
                            className="pd-select"
                            aria-pressed={isPicked}
                            onClick={() => void togglePicked(tool.id)}
                          >
                            {isPicked ? "เปิดใช้แล้ว" : "เปิดใช้"}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
            {saveError && <p className="pd-tools-note pd-tools-note--error" role="alert">{saveError}</p>}
            <p className="pd-tools-note">
              การเปิดเครื่องมือบันทึกเป็นการตั้งค่าของบัญชีคุณผ่าน session เดิม —
              หน้านี้ไม่เปลี่ยนสิทธิ์และไม่เก็บ credential
            </p>
          </div>
        )}

        {view === "external" && (
        <div className={`pd-body${selected ? " pd-body--detail" : ""}`}>
          <div className="pd-list">
            {groups.length === 0 && (
              <p className="pd-empty">ไม่พบบริการที่ตรงกับคำค้น — ลองใช้ชื่อหรือหมวดหมู่กว้างขึ้น</p>
            )}

            {groups.map((group) => (
              <section key={group.id} className="pd-group" aria-label={group.label}>
                <div className="pd-group-head">
                  <h2>{group.label}</h2>
                  <span className="pd-group-en">{group.labelEn}</span>
                  <span className="pd-group-count">{group.entries.length}</span>
                </div>
                <p className="pd-group-desc">{group.description}</p>
                <div className="pd-grid">
                  {group.entries.map((entry) => (
                    <button
                      key={entry.id}
                      type="button"
                      className="pd-tile"
                      aria-pressed={selectedId === entry.id}
                      onClick={() => setSelectedId(selectedId === entry.id ? null : entry.id)}
                    >
                      <span
                        className="pd-monogram"
                        style={{ background: entry.brandColor, color: onBrand(entry.brandColor) }}
                        aria-hidden="true"
                      >
                        {entry.monogram}
                      </span>
                      <span className="pd-tile-text">
                        <span className="pd-tile-name">{entry.name}</span>
                        <span className="pd-tile-meta">
                          {ORIGIN_LABEL[entry.origin]} · {entry.channels.join(" · ")}
                        </span>
                      </span>
                      <span className="pd-plus" aria-hidden="true">
                        +
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            ))}
          </div>

          {selected && (
            <aside className="pd-detail" aria-label={`รายละเอียด ${selected.name}`}>
              <div className="pd-detail-head">
                <span
                  className="pd-monogram pd-monogram--lg"
                  style={{ background: selected.brandColor, color: onBrand(selected.brandColor) }}
                  aria-hidden="true"
                >
                  {selected.monogram}
                </span>
                <div className="pd-detail-title">
                  <h2>{selected.name}</h2>
                  <p>
                    {selected.legalName ? `${selected.legalName} · ` : ""}
                    {selectedCategory?.label ?? ""} · {ORIGIN_LABEL[selected.origin]}
                  </p>
                </div>
                <button
                  type="button"
                  className="pd-close"
                  onClick={() => setSelectedId(null)}
                  aria-label="ปิดรายละเอียด"
                >
                  ×
                </button>
              </div>

              <p className="pd-benefit">{selected.benefit}</p>

              <div className="pd-links">
                <a href={selected.website} target="_blank" rel="noreferrer noopener">
                  เว็บไซต์
                </a>
                <a href={selected.developerPortal} target="_blank" rel="noreferrer noopener">
                  Developer Portal
                </a>
              </div>

              <DetailBlock title="เอกสารและช่องทางเชื่อมต่อ">
                <ul className="pd-doc-list">
                  {selected.docs.map((doc) => (
                    <li key={doc.url}>
                      <a href={doc.url} target="_blank" rel="noreferrer noopener">
                        {doc.label}
                      </a>
                    </li>
                  ))}
                </ul>
                <div className="pd-channel-row">
                  {selected.channels.map((channel) => (
                    <span key={channel} className="pd-channel">
                      {channel}
                    </span>
                  ))}
                </div>
              </DetailBlock>

              <DetailBlock title="วิธีเชื่อมบัญชีและยืนยันสิทธิ์">
                <p>{selected.auth.method}</p>
                <ol className="pd-steps">
                  {selected.auth.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </DetailBlock>

              <DetailBlock title="ความสามารถหลังเชื่อมต่อ">
                <ul className="pd-bullets">
                  {selected.capabilities.map((cap) => (
                    <li key={cap}>{cap}</li>
                  ))}
                </ul>
              </DetailBlock>

              <DetailBlock title="เงื่อนไขการอนุมัติและข้อจำกัด">
                <p>{selected.approval.requirement}</p>
                <ul className="pd-bullets pd-bullets--limits">
                  {selected.approval.limits.map((limit) => (
                    <li key={limit}>{limit}</li>
                  ))}
                </ul>
              </DetailBlock>

              <button
                type="button"
                className={`pd-pick${picked.includes(selected.id) ? " pd-pick--on" : ""}`}
                aria-pressed={picked.includes(selected.id)}
                                            onClick={() => void togglePicked(selected.id)}
                          >
                {picked.includes(selected.id) ? "★ อยู่ในรายการของฉัน" : "☆ เพิ่มในรายการของฉัน"}
              </button>
              <p className="pd-pick-note">
                รายการนี้เก็บในเบราว์เซอร์เครื่องนี้เพื่อช่วยจำสิ่งที่ต้องการเชื่อมต่อ — ยังไม่ใช่การเชื่อมต่อ
              </p>

              <footer className="pd-detail-foot">
                <span className="pd-status">ยังไม่เชื่อมต่อ · ข้อมูลสารบรณ์เท่านั้น</span>
                <span>ตรวจลิงก์ {selected.verifiedAt}</span>
              </footer>
            </aside>
          )}
        </div>
        )}

        <section className="pd-disclaimer">
          <h2>ข้อกำหนดการใช้งานสารบบ</h2>
          <ul>
            <li>
              โลโก้แบรนด์: หน้านี้ใช้ตัวอักษรย่อ (monogram) แทนไฟล์โลโก้จริง
              จนกว่าจะได้รับอนุญาตตาม brand guideline ของแต่ละแพลตฟอร์ม
            </li>
            <li>
              รายการนี้ไม่ใช่การรับรองว่าธุรกิจของคุณจะได้รับอนุมัติ — เงื่อนไขการอนุมัติ
              และข้อจำกัดเป็นของแพลตฟอร์มนั้น ๆ และอาจเปลี่ยนแปลงได้
            </li>
            <li>
              ไม่มีการเก็บ credential, token หรือข้อมูลบัญชีในสารบบนี้
              การเชื่อมต่อจริงทำที่หน้า /admin/connectors หลังได้รับสิทธิ์จากเจ้าของบัญชี
            </li>
            <li>
              “รายการของฉัน” บันทึกเป็นการตั้งค่าของบัญชี (แยกตามบัญชี ใช้ได้หลายเครื่อง)
              และไม่ใช่สถานะการเชื่อมต่อ — ผู้ใช้ที่ยังไม่ login จะเก็บไว้ในเบราว์เซอร์นี้เท่านั้น
            </li>
            <li>ตรวจสอบลิงก์/เอกสารล่าสุด: 2 ธันวาคม 2026</li>
          </ul>
        </section>
      </main>
    </div>
  );
}

function DetailBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="pd-block">
      <h3>{title}</h3>
      {children}
    </section>
  );
}

const CSS = `
.pd-root{min-height:100dvh;background:#faf8f4;color:#292724;font-family:'Sarabun',Tahoma,system-ui,sans-serif;font-size:14px;line-height:1.65;-webkit-font-smoothing:antialiased}
.pd-root *{box-sizing:border-box}
.pd-root a{color:inherit}
.pd-top{display:flex;align-items:center;gap:16px;justify-content:space-between;padding:18px 28px;border-bottom:1px solid #e9e3d8;background:rgba(250,248,244,.92);position:sticky;top:0;z-index:20;backdrop-filter:blur(10px)}
.pd-wordmark{font-weight:700;letter-spacing:.12em;text-decoration:none;font-size:13px}
.pd-wordmark span{font-weight:400;margin-left:4px;color:#8a8279}
.pd-nav{display:flex;gap:16px;font-size:13px}
.pd-nav a{text-decoration:none;color:#5b5751}
.pd-nav a:hover{color:#292724;text-decoration:underline}
.pd-main{max-width:1180px;margin:0 auto;padding:40px 28px 72px}
.pd-eyebrow{font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#8a8279;margin:0 0 10px}
.pd-intro h1{font-size:32px;line-height:1.3;margin:0 0 12px;font-weight:600;letter-spacing:-.01em}
.pd-lead{margin:0 0 8px;max-width:760px;color:#4a463f}
.pd-lead--muted{font-size:13px;color:#8a8279}
.pd-views{display:flex;gap:4px;margin:24px 0 0;border-bottom:1px solid #e9e3d8}
.pd-view{border:0;border-bottom:2px solid transparent;background:transparent;font:inherit;font-size:13px;color:#8a8279;padding:9px 12px;border-radius:8px 8px 0 0;cursor:pointer;display:inline-flex;align-items:center;gap:6px}
.pd-view span{font-size:11px;color:#a39b8f}
.pd-view:hover{color:#292724;background:#f4f0e8}
.pd-view[aria-selected="true"]{color:#292724;border-bottom-color:#292724;font-weight:600}
.pd-controls{margin:16px 0 8px;display:flex;flex-direction:column;gap:12px}
.pd-search{width:100%;max-width:420px;border:1px solid #ddd6c8;background:#fff;border-radius:10px;padding:10px 14px;font:inherit;outline:none}
.pd-search:focus{border-color:#b9b0a0;box-shadow:0 0 0 3px rgba(81,75,69,.08)}
.pd-chips{display:flex;flex-wrap:wrap;gap:8px}
.pd-chip{display:inline-flex;align-items:center;gap:6px;border:1px solid #ddd6c8;background:#fff;border-radius:999px;padding:6px 12px;font:inherit;font-size:13px;cursor:pointer;color:#5b5751}
.pd-chip span{font-size:11px;color:#9a9388}
.pd-chip[aria-pressed="true"]{background:#292724;border-color:#292724;color:#fff}
.pd-chip[aria-pressed="true"] span{color:#d8d2c6}
.pd-chip--picked{border-style:dashed}
.pd-tools{margin-top:20px}
.pd-tool-glyph{width:32px;height:32px;flex:0 0 32px;border-radius:9px;display:inline-flex;align-items:center;justify-content:center;background:#f1ece2;color:#5b5751;font-size:13px;font-weight:600}
.pd-tile--tool{text-decoration:none;min-height:56px}
.pd-tile--selectable{display:flex;align-items:center;gap:8px;padding:0 8px 0 0}
.pd-tile-link{display:flex;align-items:center;gap:10px;flex:1;min-width:0;text-decoration:none;color:inherit;padding:10px 12px}
.pd-select{flex:0 0 auto;border:1px solid #cfc6b6;background:#fff;color:#5b5751;border-radius:8px;padding:6px 9px;font:inherit;font-size:11.5px;cursor:pointer}
.pd-select[aria-pressed="true"]{background:#292724;border-color:#292724;color:#fff}
.pd-select--fixed{border-style:dashed;color:#9a9388;cursor:default}
.pd-tile--off{background:#faf8f4;border-style:dashed;cursor:not-allowed;opacity:.7}
.pd-tile--off .pd-plus{color:#a39b8f}
.pd-tools-note{font-size:12px;color:#8a8279;margin:4px 0 8px}
.pd-tools-note--error{color:#a13a2f}
.pd-pick{margin-top:14px;width:100%;border:1px solid #292724;background:#fff;color:#292724;border-radius:10px;padding:9px 12px;font:inherit;font-size:12.5px;cursor:pointer}
.pd-pick:hover{background:#f4f0e8}
.pd-pick--on{background:#292724;color:#fff}
.pd-pick--on:hover{background:#1f1d1b}
.pd-pick-note{font-size:11px;color:#9a9388;margin:6px 0 0}
.pd-result-line{font-size:12px;color:#8a8279;margin:0}
.pd-body{display:grid;grid-template-columns:minmax(0,1fr);gap:24px;margin-top:20px;align-items:start}
.pd-body--detail{grid-template-columns:minmax(0,1fr) minmax(340px,420px)}
.pd-group{margin-bottom:30px}
.pd-group-head{display:flex;align-items:baseline;gap:8px;border-bottom:1px solid #e9e3d8;padding-bottom:8px}
.pd-group-head h2{font-size:15px;font-weight:600;margin:0}
.pd-group-en{font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:#a39b8f}
.pd-group-count{margin-left:auto;font-size:11px;color:#8a8279}
.pd-group-desc{font-size:12px;color:#8a8279;margin:6px 0 12px}
.pd-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(196px,1fr));gap:8px}
.pd-tile{display:flex;align-items:center;gap:10px;text-align:left;border:1px solid #e5dfd3;background:#fff;border-radius:12px;padding:9px 10px;cursor:pointer;font:inherit;color:inherit;min-height:56px;transition:border-color .15s ease,transform .15s ease,box-shadow .15s ease}
.pd-tile:hover{border-color:#c9c0b0;box-shadow:0 2px 6px rgba(41,39,36,.05)}
.pd-tile[aria-pressed="true"]{border-color:#292724;box-shadow:0 0 0 1px #292724 inset}
.pd-monogram{width:34px;height:34px;flex:0 0 34px;border-radius:9px;display:inline-flex;align-items:center;justify-content:center;color:#fff;font-size:11px;font-weight:600;letter-spacing:.02em}
.pd-monogram--lg{width:44px;height:44px;flex-basis:44px;font-size:13px;border-radius:11px}
.pd-tile-text{display:flex;flex-direction:column;min-width:0;flex:1 1 auto}
.pd-tile-name{font-size:13.5px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pd-tile-meta{font-size:10.5px;color:#9a9388;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pd-plus{font-size:16px;line-height:1;color:#b3aa9c;flex:0 0 auto;padding-left:2px}
.pd-tile:hover .pd-plus,.pd-tile[aria-pressed="true"] .pd-plus{color:#292724}
.pd-empty{color:#8a8279;font-size:13px;padding:24px 0}
.pd-detail{position:sticky;top:88px;max-height:calc(100dvh - 112px);overflow-y:auto;background:#fff;border:1px solid #e5dfd3;border-radius:16px;padding:18px;box-shadow:0 8px 28px rgba(41,39,36,.06)}
.pd-detail-head{display:flex;gap:10px;align-items:flex-start}
.pd-detail-title{min-width:0;flex:1}
.pd-detail-title h2{font-size:18px;margin:0;font-weight:600;line-height:1.35}
.pd-detail-title p{margin:2px 0 0;font-size:11.5px;color:#8a8279}
.pd-close{border:1px solid #e5dfd3;background:#fff;border-radius:8px;width:30px;height:30px;font-size:18px;line-height:1;cursor:pointer;color:#5b5751}
.pd-close:hover{background:#f5f2ec}
.pd-benefit{font-size:13.5px;margin:14px 0 10px;color:#3f3b35}
.pd-links{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:6px}
.pd-links a{font-size:12px;text-decoration:none;border:1px solid #ddd6c8;border-radius:999px;padding:5px 11px;background:#faf8f4;color:#3f3b35}
.pd-links a:hover{background:#f0ece3}
.pd-block{border-top:1px solid #efeae0;padding-top:12px;margin-top:12px}
.pd-block h3{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#8a8279;margin:0 0 6px;font-weight:600}
.pd-block p{margin:0 0 6px;font-size:13px}
.pd-doc-list{list-style:none;padding:0;margin:0 0 8px;display:flex;flex-direction:column;gap:3px}
.pd-doc-list a{font-size:12.5px;color:#0f6d5d;text-decoration:underline;text-underline-offset:2px}
.pd-channel-row{display:flex;flex-wrap:wrap;gap:5px}
.pd-channel{font-size:10px;letter-spacing:.04em;border:1px solid #ddd6c8;border-radius:6px;padding:1px 6px;color:#6f6a62;background:#faf8f4}
.pd-steps{margin:4px 0 0;padding-left:18px;font-size:12.5px;display:flex;flex-direction:column;gap:2px}
.pd-bullets{margin:0;padding-left:18px;font-size:12.5px;display:flex;flex-direction:column;gap:2px}
.pd-bullets--limits{color:#6f5a3c}
.pd-detail-foot{display:flex;justify-content:space-between;gap:8px;border-top:1px solid #efeae0;margin-top:14px;padding-top:10px;font-size:10.5px;color:#9a9388}
.pd-status{color:#8a5a1e}
.pd-disclaimer{margin-top:36px;border-top:1px solid #e9e3d8;padding-top:20px;font-size:12px;color:#8a8279}
.pd-disclaimer h2{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#6f6a62;margin:0 0 8px}
.pd-disclaimer ul{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:5px;max-width:860px}
@media(max-width:900px){
  .pd-body--detail{grid-template-columns:minmax(0,1fr)}
  .pd-detail{position:fixed;inset:auto 0 0 0;max-height:78dvh;border-radius:16px 16px 0 0;z-index:40;border-left:none;border-right:none;border-bottom:none}
  .pd-main{padding:28px 18px 64px}
  .pd-top{padding:14px 18px}
  .pd-intro h1{font-size:25px}
}
@media(prefers-reduced-motion:reduce){.pd-tile{transition:none}}
`;

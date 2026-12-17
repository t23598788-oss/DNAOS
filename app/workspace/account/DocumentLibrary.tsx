/** Document library client component (document list with viewer and preview). */

"use client";

import { useCallback, useEffect, useState } from "react";
import Viewer from "@/presentation/viewer/Viewer";
import DocumentPreview from "@/components/documents/DocumentPreview";
import type { DocData } from "@/engines/documents/types";

type LibraryDoc = {
  id: string;
  source: "standalone_document" | "invoice" | "payment_evidence";
  documentNo: string;
  status: string | null;
  date: string | null;
  amount: number | null;
  file: { thumbUrl: string | null; openUrl: string | null; mime: string | null; bytes: number };
  version: {
    documentId: string;
    versionId: string | null;
    versionNo: number | null;
    imageArtifactId: string | null;
    pdfArtifactId: string | null;
    sameVersion: boolean;
  };
};

type Folder = { key: string; label: string; count: number; bytes: number; documents: LibraryDoc[] };
type Unverified = { key: string; label: string; count: number; reason: string };
type Payload = { ok: boolean; totalDocuments: number; folders: Folder[]; unverified: Unverified[]; error?: string };

const thb = (n: number | null) =>
  n === null ? "—" : n.toLocaleString("th-TH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const day = (d: string | null) => (d ? d.slice(0, 10) : "—");

const size = (n: number) => (n <= 0 ? "—" : n >= 1048576 ? `${(n / 1048576).toFixed(2)} MB` : `${Math.round(n / 1024)} KB`);

const SOURCE_LABEL: Record<LibraryDoc["source"], string> = {
  standalone_document: "เอกสารในระบบ",
  invoice: "ใบแจ้งหนี้",
  payment_evidence: "หลักฐานการชำระเงิน",
};

export function DocumentLibrary() {
  const [data, setData] = useState<Payload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [openFolder, setOpenFolder] = useState<string | null>(null);
  const [viewing, setViewing] = useState<LibraryDoc | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch("/api/workspace/document-library", {
        credentials: "same-origin",
        cache: "no-store",
      });
      const body = (await res.json()) as Payload;
      if (!res.ok || !body.ok) {
        setError(`${res.status} ${body.error ?? "READ_FAILED"}`);
        return;
      }
      setData(body);
    } catch (e) {
      setError(e instanceof Error ? e.message : "NETWORK_ERROR");
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  if (error) {
    return (
      <div style={{ border: "1px solid #e0b4b4", background: "#fdf2f2", padding: 12, borderRadius: 8, fontSize: 13 }}>
        อ่านคลังเอกสารไม่สำเร็จ — {error}
      </div>
    );
  }

  if (!data) {
    return <p style={{ fontSize: 13, color: "#626262" }}>กำลังอ่านคลังเอกสารของบัญชีที่ล็อกอิน…</p>;
  }

  const folder = data.folders.find((f) => f.key === openFolder) ?? null;

  if (folder) {
    return (
      <div style={{ display: "grid", gap: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button type="button" onClick={() => setOpenFolder(null)} style={navBtn}>← โฟลเดอร์ทั้งหมด</button>
          <strong style={{ fontSize: 16 }}>{folder.label}</strong>
          <span style={{ fontSize: 12, color: "#626262" }}>{folder.count} เอกสาร</span>
        </div>

        <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))" }}>
          {folder.documents.map((doc) => (
            <article key={`${doc.source}-${doc.id}`} style={card}>
              <div style={thumbBox}>
                {doc.file.thumbUrl ? (
                  <button type="button" onClick={() => setViewing(doc)} style={thumbBtn} aria-label={`เปิด ${doc.documentNo}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={doc.file.thumbUrl} alt={doc.documentNo} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  </button>
                ) : (
                  <span style={{ fontSize: 12, color: "#8a8a8a" }}>ไม่มีภาพตัวอย่าง</span>
                )}
              </div>
              <div style={{ padding: "8px 10px 10px", display: "grid", gap: 2 }}>
                <strong style={{ fontSize: 13, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{doc.documentNo}</strong>
                <span style={{ fontSize: 12, color: "#626262" }}>
                  {day(doc.date)} · {thb(doc.amount)} THB
                </span>
                <span style={{ fontSize: 11, color: "#8a8a8a" }}>
                  {SOURCE_LABEL[doc.source]}
                  {doc.status ? ` · ${doc.status}` : ""}
                  {doc.file.bytes ? ` · ${size(doc.file.bytes)}` : ""}
                </span>
                <button type="button" onClick={() => setViewing(doc)} style={openBtn}>
                  เปิดใน Document Viewer
                </button>
              </div>
            </article>
          ))}
        </div>
        {folder.documents.length === 0 && (
          <p style={{ fontSize: 13, color: "#626262" }}>โฟลเดอร์นี้ยังไม่มีเอกสารของบัญชีนี้</p>
        )}

        {viewing && <DocumentViewerModal doc={viewing} onClose={() => setViewing(null)} />}
      </div>
    );
  }

  return (
    <div style={{ display: "grid", gap: 14 }}>
      <p style={{ margin: 0, fontSize: 13, color: "#626262" }}>
        {data.folders.length} ประเภทเอกสาร · {data.totalDocuments} เอกสาร (ประเภทเอกสารอ่านจากฐานข้อมูลของ DNA OS)
      </p>

      <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))" }}>
        {data.folders.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setOpenFolder(f.key)}
            style={{ ...card, textAlign: "left", cursor: "pointer", padding: 14, display: "grid", gap: 4 }}
          >
            <span style={{ fontSize: 15, fontWeight: 600, color: "#202020" }}>{f.label}</span>
            <span style={{ fontSize: 12, color: "#626262" }}>{f.count} เอกสาร{f.bytes ? ` · ${size(f.bytes)}` : ""}</span>
          </button>
        ))}
      </div>

      {data.folders.length === 0 && (
        <p style={{ fontSize: 13, color: "#626262" }}>บัญชีนี้ยังไม่มีเอกสารในระบบ</p>
      )}

      {data.unverified.some((u) => u.count > 0) && (
        <section style={{ border: "1px dashed #D4D4D4", borderRadius: 10, padding: 12 }}>
          <strong style={{ fontSize: 13 }}>UNVERIFIED — ยังพิสูจน์เจ้าของหรือประเภทไม่ได้</strong>
          <ul style={{ margin: "8px 0 0", paddingLeft: 18, fontSize: 12, color: "#626262" }}>
            {data.unverified.filter((u) => u.count > 0).map((u) => (
              <li key={u.key} style={{ marginBottom: 4 }}>{u.label} · {u.count} รายการ — {u.reason}</li>
            ))}
          </ul>
        </section>
      )}

      <button type="button" onClick={() => void load()} style={navBtn}>อ่านใหม่</button>
    </div>
  );
}

const card: React.CSSProperties = {
  border: "1px solid #D4D4D4",
  borderRadius: 10,
  overflow: "hidden",
  background: "#fff",
  padding: 0,
};

const thumbBox: React.CSSProperties = {
  aspectRatio: "4 / 3",
  background: "#f4f4f4",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  overflow: "hidden",
};

const navBtn: React.CSSProperties = {
  justifySelf: "start",
  fontSize: 12,
  padding: "6px 12px",
  border: "1px solid #D4D4D4",
  background: "#fff",
  borderRadius: 8,
  cursor: "pointer",
};

const thumbBtn: React.CSSProperties = {
  width: "100%",
  height: "100%",
  padding: 0,
  border: 0,
  background: "transparent",
  cursor: "zoom-in",
};

const openBtn: React.CSSProperties = {
  ...navBtn,
  marginTop: 4,
  padding: "4px 10px",
  justifySelf: "start",
};

const overlay: React.CSSProperties = {
  position: "fixed",
  inset: 0,
  zIndex: 60,
  background: "rgba(20,22,21,.55)",
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "center",
  padding: 24,
};

const panel: React.CSSProperties = {
  background: "#fff",
  borderRadius: 12,
  width: "min(1000px, 100%)",
  maxHeight: "calc(100vh - 48px)",
  display: "flex",
  flexDirection: "column",
  overflow: "hidden",
};

const panelHead: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "flex-start",
  gap: 12,
  flexWrap: "wrap",
  padding: "12px 14px",
  borderBottom: "1px solid #E4E4E4",
};

const warn: React.CSSProperties = {
  margin: 0,
  padding: "8px 14px",
  fontSize: 11,
  color: "#8a5a00",
  background: "#fff8e6",
};

/**
 * Document Viewer (workspace) — shows the ISSUED artifact itself: the stored PNG
 * preview and the stored PDF, both loaded through /api/workspace/account-file
 * which re-checks ownership on every request. Nothing is re-rendered here, so
 * the A4 layout and the money on screen are exactly what was issued.
 */
function DocumentViewerModal({ doc, onClose }: { doc: LibraryDoc; onClose: () => void }) {
  const v = doc.version;
  // เอกสารที่ DNA OS ออกเอง = มี version ที่บันทึกไว้ → แสดงผ่าน A4 Master เดิม
  const isIssued = doc.source !== "payment_evidence" && Boolean(v.versionId);
  const [issued, setIssued] = useState<DocData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const hasImage = Boolean(doc.file.thumbUrl);
  const hasFile = Boolean(doc.file.openUrl);
  const isPdf = String(doc.file.mime ?? "").includes("pdf");

  // อ่านฉบับที่ออกจริงตาม Document ID + Version ID ผ่านเส้นทางเดิม (READ ONLY)
  useEffect(() => {
    if (!isIssued) return;
    let alive = true;
    const query = `documentId=${encodeURIComponent(v.documentId)}&versionId=${encodeURIComponent(v.versionId ?? "")}`;
    fetch(`/api/workspace/document-library?${query}`, { credentials: "same-origin", cache: "no-store" })
      .then(async (res) => {
        const body = (await res.json()) as { ok?: boolean; error?: string; document?: { docData: DocData } };
        if (!res.ok || !body.ok || !body.document) throw new Error(body.error ?? `${res.status}`);
        return body.document.docData;
      })
      .then((data) => { if (alive) setIssued(data); })
      .catch((e: unknown) => { if (alive) setError(e instanceof Error ? e.message : "READ_FAILED"); });
    return () => { alive = false; };
  }, [isIssued, v.documentId, v.versionId]);

  return (
    <div style={overlay} role="dialog" aria-modal="true" aria-label={`เอกสาร ${doc.documentNo}`}>
      <div style={panel}>
        <header style={panelHead}>
          <div style={{ display: "grid", gap: 2 }}>
            <strong style={{ fontSize: 14 }}>{doc.documentNo}</strong>
            <span style={{ fontSize: 12, color: "#626262" }}>
              {SOURCE_LABEL[doc.source]} · {day(doc.date)} · {thb(doc.amount)} THB
            </span>
            <span style={{ fontSize: 11, color: "#8a8a8a" }}>
              Document ID {v.documentId} · Version {v.versionNo ?? "—"} · Version ID {v.versionId ?? "—"}
            </span>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            {hasFile && doc.file.openUrl && (
              <a href={doc.file.openUrl} download style={{ ...navBtn, textDecoration: "none" }}>
                ดาวน์โหลด PDF ต้นฉบับ
              </a>
            )}
            <button type="button" onClick={onClose} style={navBtn}>ปิด</button>
          </div>
        </header>

        {hasImage && hasFile && !v.sameVersion && (
          <p style={warn}>
            ภาพตัวอย่างและ PDF ไม่ได้อ้างอิง Version ID เดียวกัน — แสดงตามที่จัดเก็บไว้โดยไม่สร้างไฟล์ใหม่
          </p>
        )}

        <div style={{ padding: 12, overflow: "auto", background: "#E6E8E5" }}>
          {isIssued ? (
            error ? (
              <p style={warn}>อ่านฉบับที่ออกไม่สำเร็จ — {error}</p>
            ) : issued ? (
              <DocumentPreview stored={issued} />
            ) : (
              <p style={{ margin: 0, fontSize: 13, color: "#626262" }}>กำลังอ่านฉบับที่ออกจากฐานข้อมูล…</p>
            )
          ) : hasImage || hasFile ? (
            isPdf ? (
              <Viewer kind="pdf" pdfUrl={doc.file.openUrl ?? undefined} alt={doc.documentNo} documentHeight={760} />
            ) : (
              <Viewer kind="image" src={doc.file.thumbUrl ?? doc.file.openUrl ?? undefined} alt={doc.documentNo} className="mx-auto max-w-3xl" />
            )
          ) : (
            <p style={{ margin: 0, fontSize: 13, color: "#626262" }}>เอกสารนี้ยังไม่มีไฟล์ในคลังต้นฉบับ</p>
          )}
        </div>
      </div>
    </div>
  );
}

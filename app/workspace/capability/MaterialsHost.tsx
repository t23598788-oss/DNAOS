"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";


/**
 * MaterialsCapabilityHost — STEP 1 ของ Unified Workspace Runtime (owner directive 2026-10-15)
 *
 * สร้างใหม่เฉพาะโฮสต์บาง ๆ ตัวเดียว (บอร์ดชื่อ/ปุ่มกลับ/ปิด) — เนื้อหาจริงทั้งหมดเป็น
 *  "ของเดิม": GET /api/admin/pits (route เดิม, requireAuth ADMIN_TIER) — ไม่มี SQL ใหม่
 *  ไม่มี canonical writer ใหม่ ไม่แตะตารางใด
 *
 * ตาราง: เดิมไฟล์นี้อ้าง `@/app/biz/_lib/BizTable` ซึ่งไม่มีอยู่ในรีโปนี้ (ไม่เคย commit
 *  ทั้ง local และ history) ทำให้ tsc/build ล้ม 10+ รายการ — จึงเป็นตารางอ่านอย่างเดียว
 *  แบบ inline ในไฟล์นี้แทน (ไม่มี state ที่สอง ไม่มี mock): ค้นหา/กรอง/รีเฟรช ตามข้อมูล
 *  ที่ API เดิมตอบเท่านั้น
 *
 * ปิด/กลับ: ปุ่ม "← กลับสู่หน้าจอหลัก" เรียก /workspace (หน้าจอหลัก + กล่องข้อความล่าง
 * + ไอคอนควบคุมหลัก ตำแหน่งเดิม ไม่ถูกแตะจากไฟล์นี้)
 */


interface PitMaterial {
  material_type_id: string;
  name: string;
  price: number;
}
interface PitRow {
  id: string;
  name: string;
  address: string | null;
  province: string | null;
  lat: number | null;
  lng: number | null;
  materials: PitMaterial[];
  active: boolean;
  business_type: string;
  business_type_label: string;
  type_source: string;
  type_evidence: string;
}

/** คอลัมน์ของตารางอ่านอย่างเดียว — shape เดิมที่หน้านี้ใช้อยู่ (ไม่ใช่ registry ใหม่) */
interface Column<T> {
  key: string;
  label: string;
  /** ที่มาของค่าในฐานข้อมูล/API เดิม — แสดงใต้หัวคอลัมน์เพื่อความโปร่งใส */
  binds?: string;
  width?: string;
  render?: (row: T) => ReactNode;
}

const EMPTY_TEXT = "ยังไม่มีบ่อ/แพล้นท์ในฐานข้อมูลจริง (อ่านผ่าน API เดิม)";

export function MaterialsCapabilityHost({ backHref }: { backHref: string }) {
  const [typeFilter, setTypeFilter] = useState("");
  const [rows, setRows] = useState<PitRow[]>([]);
  const [typeLabels, setTypeLabels] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const load = useCallback(async () => {
    setBusy(true);
    setError(null);
    try {
      // API เดิมแบบเดียวกับ /biz (requireAuth ADMIN_TIER + cookie session เดิม)
      const res = await fetch("/api/admin/pits", { credentials: "same-origin" });
      if (res.status === 401) throw new Error("session หมดอายุ — กลับไปเข้าสู่ระบบที่ /login");
      if (res.status >= 500) throw new Error(`API /api/admin/pits ตอบกลับ ${res.status}`);
      const json = await res.json();
      if (res.status !== 200 && res.status !== 207) {
        throw new Error(typeof json?.error === "string" ? json.error : `API ตอบกลับ ${res.status}`);
      }
      setRows(Array.isArray(json.pits) ? json.pits : []);
      setTypeLabels(typeof json.typeLabels === "object" && json.typeLabels ? json.typeLabels : {});
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "โหลดข้อมูลไม่สำเร็จ (โปรดกดรีเฟรชเอง)");
      setRows([]);
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    let alive = true;
    void (async () => {
      await load();
      if (!alive) return;
    })();
    return () => {
      alive = false;
    };
  }, [load]);

  const closeView = useCallback(() => {
    // ปิด = ถอยกลับจุดเปิดล่าสุด; ถ้าไม่มี history ให้กลับหน้าจอหลักแบบชัดเจน
    if (typeof window !== "undefined" && window.history.length > 1) window.history.back();
    else window.location.href = backHref;
  }, [backHref]);

  const typeOptions = Array.from(new Set(rows.map((r) => r.business_type))).sort();

  const columns: Column<PitRow>[] = [
    { key: "name", label: "ชื่อบ่อ/แพล้นท์", binds: "pit_profiles.pit_name (API /api/admin/pits เดิม)", width: "16rem" },
    {
      key: "business_type",
      label: "ประเภท",
      binds: "facility_types / businessType.ts (ตรรกะเดิม ไม่แก้)",
      render: (r: PitRow) => (
        <div>
          <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 999, background: "#eef2f7" }}>
            {r.business_type_label}
          </span>
          <div style={{ fontSize: 10, color: "#8b8b8b", marginTop: 2 }}>{r.type_evidence}</div>
        </div>
      ),
    },
    {
      key: "materials",
      label: "วัสดุ + ราคา (รายไล่)",
      binds: "pit_materials ⋈ material_types (จุดเดิมที่ข้อเสนอราคาอ่านจริง)",
      width: "22rem",
      render: (r: PitRow) =>
        r.materials.length === 0 ? (
          <span style={{ color: "#a0a0a0" }}>ยังไม่มีวัสดุผูกราคา</span>
        ) : (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
            {r.materials.map((m: PitMaterial) => (
              <span key={m.material_type_id} style={{ fontSize: 11, border: "1px solid #e3e3e3", borderRadius: 6, padding: "1px 6px" }}>
                {m.name} · {m.price.toLocaleString()}/คิว
              </span>
            ))}
          </div>
        ),
    },
    { key: "address", label: "ที่อยู่", binds: "pit_profiles.address", width: "18rem" },
    {
      key: "gps",
      label: "พิกัด GPS",
      binds: "pit_profiles.latitude/longitude (จุดเดิมที่ engines/distance อ่านจริง)",
      width: "14rem",
      render: (r: PitRow) =>
        r.lat && r.lng ? (
          <span style={{ fontFamily: "var(--font-mono, monospace)", fontSize: 11 }}>
            {r.lat.toFixed(5)}, {r.lng.toFixed(5)}
          </span>
        ) : (
          <span style={{ color: "#a0a0a0" }}>ยังไม่มีพิกัด</span>
        ),
    },
    {
      key: "active",
      label: "สถานะ",
      binds: "pit_profiles.deleted_at",
      render: (r: PitRow) =>
        r.active ? (
          <span style={{ fontSize: 11, color: "#1e7a2e" }}>ใช้งาน</span>
        ) : (
          <span style={{ fontSize: 11, color: "#9b2c2c" }}>ปิดแล้ว (deleted_at)</span>
        ),
    },
  ];

  const needle = search.trim().toLowerCase();
  const visible = rows.filter((r) => {
    if (typeFilter && r.business_type !== typeFilter) return false;
    if (!needle) return true;
    const haystack = `${r.name} ${r.address ?? ""} ${r.business_type_label} ${r.materials.map((m) => m.name).join(" ")}`;
    return haystack.toLowerCase().includes(needle);
  });

  return (
    <div style={{ minHeight: "100dvh", background: "#fafafa", fontFamily: "var(--font-sans, system-ui, sans-serif)", color: "#1c1c1c", display: "flex", flexDirection: "column" }}>
      {/* เปิดความสามารถภายใน DNA OS — ไม่บังคับออกนอกเว็บแอป */}
      <header style={{ display: "flex", gap: 12, alignItems: "center", justifyContent: "space-between", padding: "12px 18px", borderBottom: "1px solid #e6e6e6", background: "#fff" }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 650 }}>DNA OS — ตารางข้อมูลวัสดุ (โฮสต์ใน Workspace เดียว · STEP 1)</div>
          <div style={{ fontSize: 11, color: "#767676" }}>
            ข้อมูลจริงผ่าน API เดิม <code>/api/admin/pits</code> · ไม่มี Engine/ตารางข้อมูลใหม่ · อ่านอย่างเดียว
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button
            onClick={closeView}
            style={{ fontSize: 13, padding: "6px 12px", borderRadius: 8, border: "1px solid #d9d9d9", background: "#fff", cursor: "pointer" }}
            title="ปิดมุมมองตาราง — กลับจุดเปิดล่าสุด (หน้าจอหลัก)"
          >
            ปิดมุมมอง
          </button>
          <Link
            href={backHref}
            style={{ fontSize: 13, padding: "6px 12px", borderRadius: 8, background: "#1c1c1c", color: "#fff", textDecoration: "none" }}
            title="กลับหน้าจอหลัก (กล่องข้อความล่าง+ไอคอนหลักตำแหน่งเดิม)"
          >
            ← กลับสู่หน้าจอหลัก
          </Link>
        </div>
      </header>

      <main style={{ flex: 1, padding: 18, display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ค้นหา: ชื่อบ่อ ที่อยู่ วัสดุ"
            aria-label="ค้นหาตารางวัสดุ"
            style={{ flex: "1 1 240px", padding: "7px 10px", borderRadius: 8, border: "1px solid #d9d9d9", fontSize: 13 }}
          />
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            aria-label="กรองตามประเภท"
            style={{ padding: "7px 10px", borderRadius: 8, border: "1px solid #d9d9d9", fontSize: 13, background: "#fff" }}
          >
            <option value="">ประเภท (ทั้งหมด)</option>
            {typeOptions.map((c) => (
              <option key={c} value={c}>{typeLabels[c] ?? c}</option>
            ))}
          </select>
          <button
            onClick={() => void load()}
            disabled={busy}
            style={{ padding: "7px 12px", borderRadius: 8, border: "1px solid #d9d9d9", background: "#fff", fontSize: 13, cursor: busy ? "default" : "pointer" }}
          >
            {busy ? "กำลังโหลด…" : "รีเฟรช"}
          </button>
        </div>

        {error && (
          <div role="alert" style={{ padding: "8px 12px", borderRadius: 8, background: "#fdecec", color: "#9b2c2c", fontSize: 13 }}>
            {error}
          </div>
        )}

        <div style={{ overflow: "auto", border: "1px solid #e6e6e6", borderRadius: 10, background: "#fff" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr>
                {columns.map((c) => (
                  <th
                    key={c.key}
                    style={{ textAlign: "left", padding: "9px 12px", borderBottom: "1px solid #ececec", width: c.width, verticalAlign: "bottom" }}
                  >
                    <div style={{ fontWeight: 650 }}>{c.label}</div>
                    {c.binds && <div style={{ fontWeight: 400, fontSize: 10, color: "#8b8b8b" }}>{c.binds}</div>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} style={{ padding: "18px 12px", color: "#767676" }}>
                    {busy ? "กำลังโหลดข้อมูลจริง…" : EMPTY_TEXT}
                  </td>
                </tr>
              ) : (
                visible.map((r) => (
                  <tr key={r.id} style={{ borderBottom: "1px solid #f1f1f1" }}>
                    {columns.map((c) => (
                      <td key={c.key} style={{ padding: "9px 12px", verticalAlign: "top" }}>
                        {c.render ? c.render(r) : String((r as unknown as Record<string, unknown>)[c.key] ?? "—")}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div style={{ fontSize: 11, color: "#767676" }}>
          แสดง {visible.length} / {rows.length} รายการ · เพิ่ม/แก้ไขยังใช้ API เดิมที่ /biz (โฮสต์นี้อ่านอย่างเดียว)
        </div>
      </main>

      <footer style={{ padding: "10px 18px", borderTop: "1px solid #e6e6e6", background: "#fff", fontSize: 11, color: "#767676" }}>
        กล่องข้อความด้านล่าง + ไอคอนควบคุมหลัก อยู่ที่หน้าจอหลัก <Link href={backHref} style={{ color: "#1c6fd0" }}>{backHref}</Link> ตำแหน่งเดิมทุกพิกเซล (ไฟล์นี้ไม่แตะ shell)
      </footer>
    </div>
  );
}

'use client'

import { Fragment, useState, useEffect, useCallback } from "react"

interface Permission {
  id: string
  line_user_id: string
  display_name: string | null
  is_active: boolean
}

interface Equipment {
  id: string
  asset_code: string
  name: string
  sim_number: string | null
  imei: string | null
  current_status: string
  total_engine_hours: number
  permissions: Permission[]
}

interface Contact {
  line_user_id: string
  line_name: string | null
  role: string | null
}

interface MaintenanceTicket {
  id: string
  trigger_hours: number
  status: "open" | "closed"
  opened_at: string
  closed_at: string | null
  overdue_locked: boolean
  equipment_assets: { asset_code: string; name: string; total_engine_hours: number; current_status: string } | null
}

// Equipment GPS/Relay Permission System (owner spec, 2026-07-24) — the real
// admin surface for "เสียบปลั๊ก Y-Socket ใส่ซิม กรอกเบอร์ซิมหน้าจอจบ": create
// an equipment unit once, assign which driver's LINE account may unlock it,
// toggle access on/off. A dedicated page (like /admin/pits), not folded
// into Contact Settings — a driver can have permission to more than one
// equipment unit, a real many-to-many relationship the generic per-contact
// settings blob doesn't model.
export default function EquipmentPage() {
  const [equipment, setEquipment] = useState<Equipment[]>([])
  const [contacts, setContacts] = useState<Contact[]>([])
  const [tickets, setTickets] = useState<MaintenanceTicket[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  const [newCode, setNewCode] = useState("")
  const [newName, setNewName] = useState("")
  const [newSim, setNewSim] = useState("")
  const [newImei, setNewImei] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [selectedEquipmentId, setSelectedEquipmentId] = useState("")
  const selected = equipment.find(e => e.id === selectedEquipmentId)
  const selectedTickets = tickets.filter(t =>
    selected && t.equipment_assets?.asset_code === selected.asset_code
  )

  const [assigningId, setAssigningId] = useState<string | null>(null)
  const [assignLineUserId, setAssignLineUserId] = useState("")
  const [assignSim, setAssignSim] = useState("")

  const load = useCallback(async () => {
    setLoading(true)
    const [eqRes, cRes, tRes] = await Promise.all([
      fetch("/api/admin/equipment"),
      fetch("/api/admin/line-profiles"),
      fetch("/api/admin/equipment/maintenance-tickets"),
    ])
    const eqData = await eqRes.json()
    const cData = await cRes.json()
    const tData = await tRes.json()
    setEquipment(eqData.equipment ?? [])
    setContacts((cData.contacts ?? []).map((c: any) => ({ line_user_id: c.line_user_id, line_name: c.line_name, role: c.role })))
    setTickets(tData.tickets ?? [])
    setLoading(false)
  }, [])

  const closeTicket = async (ticketId: string) => {
    setSaving(true)
    setMessage(null)
    try {
      const res = await fetch(`/api/admin/equipment/maintenance-tickets/${ticketId}/close`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({}) })
      const d = await res.json()
      if (!res.ok) { setMessage(d.error ?? "ปิดใบงานไม่สำเร็จ"); return }
      setMessage(d.unlock_warning ? `ปิดใบงานแล้ว — ${d.unlock_warning}` : "ปิดใบงานซ่อมบำรุงแล้ว (รีเซ็ตชั่วโมงเครื่อง)")
      await load()
    } finally {
      setSaving(false)
    }
  }

  useEffect(() => { load() }, [load])

  const createEquipment = async () => {
    if (!newCode.trim() || !newName.trim()) return
    setSaving(true)
    setMessage(null)
    try {
      const res = await fetch("/api/admin/equipment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          asset_code: newCode.trim(),
          name: newName.trim(),
          sim_number: newSim.trim(),
          imei: newImei.trim(),
          box_password: newPassword
        }),
      })
      const d = await res.json()
      if (!res.ok) { setMessage(d.error ?? "สร้างไม่สำเร็จ"); return }
      setNewCode(""); setNewName("")
      setNewSim(""); setNewImei(""); setNewPassword("")
      if (d.id) setSelectedEquipmentId(d.id)
      await load()
    } finally {
      setSaving(false)
    }
  }

  const startAssign = (equipmentId: string) => {
    setAssigningId(equipmentId)
    setAssignLineUserId("")
    setAssignSim("")
    setMessage(null)
  }

  const togglePermission = async (equipmentId: string, lineUserId: string, isActive: boolean, simNumber?: string) => {
    setSaving(true)
    setMessage(null)
    try {
      const res = await fetch("/api/admin/equipment/toggle-permission", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ equipmentId, lineUserId, isActive, simNumber }),
      })
      const d = await res.json()
      if (!res.ok) { setMessage(d.error ?? "บันทึกไม่สำเร็จ"); return }
      setMessage(d.rich_menu === "updated" ? "บันทึกสิทธิ์และอัปเดต Rich Menu แล้ว" : `บันทึกสิทธิ์แล้ว — ${d.rich_menu}`)
      setAssigningId(null)
      await load()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div data-equipment-settings className="max-w-6xl mx-auto p-5 md:p-8 space-y-5 text-stone-900">
      <div>
        <h1 className="text-xl font-semibold text-stone-800">GPS / IoT Control Center</h1>
        <p className="text-sm text-stone-700 mt-1">ระบบตรวจวัด ควบคุม และตั้งค่าการเชื่อมต่อเครื่องจักร</p>
      </div>

      <section className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          ["เครื่องจักรทั้งหมด", equipment.length],
          ["ใบงานค้าง", tickets.filter(t => t.status === "open").length],
          ["ระบุ IMEI แล้ว", equipment.filter(e => e.imei).length],
          ["ระบุ SIM แล้ว", equipment.filter(e => e.sim_number).length]
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-stone-300 bg-white/80 p-4">
            <div className="text-sm font-medium">{label}</div>
            <div className="text-3xl font-semibold mt-2">{loading ? "—" : value}</div>
          </div>
        ))}
      </section>

      <section className="rounded-2xl border border-stone-300 bg-white/80 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-semibold text-lg">อุปกรณ์ตรวจวัดและควบคุม</h2>
          <button onClick={() => void load()} disabled={loading}
            className="rounded-lg border px-4 py-2 text-sm">
            รีเฟรชข้อมูล
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-lg border p-3">
            <strong>GPSDD GDD070</strong>
            <p className="text-xs mt-1">GPS / IoT / Relay Controller</p>
          </div>
          <div className="rounded-lg border p-3">
            <strong>12–40 V DC</strong>
            <p className="text-xs mt-1">Y-Socket / Normally Closed Relay</p>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            ["ชั่วโมงเครื่องยนต์", selected ? `${selected.total_engine_hours} ชม.` : "—"],
            ["สถานะในทะเบียน", selected?.current_status ?? "—"],
            ["แรงดันไฟฟ้า VCC", "ยังไม่มีข้อมูลสด"],
            ["สถานะรีเลย์จริง", "ยังไม่ยืนยัน"]
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl border border-stone-200 p-4">
              <div className="text-sm font-medium">{label}</div>
              <div className="text-lg font-semibold mt-2">{value}</div>
            </div>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-3 text-sm break-all">
          <div>Equipment ID: {selected?.id ?? "—"}</div>
          <div>รหัสเครื่องจักร: {selected?.asset_code ?? "—"}</div>
          <div>IMEI: {selected?.imei ?? "—"}</div>
          <div>SIM: {selected?.sim_number ?? "—"}</div>
          <div>ใบงานค้าง: {selected ? selectedTickets.filter(t => t.status === "open").length : "—"}</div>
          <div>ผู้ได้รับสิทธิ์: {selected ? selected.permissions.filter(p => p.is_active).length : "—"}</div>
        </div>
      </section>

      <section className="rounded-2xl border border-stone-300 bg-white/80 p-5 space-y-4">
        <h2 className="font-semibold text-lg">ฮาร์ดแวร์และการเชื่อมต่อ</h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {["GPSDD GDD070", "SIM / IMEI", "DNA OS Telemetry"].map((item, i) => (
            <div key={item} className="rounded-xl border p-4 text-center">
              <div className="text-xs font-medium mb-2">0{i + 1}</div>
              <div className="font-semibold">{item}</div>
            </div>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-4 text-sm">
          <div className="space-y-2">
            <h3 className="font-semibold">หลักการตรวจวัดเดิม</h3>
            <p>แรงดัน VCC: เกณฑ์ 13.5 V ขึ้นไป</p>
            <p>ช่วงรับข้อมูล: 10–30 วินาที</p>
            <p>จำกัดเวลาสะสมต่อช่วง: 30 นาที</p>
            <p>รอบซ่อมบำรุง: 250 ชั่วโมง</p>
            <p>เกินรอบ: 50 ชั่วโมง</p>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold">สถานะการเชื่อมต่อ</h3>
            <p>SMS Gateway: ยังไม่ยืนยันการเชื่อมต่อ</p>
            <p>Hardware Protocol: รอยืนยันคู่มือผู้ผลิต</p>
            <p>Telemetry สด: ยังไม่มีข้อมูลจาก API อ่าน</p>
            <p>Cron: ยังไม่ยืนยันการทำงานจริง</p>
          </div>
        </div>

        <details className="rounded-xl border p-4">
          <summary className="cursor-pointer font-semibold">
            วิธีเชื่อมต่อและข้อมูล API
          </summary>
          <div className="mt-3 space-y-2 text-sm break-all">
            <p>ทะเบียน: GET /api/admin/equipment</p>
            <p>ลงทะเบียน: POST /api/admin/equipment</p>
            <p>รับ Telemetry: /api/internal/equipment/telemetry</p>
            <p>ใบงาน: /api/admin/equipment/maintenance-tickets</p>
            <p>ข้อมูลรับเข้า: imei, vccVoltage, recordedAt</p>
            <p>อ้างอิง: Equipment GPS / Engine-Hours / Maintenance-Lock Module</p>
            <p>คู่มือผู้ผลิต: ยังไม่มี URL ที่ยืนยันแล้ว</p>
          </div>
        </details>
      </section>

      {message && <div className="text-sm bg-stone-50 border border-stone-200 rounded-lg px-3 py-2">{message}</div>}

      <div className="bg-white rounded-xl border border-stone-200 p-4">
        <div className="text-xs font-bold text-stone-700 uppercase tracking-wide mb-2">ลงทะเบียนและเชื่อมต่อฮาร์ดแวร์</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <input value={newCode} onChange={(e) => setNewCode(e.target.value)} placeholder="รหัสทรัพยากร / ทะเบียน" className="text-sm border border-stone-300 rounded-lg px-3 py-2 flex-1" />
          <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="ชื่อเครื่องจักรที่ติดตั้ง" className="text-sm border border-stone-300 rounded-lg px-3 py-2 flex-1" />
          <input value={newSim} onChange={e => setNewSim(e.target.value)}
            placeholder="เบอร์ SIM ของอุปกรณ์" className="text-sm border rounded-lg px-3 py-2 min-w-0" />
          <input value={newImei} onChange={e => setNewImei(e.target.value)}
            placeholder="IMEI ของกล่อง GPS" className="text-sm border rounded-lg px-3 py-2 min-w-0" />
          <input type="password" value={newPassword}
            onChange={e => setNewPassword(e.target.value)}
            placeholder="รหัสกล่อง GPS" autoComplete="new-password"
            className="text-sm border rounded-lg px-3 py-2 min-w-0" />
          <button onClick={createEquipment} disabled={saving || !newCode.trim() || !newName.trim()} className="text-sm font-medium px-4 py-2 rounded-lg bg-stone-800 text-white disabled:opacity-40">บันทึกการเชื่อมต่อ</button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
        {loading && <div className="text-center text-stone-600 py-8">โหลด...</div>}
        {!loading && equipment.length === 0 && <div className="text-center text-stone-600 py-8">ยังไม่มีเครื่องจักร</div>}
        <div className="divide-y divide-stone-100">
          {equipment.map((e) => (
            <Fragment key={e.id}>
              <div className="px-4 py-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-stone-900">
      <button type="button"
        onClick={() => setSelectedEquipmentId(e.id)}
        className="text-left underline underline-offset-4">
        {e.name}
      </button> <span className="text-xs text-stone-600">({e.asset_code})</span></div>
                    <div className="text-xs text-stone-700 mt-0.5">
                      ซิม: {e.sim_number ?? "ยังไม่กรอก"} · สถานะ:{" "}
                      <span className={"font-medium " + (e.current_status === "LOCKED" ? "text-rose-600" : "text-emerald-600")}>{e.current_status}</span>
                      {" "}· ชั่วโมงเครื่องสะสม: {e.total_engine_hours.toLocaleString("th-TH")}
                    </div>
                  </div>
                  <button onClick={() => startAssign(e.id)} className="text-[11px] font-medium px-2.5 py-1 rounded-lg border border-amber-200 text-amber-700 hover:bg-amber-50">
                    {assigningId === e.id ? "ปิด" : "จัดการสิทธิ์"}
                  </button>
                </div>

                {e.permissions.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {e.permissions.map((p) => (
                      <span key={p.id} className={"text-[11px] px-2 py-0.5 rounded-full border " + (p.is_active ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-stone-100 text-stone-700 border-stone-200")}>
                        {p.display_name ?? p.line_user_id.slice(0, 8)} — {p.is_active ? "มีสิทธิ์" : "ตัดสิทธิ์"}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {assigningId === e.id && (
                <div className="px-4 py-4 bg-amber-50/40">
                  <div className="text-[11px] font-bold text-stone-700 uppercase tracking-wide mb-2">ให้/ตัดสิทธิ์คนขับ</div>
                  <div className="flex gap-2 flex-wrap">
                    <select value={assignLineUserId} onChange={(ev) => setAssignLineUserId(ev.target.value)} className="text-xs border border-stone-300 rounded-lg px-2 py-1.5 bg-white flex-1 min-w-[160px]">
                      <option value="">เลือกผู้ติดต่อ...</option>
                      {contacts.map((c) => (
                        <option key={c.line_user_id} value={c.line_user_id}>{c.line_name ?? c.line_user_id.slice(0, 8)}{c.role === "driver" ? " (คนขับ)" : ""}</option>
                      ))}
                    </select>
                    <input value={assignSim} onChange={(ev) => setAssignSim(ev.target.value)} placeholder="เบอร์ซิม IoT (ถ้าจะแก้)" className="text-xs border border-stone-300 rounded-lg px-2 py-1.5 w-40" />
                    <button
                      onClick={() => togglePermission(e.id, assignLineUserId, true, assignSim || undefined)}
                      disabled={saving || !assignLineUserId}
                      className="text-xs font-medium px-3 py-1.5 rounded-lg bg-emerald-600 text-white disabled:opacity-40"
                    >
                      ✓ ให้สิทธิ์
                    </button>
                    <button
                      onClick={() => togglePermission(e.id, assignLineUserId, false)}
                      disabled={saving || !assignLineUserId}
                      className="text-xs font-medium px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 disabled:opacity-40"
                    >
                      ตัดสิทธิ์
                    </button>
                  </div>
                </div>
              )}
            </Fragment>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-stone-100">
          <div className="text-xs font-bold text-stone-700 uppercase tracking-wide">ใบงานซ่อมบำรุง (ทุก 250 ชม.)</div>
        </div>
        {tickets.length === 0 && <div className="text-center text-stone-600 py-8 text-sm">ยังไม่มีใบงานซ่อมบำรุง</div>}
        <div className="divide-y divide-stone-100">
          {tickets.map((t) => (
            <div key={t.id} className="px-4 py-3 flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-stone-800">
                  {t.equipment_assets?.name ?? "?"} <span className="text-xs text-stone-600">({t.equipment_assets?.asset_code})</span> — ครบ {t.trigger_hours.toLocaleString("th-TH")} ชม.
                </div>
                <div className="text-xs text-stone-700 mt-0.5">
                  เปิด {new Date(t.opened_at).toLocaleString("th-TH")} ·{" "}
                  <span className={t.status === "open" ? "text-amber-600 font-medium" : "text-stone-600"}>{t.status === "open" ? "ยังเปิดอยู่" : "ปิดแล้ว"}</span>
                  {t.overdue_locked && <span className="text-rose-600 font-medium"> · ล็อกอัตโนมัติแล้ว (เกิน 50 ชม.)</span>}
                </div>
              </div>
              {t.status === "open" && (
                <button onClick={() => closeTicket(t.id)} disabled={saving} className="text-[11px] font-medium px-2.5 py-1 rounded-lg border border-emerald-200 text-emerald-700 hover:bg-emerald-50 disabled:opacity-40">
                  ปิดใบงาน (ซ่อมเสร็จแล้ว)
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

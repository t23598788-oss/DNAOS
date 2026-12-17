"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Bell, BellOff, Building2, CheckCircle2, ExternalLink,
  Link2, RefreshCw, Search, Trash2,
} from "lucide-react";

type Freshness = {
  status: "FRESH" | "STALE" | "EXPIRED" | "NOT_CHECKED";
  label_th: string;
  age_hours: number | null;
  checked_at: string | null;
};

type Entity = {
  id: string;
  registration_number: string;
  name_th: string | null;
  name_en: string | null;
  entity_type: string | null;
  registration_status_code: string | null;
  registration_status_text: string | null;
  registered_address: string | null;
  province_code: string | null;
  province_name: string | null;
  objective_code: string | null;
  objective_th: string | null;
  registered_capital: number | string | null;
  registration_date: string | null;
  verification_status: "UNVERIFIED" | "VERIFIED" | "CONFLICT";
  source_code: string;
  source_reference: string;
  latest_fetched_at: string;
  freshness?: Freshness;
};

type Observation = {
  id: string;
  source_code: string;
  source_reference: string;
  resource_url: string | null;
  http_status: number | null;
  fetched_at: string;
  verification_status: string;
  conflict_reasons: string[] | null;
  evidence_type: string;
  normalized_snapshot: Record<string, unknown>;
};

type Change = {
  id: string;
  field_name: string;
  old_value: unknown;
  new_value: unknown;
  severity: "LOW" | "MEDIUM" | "HIGH";
  change_type: string;
  detected_at: string;
  acknowledged_at: string | null;
};

type Detail = {
  entity: Entity;
  observations: Observation[];
  changes: Change[];
  financial_facts: Array<Record<string, unknown>>;
};

type Watch = {
  id: string;
  name: string;
  registration_number: string | null;
  alert_on_change: boolean;
  enabled: boolean;
  created_at: string;
};

type Alert = {
  id: string;
  entity_id: string;
  field_name: string;
  old_value: unknown;
  new_value: unknown;
  severity: "LOW" | "MEDIUM" | "HIGH";
  detected_at: string;
  entity: { id: string; registration_number: string; name_th: string | null; evidence_type?: string } | null;
  watches: string[];
};

type Link = {
  id: string;
  company_id: string;
  created_at: string;
  entity: Entity | null;
};

type Company = { id: string; name: string };

const CSS = `
.bi-screen{--bi-paper:#ffffff;--bi-data:#f7f7f5;--bi-head:#ececea;--bi-ink:#202020;--bi-muted:#626262;--bi-line:#d4d4d4;--bi-warn:#8a4b12;--bi-warn-bg:#fff7ed;--bi-danger:#a32020;--bi-danger-bg:#fef2f2;
  display:flex;flex-direction:column;gap:10px;width:100%;min-height:0;color:var(--bi-ink);font-family:var(--dna-font-base,'Sarabun',Tahoma,system-ui,sans-serif)}
.bi-screen *{box-sizing:border-box}
.bi-note{font-size:12px;line-height:1.55;color:var(--bi-muted);margin:0}
.bi-layout{display:grid;grid-template-columns:minmax(300px,380px) minmax(0,1fr);gap:10px;align-items:start}
@media(max-width:900px){.bi-layout{grid-template-columns:1fr}}
.bi-panel{border:1px solid var(--bi-line);border-radius:12px;background:var(--bi-data);overflow:hidden}
.bi-panel__head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px;border-bottom:1px solid var(--bi-line);background:var(--bi-paper)}
.bi-panel__head h2{margin:0;font-size:14px;font-weight:700}
.bi-panel__head span{font-size:11px;color:var(--bi-muted)}
.bi-body{padding:10px 12px;display:flex;flex-direction:column;gap:8px}
.bi-search{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.bi-search .bi-wide{grid-column:1/-1}
.bi-screen input,.bi-screen select{font:inherit;font-size:12.5px;color:var(--bi-ink);background:var(--bi-paper);border:1px solid var(--bi-line);border-radius:8px;padding:7px 9px;min-width:0;width:100%}
.bi-screen input:focus,.bi-screen select:focus{outline:2px solid #202020;outline-offset:0}
.bi-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;font:inherit;font-size:12.5px;font-weight:600;color:var(--bi-ink);background:var(--bi-paper);border:1px solid var(--bi-line);border-radius:8px;padding:7px 10px;cursor:pointer;min-height:36px}
.bi-btn svg{width:14px;height:14px;flex:0 0 14px}
.bi-btn:hover:not(:disabled){background:var(--bi-head)}
.bi-btn:disabled{opacity:.5;cursor:not-allowed}
.bi-btn--primary{background:#202020;border-color:#202020;color:#fff}
.bi-btn--primary:hover:not(:disabled){background:#333}
.bi-btn--danger{color:var(--bi-danger);border-color:#e3b8b8}
.bi-actions{display:flex;flex-wrap:wrap;gap:6px}
.bi-list{display:flex;flex-direction:column;gap:6px;max-height:460px;overflow:auto}
.bi-item{display:flex;flex-direction:column;gap:4px;text-align:left;width:100%;padding:9px 10px;border:1px solid var(--bi-line);border-radius:10px;background:var(--bi-paper);cursor:pointer;font:inherit;color:inherit}
.bi-item:hover,.bi-item[aria-current="true"]{border-color:#9a9a9a;background:#fff}
.bi-item[aria-current="true"]{box-shadow:inset 3px 0 0 #202020}
.bi-item strong{font-size:13px;font-weight:700;line-height:1.35}
.bi-item small{font-size:11px;color:var(--bi-muted);line-height:1.4}
.bi-meta{display:flex;flex-wrap:wrap;gap:5px;align-items:center}
.bi-tag{display:inline-flex;align-items:center;gap:4px;font-size:10.5px;font-weight:600;border:1px solid var(--bi-line);border-radius:999px;padding:2px 7px;background:var(--bi-data);color:var(--bi-muted);white-space:nowrap}
.bi-tag--ok{background:#f0fdf4;border-color:#bbf7d0;color:#166534}
.bi-tag--warn{background:var(--bi-warn-bg);border-color:#fed7aa;color:var(--bi-warn)}
.bi-tag--danger{background:var(--bi-danger-bg);border-color:#fecaca;color:var(--bi-danger)}
.bi-detail-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px}
.bi-field{border:1px solid var(--bi-line);border-radius:10px;background:var(--bi-paper);padding:8px 10px;min-width:0}
.bi-field dt{font-size:10.5px;font-weight:600;color:var(--bi-muted);margin:0 0 2px}
.bi-field dd{margin:0;font-size:13px;line-height:1.45;word-break:break-word}
.bi-field--full{grid-column:1/-1}
.bi-section-title{margin:4px 0 0;font-size:12px;font-weight:700;color:var(--bi-ink)}
.bi-evidence{display:flex;flex-direction:column;gap:6px}
.bi-evidence-row{border:1px solid var(--bi-line);border-radius:10px;background:var(--bi-paper);padding:8px 10px;display:flex;flex-direction:column;gap:4px}
.bi-evidence-row header{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center}
.bi-evidence-row header strong{font-size:12px}
.bi-evidence-row small{font-size:11px;color:var(--bi-muted);line-height:1.45}
.bi-link{display:inline-flex;align-items:center;gap:4px;color:#1d4ed8;font-size:11.5px;text-decoration:underline;text-underline-offset:2px;word-break:break-all}
.bi-link svg{width:12px;height:12px;flex:0 0 12px}
.bi-empty{padding:18px 12px;text-align:center;color:var(--bi-muted);font-size:12px;line-height:1.6}
.bi-empty strong{display:block;color:var(--bi-ink);font-size:13px;margin-bottom:3px}
.bi-alert{border:1px solid var(--bi-line);border-radius:10px;background:var(--bi-paper);padding:9px 10px;display:flex;flex-direction:column;gap:6px}
.bi-alert header{display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap}
.bi-alert strong{font-size:12.5px}
.bi-alert small{font-size:11px;color:var(--bi-muted);line-height:1.45}
.bi-status{margin:0;padding:7px 10px;border-radius:8px;font-size:12px;line-height:1.45;border:1px solid var(--bi-line);background:var(--bi-paper)}
.bi-status--error{border-color:#fecaca;background:var(--bi-danger-bg);color:var(--bi-danger)}
.bi-status--ok{border-color:#bbf7d0;background:#f0fdf4;color:#166534}
.bi-stack{display:flex;flex-direction:column;gap:6px}
.bi-inline{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.bi-inline select{flex:1 1 160px}
.bi-check{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--bi-muted)}
.bi-check input{width:auto}
`;

const STATUS_LABEL: Record<string, string> = {
  ACTIVE: "ยังดำเนินกิจการ",
  DISSOLVED: "เลิกกิจการ / เสร็จการชำระบัญชี",
  LIQUIDATING: "อยู่ระหว่างการชำระบัญชี",
  MERGED: "ควบรวมกิจการ",
  UNKNOWN: "ไม่ระบุสถานะ",
};

const VERIFY_LABEL: Record<string, { label: string; className: string }> = {
  UNVERIFIED: { label: "อ้างอิงทะเบียนสาธารณะ — ยังไม่ยืนยันตัวตน", className: "bi-tag--warn" },
  VERIFIED: { label: "ยืนยันจากแหล่งทางการ", className: "bi-tag--ok" },
  CONFLICT: { label: "พบข้อมูลขัดแย้งระหว่างแหล่ง", className: "bi-tag--danger" },
};

const FIELD_LABEL: Record<string, string> = {
  name_th: "ชื่อนิติบุคคล (ไทย)",
  name_en: "ชื่อนิติบุคคล (อังกฤษ)",
  entity_type_text: "ประเภทนิติบุคคล",
  registration_status_code: "สถานะการจดทะเบียน",
  registration_status_text: "รายละเอียดสถานะ",
  registered_address: "ที่ตั้งสำนักงานใหญ่",
  province_code: "รหัสจังหวัด",
  province_name: "จังหวัด",
  district_code: "รหัสอำเภอ/เขต",
  district_name: "อำเภอ/เขต",
  subdistrict_code: "รหัสตำบล/แขวง",
  subdistrict_name: "ตำบล/แขวง",
  objective_code: "รหัสประเภทธุรกิจ",
  objective_th: "ประเภทธุรกิจ (ไทย)",
  objective_en: "ประเภทธุรกิจ (อังกฤษ)",
  registered_capital: "ทุนจดทะเบียน",
  paid_up_capital: "ทุนชำระแล้ว",
  registration_date: "วันที่จดทะเบียน",
  branch_name: "สาขา",
  security_symbol: "รหัสหลักทรัพย์",
};

const SOURCE_LABEL: Record<string, string> = {
  OPEN_DBD: "Open-DBD (กรมพัฒนาธุรกิจการค้า)",
  DBD_BDEX: "BDEX (กรมพัฒนาธุรกิจการค้า)",
  SEC_OPEN_DATA: "SEC Open Data",
  SET_SMART_MARKETPLACE: "SET SMART Marketplace",
};

function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("th-TH", { dateStyle: "medium", timeStyle: "short" });
}

function formatValue(field: string, value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (field === "registered_capital" || field === "paid_up_capital") {
    const number = Number(value);
    if (Number.isFinite(number)) return `${number.toLocaleString("th-TH")} บาท`;
  }
  if (field === "registration_status_code") return STATUS_LABEL[String(value)] ?? String(value);
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function entityTitle(entity: Entity): string {
  return entity.name_th || entity.name_en || entity.registration_number;
}

async function readJson(response: Response): Promise<Record<string, unknown>> {
  const body = await response.json().catch(() => ({}));
  return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
}

function errorText(status: number, body: Record<string, unknown>): string {
  const code = typeof body.error === "string" ? body.error : "";
  if (status === 401) return "กรุณาเข้าสู่ระบบก่อนใช้งานข้อมูลนิติบุคคล";
  if (status === 403) return "บัญชีนี้ไม่มีสิทธิ์เข้าถึงรายการที่ร้องขอ";
  if (status === 404 || code === "BUSINESS_NOT_FOUND") return "ไม่พบเลขทะเบียนนิติบุคคลนี้ในทะเบียนสาธารณะ";
  if (status === 429 || code === "RATE_LIMITED") return "ตรวจสอบบ่อยเกินไป กรุณารอประมาณ 1 นาทีแล้วลองใหม่";
  if (status === 503 && code === "SOURCE_NOT_CONFIGURED") return "แหล่งข้อมูลนี้ยังไม่พร้อมใช้งานในระบบ (ต้องมีสิทธิ์หรือรหัสเชื่อมต่อก่อน)";
  if (code === "INVALID_REGISTRATION_NUMBER") return "เลขทะเบียนนิติบุคคลต้องเป็นตัวเลข 13 หลัก";
  if (code === "SOURCE_NETWORK_ERROR" || code.startsWith("SOURCE_NETWORK_ERROR")) return "เชื่อมต่อแหล่งข้อมูลต้นทางไม่ได้ กรุณาลองใหม่ภายหลัง";
  return "ดำเนินการไม่สำเร็จ กรุณาลองใหม่อีกครั้ง";
}

export function BusinessIntelligenceScreen() {
  const [query, setQuery] = useState("");
  const [province, setProvince] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [status, setStatus] = useState("");
  const [entities, setEntities] = useState<Entity[]>([]);
  const [listState, setListState] = useState<"loading" | "ready" | "error">("loading");
  const [listError, setListError] = useState("");

  const [selected, setSelected] = useState<string | null>(null);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [detailState, setDetailState] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [detailError, setDetailError] = useState("");

  const [companies, setCompanies] = useState<Company[]>([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState("");
  const [links, setLinks] = useState<Link[]>([]);
  const [watches, setWatches] = useState<Watch[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [actionBusy, setActionBusy] = useState("");
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  const selectedEntity = detail?.entity ?? entities.find((item) => item.registration_number === selected) ?? null;
  const watchesForSelected = useMemo(
    () => watches.filter((watch) => watch.registration_number === selected),
    [watches, selected],
  );
  const linkForSelected = useMemo(
    () => links.find((link) => link.company_id === selectedCompanyId && link.entity?.registration_number === selected) ?? null,
    [links, selected, selectedCompanyId],
  );

  const loadEntities = useCallback(async (params?: { q?: string; province?: string; businessType?: string; status?: string }) => {
    setListState("loading");
    setListError("");
    const search = new URLSearchParams();
    const q = (params?.q ?? "").trim();
    if (q) {
      if (/^[0-9\s-]+$/.test(q)) search.set("registration_number", q.replace(/[\s-]/g, ""));
      else search.set("name", q);
    }
    if ((params?.province ?? "").trim()) search.set("province_code", (params?.province ?? "").trim().toUpperCase());
    if ((params?.businessType ?? "").trim()) search.set("business_type", (params?.businessType ?? "").trim());
    if ((params?.status ?? "").trim()) search.set("status", (params?.status ?? "").trim());
    search.set("limit", "30");
    try {
      const response = await fetch(`/api/business-intelligence/entities?${search.toString()}`, { cache: "no-store" });
      const body = await readJson(response);
      if (!response.ok || body.ok !== true) {
        setListState("error");
        setListError(errorText(response.status, body));
        return;
      }
      setEntities(Array.isArray(body.entities) ? (body.entities as Entity[]) : []);
      setListState("ready");
    } catch {
      setListState("error");
      setListError("เชื่อมต่อระบบค้นหาข้อมูลนิติบุคคลไม่ได้");
    }
  }, []);

  const loadDetail = useCallback(async (registrationNumber: string) => {
    setDetailState("loading");
    setDetailError("");
    try {
      const response = await fetch(`/api/business-intelligence/entities/${encodeURIComponent(registrationNumber)}`, { cache: "no-store" });
      const body = await readJson(response);
      if (!response.ok || body.ok !== true) {
        setDetailState("error");
        setDetailError(errorText(response.status, body));
        return;
      }
      const nextDetail = body as unknown as Detail;
      setDetail(nextDetail);
      setDetailState("ready");
      setSelected(nextDetail.entity.registration_number);
    } catch {
      setDetailState("error");
      setDetailError("โหลดรายละเอียดข้อมูลนิติบุคคลไม่สำเร็จ");
    }
  }, []);

  const loadAccountData = useCallback(async () => {
    try {
      const [settingsRes, linksRes, watchesRes, alertsRes] = await Promise.all([
        fetch("/api/account/settings", { cache: "no-store" }),
        fetch("/api/business-intelligence/company-links", { cache: "no-store" }),
        fetch("/api/business-intelligence/watches", { cache: "no-store" }),
        fetch("/api/business-intelligence/alerts", { cache: "no-store" }),
      ]);
      const settings = await readJson(settingsRes);
      if (settingsRes.ok && settings.ok === true) {
        const list = Array.isArray(settings.companies) ? (settings.companies as Company[]) : [];
        setCompanies(list);
        setSelectedCompanyId((current) => current || list[0]?.id || "");
      }
      const linksBody = await readJson(linksRes);
      if (linksRes.ok && linksBody.ok === true) setLinks(Array.isArray(linksBody.links) ? (linksBody.links as Link[]) : []);
      const watchesBody = await readJson(watchesRes);
      if (watchesRes.ok && watchesBody.ok === true) setWatches(Array.isArray(watchesBody.watches) ? (watchesBody.watches as Watch[]) : []);
      const alertsBody = await readJson(alertsRes);
      if (alertsRes.ok && alertsBody.ok === true) setAlerts(Array.isArray(alertsBody.alerts) ? (alertsBody.alerts as Alert[]) : []);
    } catch {
      // Keep entity search usable even when account-scoped panels fail to refresh.
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadEntities();
      void loadAccountData();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadEntities, loadAccountData]);

  async function submitSearch(event: FormEvent) {
    event.preventDefault();
    setMessage(null);
    await loadEntities({ q: query, province, businessType, status });
  }

  async function refreshSelected() {
    if (!selected || !selectedEntity) return;
    setActionBusy("refresh");
    setMessage(null);
    try {
      const response = await fetch("/api/business-intelligence/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ registration_number: selected, source_code: "OPEN_DBD" }),
      });
      const body = await readJson(response);
      if (!response.ok || body.ok !== true) {
        setMessage({ kind: "error", text: errorText(response.status, body) });
        return;
      }
      const duplicate = body.duplicate === true;
      setMessage({ kind: "ok", text: duplicate ? "ตรวจสอบล่าสุดแล้ว ข้อมูลไม่มีการเปลี่ยนแปลง" : "ตรวจสอบแหล่งต้นทางและอัปเดตข้อมูลแล้ว" });
      await Promise.all([loadDetail(selected), loadEntities({ q: query, province, businessType, status }), loadAccountData()]);
    } catch {
      setMessage({ kind: "error", text: "เชื่อมต่อแหล่งข้อมูลต้นทางไม่ได้ กรุณาลองใหม่ภายหลัง" });
    } finally {
      setActionBusy("");
    }
  }

  async function toggleWatch() {
    if (!selected || !selectedEntity) return;
    setActionBusy("watch");
    setMessage(null);
    try {
      const existing = watches.find((watch) => watch.registration_number === selected);
      const response = existing
        ? await fetch(`/api/business-intelligence/watches/${existing.id}`, { method: "DELETE" })
        : await fetch("/api/business-intelligence/watches", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: `ติดตาม ${entityTitle(selectedEntity)}`,
              registration_number: selected,
              alert_on_change: true,
              enabled: true,
            }),
          });
      const body = await readJson(response);
      if (!response.ok || body.ok !== true) {
        setMessage({ kind: "error", text: errorText(response.status, body) });
        return;
      }
      setMessage({ kind: "ok", text: existing ? "ยกเลิกการติดตามแล้ว" : "ตั้งติดตามการเปลี่ยนแปลงแล้ว ระบบจะแจ้งเมื่อพบการเปลี่ยนแปลง" });
      await loadAccountData();
    } catch {
      setMessage({ kind: "error", text: "บันทึกการติดตามไม่สำเร็จ" });
    } finally {
      setActionBusy("");
    }
  }

  async function linkCompany() {
    if (!selected || !selectedEntity || !selectedCompanyId) return;
    if (selectedEntity.registration_status_code !== "ACTIVE") {
      setMessage({
        kind: "error",
        text: `ไม่สามารถเชื่อมเป็นกิจการพร้อมดำเนินธุรกรรมได้ — สถานะกิจการจาก DBD: ${selectedEntity.registration_status_text || selectedEntity.registration_status_code || "ไม่ทราบสถานะ"} (อนุญาตเฉพาะ “ยังดำเนินกิจการอยู่”)`,
      });
      return;
    }
    setActionBusy("link");
    setMessage(null);
    try {
      const response = await fetch("/api/business-intelligence/company-links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ company_id: selectedCompanyId, registration_number: selected }),
      });
      const body = await readJson(response);
      if (!response.ok || body.ok !== true) {
        if (body.error === "BUSINESS_NOT_ACTIVE_FOR_TRANSACTIONS") {
          setMessage({
            kind: "error",
            text: `ไม่สามารถเชื่อมเป็นกิจการพร้อมดำเนินธุรกรรมได้ — สถานะกิจการจาก DBD: ${String(body.registration_status_text || body.registration_status_code || "ไม่ทราบสถานะ")} (อนุญาตเฉพาะ “ยังดำเนินกิจการอยู่”)`,
          });
          return;
        }
        setMessage({ kind: "error", text: errorText(response.status, body) });
        return;
      }
      setMessage({ kind: "ok", text: "เชื่อมข้อมูลนิติบุคคลกับธุรกิจของบัญชีแล้ว โดยไม่เปลี่ยนข้อมูลธุรกิจเดิม" });
      await loadAccountData();
    } catch {
      setMessage({ kind: "error", text: "เชื่อมข้อมูลกับธุรกิจไม่สำเร็จ" });
    } finally {
      setActionBusy("");
    }
  }

  async function acknowledgeAlert(changeId: string) {
    setActionBusy(`ack-${changeId}`);
    setMessage(null);
    try {
      const response = await fetch("/api/business-intelligence/alerts", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ change_ids: [changeId] }),
      });
      const body = await readJson(response);
      if (!response.ok || body.ok !== true) {
        setMessage({ kind: "error", text: errorText(response.status, body) });
        return;
      }
      await loadAccountData();
    } catch {
      setMessage({ kind: "error", text: "บันทึกการรับทราบการแจ้งเตือนไม่สำเร็จ" });
    } finally {
      setActionBusy("");
    }
  }

  const verify = selectedEntity ? VERIFY_LABEL[selectedEntity.verification_status] ?? VERIFY_LABEL.UNVERIFIED : null;
  const freshness = selectedEntity?.freshness;

  return (
    <div className="bi-screen">
      <style>{CSS}</style>
      <p className="bi-note">
        ค้นหาและตรวจสอบข้อมูลนิติบุคคลจากทะเบียนสาธารณะ ใช้ประกอบการตัดสินใจทางธุรกิจ
        — ข้อมูลสาธารณะไม่ถือเป็นการยืนยันตัวตนหรืออำนาจลงนามของบริษัท
      </p>

      {message && (
        <p role="status" className={`bi-status ${message.kind === "ok" ? "bi-status--ok" : "bi-status--error"}`}>
          {message.text}
        </p>
      )}

      <section className="bi-panel" aria-label="การแจ้งเตือนการเปลี่ยนแปลง">
        <div className="bi-panel__head">
          <h2><Bell aria-hidden="true" style={{ width: 15, height: 15, verticalAlign: "-2px", marginRight: 5 }} />การแจ้งเตือนการเปลี่ยนแปลง</h2>
          <span>{alerts.length.toLocaleString("th-TH")} รายการที่ยังไม่รับทราบ</span>
        </div>
        <div className="bi-body">
          {alerts.length === 0 ? (
            <div className="bi-empty">
              <strong>ยังไม่มีการแจ้งเตือน</strong>
              เมื่อตั้งติดตามบริษัท ระบบจะแสดงการเปลี่ยนแปลงที่ตรวจพบจากต้นทางพร้อมหลักฐานให้ตรวจย้อนหลัง
            </div>
          ) : (
            <div className="bi-stack">
              {alerts.map((alert) => (
                <article key={alert.id} className="bi-alert">
                  <header>
                    <strong>{alert.entity?.name_th || "ข้อมูลนิติบุคคล"}</strong>
                    <span className={`bi-tag ${alert.severity === "HIGH" ? "bi-tag--danger" : alert.severity === "MEDIUM" ? "bi-tag--warn" : ""}`}>
                      {alert.severity === "HIGH" ? "สำคัญสูง" : alert.severity === "MEDIUM" ? "ควรตรวจสอบ" : "ทั่วไป"}
                    </span>
                    {alert.entity?.evidence_type === "TEST_FIXTURE" ? <span className="bi-tag bi-tag--danger">ข้อมูลทดสอบภายในเครื่อง</span> : null}
                  </header>
                  <small>
                    {FIELD_LABEL[alert.field_name] ?? alert.field_name}: {formatValue(alert.field_name, alert.old_value)} → {formatValue(alert.field_name, alert.new_value)}
                  </small>
                  <small>
                    ตรวจพบเมื่อ {formatDate(alert.detected_at)}
                    {alert.watches.length > 0 ? ` · จากการติดตาม: ${alert.watches.join(", ")}` : ""}
                  </small>
                  <div className="bi-actions">
                    <button
                      type="button"
                      className="bi-btn"
                      onClick={() => {
                        if (alert.entity?.registration_number) void loadDetail(alert.entity.registration_number);
                      }}
                    >
                      <Search aria-hidden="true" /> เปิดตรวจหลักฐาน
                    </button>
                    <button
                      type="button"
                      className="bi-btn bi-btn--primary"
                      disabled={actionBusy === `ack-${alert.id}`}
                      onClick={() => void acknowledgeAlert(alert.id)}
                    >
                      <CheckCircle2 aria-hidden="true" /> รับทราบ
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <div className="bi-layout">
        <section className="bi-panel" aria-label="ค้นหาข้อมูลนิติบุคคล">
          <div className="bi-panel__head">
            <h2><Building2 aria-hidden="true" style={{ width: 15, height: 15, verticalAlign: "-2px", marginRight: 5 }} />ค้นหาข้อมูลนิติบุคคล</h2>
            <span>{entities.length.toLocaleString("th-TH")} รายการ</span>
          </div>
          <div className="bi-body">
            <form className="bi-search" onSubmit={(event) => void submitSearch(event)}>
              <input
                className="bi-wide"
                aria-label="ค้นหาชื่อหรือเลขทะเบียนนิติบุคคล"
                placeholder="ค้นหาชื่อบริษัท หรือเลขทะเบียน 13 หลัก"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              <input
                aria-label="รหัสจังหวัด เช่น TH-40"
                placeholder="รหัสจังหวัด เช่น TH-40"
                value={province}
                onChange={(event) => setProvince(event.target.value)}
              />
              <input
                aria-label="รหัสหรือชื่อประเภทธุรกิจ"
                placeholder="ประเภทธุรกิจ เช่น 58202"
                value={businessType}
                onChange={(event) => setBusinessType(event.target.value)}
              />
              <select aria-label="สถานะการจดทะเบียน" value={status} onChange={(event) => setStatus(event.target.value)}>
                <option value="">ทุกสถานะ</option>
                <option value="ACTIVE">ยังดำเนินกิจการ</option>
                <option value="DISSOLVED">เลิกกิจการ / เสร็จการชำระบัญชี</option>
                <option value="LIQUIDATING">อยู่ระหว่างการชำระบัญชี</option>
              </select>
              <button type="submit" className="bi-btn bi-btn--primary" disabled={listState === "loading"}>
                <Search aria-hidden="true" /> ค้นหา
              </button>
            </form>

            {listState === "loading" && <p role="status" className="bi-note">กำลังค้นหาข้อมูลนิติบุคคล…</p>}
            {listState === "error" && <p role="alert" className="bi-status bi-status--error">{listError}</p>}
            {listState === "ready" && entities.length === 0 && (
              <div className="bi-empty">
                <strong>ไม่พบข้อมูลนิติบุคคลที่ตรงกับเงื่อนไข</strong>
                ลองค้นหาด้วยเลขทะเบียน 13 หลัก หรือลดเงื่อนไขการค้นหา
              </div>
            )}
            {listState === "ready" && entities.length > 0 && (
              <div className="bi-list" role="list">
                {entities.map((entity) => {
                  const badge = VERIFY_LABEL[entity.verification_status] ?? VERIFY_LABEL.UNVERIFIED;
                  return (
                    <button
                      key={entity.id}
                      type="button"
                      role="listitem"
                      className="bi-item"
                      aria-current={selected === entity.registration_number ? "true" : undefined}
                      onClick={() => void loadDetail(entity.registration_number)}
                    >
                      <strong>{entityTitle(entity)}</strong>
                      <small>เลขทะเบียน {entity.registration_number}</small>
                      <div className="bi-meta">
                        <span className="bi-tag">{STATUS_LABEL[entity.registration_status_code ?? "UNKNOWN"] ?? "ไม่ระบุสถานะ"}</span>
                        <span className={`bi-tag ${badge.className}`}>{badge.label}</span>
                        {entity.freshness?.status === "STALE" || entity.freshness?.status === "EXPIRED" ? (
                          <span className="bi-tag bi-tag--warn">{entity.freshness.label_th}</span>
                        ) : null}
                      </div>
                      <small>
                        {entity.province_name || "ไม่ระบุจังหวัด"}
                        {entity.registered_capital !== null ? ` · ทุน ${Number(entity.registered_capital).toLocaleString("th-TH")} บาท` : ""}
                        {` · ตรวจล่าสุด ${formatDate(entity.latest_fetched_at)}`}
                      </small>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        <section className="bi-panel" aria-label="รายละเอียดข้อมูลนิติบุคคล">
          <div className="bi-panel__head">
            <h2>รายละเอียดและหลักฐาน</h2>
            <span>{selected ? `เลขทะเบียน ${selected}` : "เลือกบริษัทจากรายการ"}</span>
          </div>
          <div className="bi-body">
            {detailState === "loading" && <p role="status" className="bi-note">กำลังโหลดรายละเอียดและประวัติการเปลี่ยนแปลง…</p>}
            {detailState === "error" && <p role="alert" className="bi-status bi-status--error">{detailError}</p>}
            {detailState !== "loading" && !selectedEntity && (
              <div className="bi-empty">
                <strong>เลือกบริษัทเพื่อดูรายละเอียด</strong>
                ระบบจะแสดงข้อมูลทะเบียน แหล่งอ้างอิง วันที่ตรวจล่าสุด และประวัติการเปลี่ยนแปลง
              </div>
            )}

            {selectedEntity && verify && (
              <>
                <div className="bi-stack">
                  <div className="bi-inline">
                    <h2 style={{ margin: 0, fontSize: 17, lineHeight: 1.35 }}>{entityTitle(selectedEntity)}</h2>
                  </div>
                  <div className="bi-meta">
                    <span className="bi-tag">เลขทะเบียน {selectedEntity.registration_number}</span>
                    <span className={`bi-tag ${verify.className}`}>{verify.label}</span>
                    {freshness && (
                      <span className={`bi-tag ${freshness.status === "FRESH" ? "bi-tag--ok" : freshness.status === "EXPIRED" ? "bi-tag--danger" : "bi-tag--warn"}`}>
                        {freshness.label_th}
                      </span>
                    )}
                  </div>
                  <div className="bi-actions">
                    <button type="button" className="bi-btn bi-btn--primary" disabled={actionBusy === "refresh"} onClick={() => void refreshSelected()}>
                      <RefreshCw aria-hidden="true" /> {actionBusy === "refresh" ? "กำลังตรวจสอบ…" : "ตรวจสอบข้อมูลล่าสุด"}
                    </button>
                    <button type="button" className={`bi-btn ${watchesForSelected.length > 0 ? "bi-btn--danger" : ""}`} disabled={actionBusy === "watch"} onClick={() => void toggleWatch()}>
                      {watchesForSelected.length > 0 ? <BellOff aria-hidden="true" /> : <Bell aria-hidden="true" />}
                      {watchesForSelected.length > 0 ? "ยกเลิกการติดตาม" : "ติดตามการเปลี่ยนแปลง"}
                    </button>
                  </div>
                </div>

                <dl className="bi-detail-grid" aria-label="ข้อมูลทะเบียนนิติบุคคล">
                  <div className="bi-field"><dt>สถานะการจดทะเบียน</dt><dd>{STATUS_LABEL[selectedEntity.registration_status_code ?? "UNKNOWN"] ?? selectedEntity.registration_status_text ?? "ไม่ระบุ"}</dd></div>
                  <div className="bi-field"><dt>ประเภทนิติบุคคล</dt><dd>{selectedEntity.entity_type === "JURISTIC" ? "นิติบุคคล" : "บุคคลธรรมดา"}</dd></div>
                  <div className="bi-field"><dt>ทุนจดทะเบียน</dt><dd>{selectedEntity.registered_capital !== null ? `${Number(selectedEntity.registered_capital).toLocaleString("th-TH")} บาท` : "ไม่ระบุ"}</dd></div>
                  <div className="bi-field"><dt>วันที่จดทะเบียน</dt><dd>{selectedEntity.registration_date ?? "ไม่ระบุ"}</dd></div>
                  <div className="bi-field"><dt>จังหวัด</dt><dd>{selectedEntity.province_name || selectedEntity.province_code || "ไม่ระบุ"}</dd></div>
                  <div className="bi-field"><dt>ประเภทธุรกิจ</dt><dd>{selectedEntity.objective_th || selectedEntity.objective_code || "ไม่ระบุ"}</dd></div>
                  <div className="bi-field bi-field--full"><dt>ที่ตั้งสำนักงานใหญ่</dt><dd>{selectedEntity.registered_address || "ไม่ระบุ"}</dd></div>
                  <div className="bi-field"><dt>ตรวจสอบล่าสุด</dt><dd>{formatDate(selectedEntity.latest_fetched_at)}</dd></div>
                  <div className="bi-field"><dt>แหล่งข้อมูล</dt><dd>{SOURCE_LABEL[selectedEntity.source_code] ?? selectedEntity.source_code}</dd></div>
                  <div className="bi-field bi-field--full">
                    <dt>เอกสารอ้างอิงต้นทาง</dt>
                    <dd>
                      <a className="bi-link" href={selectedEntity.source_reference} target="_blank" rel="noopener noreferrer">
                        เปิดดูข้อมูลต้นทาง <ExternalLink aria-hidden="true" />
                      </a>
                    </dd>
                  </div>
                </dl>

                <div className="bi-section-title">เชื่อมกับธุรกิจของฉัน</div>
                {companies.length === 0 ? (
                  <p className="bi-note">ยังไม่พบบริษัทในบัญชีนี้ — เพิ่มข้อมูลธุรกิจของบัญชีก่อนจึงจะเชื่อมได้</p>
                ) : (
                  <div className="bi-inline">
                    <select aria-label="เลือกธุรกิจของฉัน" value={selectedCompanyId} onChange={(event) => setSelectedCompanyId(event.target.value)}>
                      {companies.map((company) => (
                        <option key={company.id} value={company.id}>{company.name}</option>
                      ))}
                    </select>
                    <button type="button" className="bi-btn" disabled={actionBusy === "link" || !selectedCompanyId || linkForSelected?.company_id === selectedCompanyId || selectedEntity.registration_status_code !== "ACTIVE"} onClick={() => void linkCompany()}>
                      {linkForSelected?.company_id === selectedCompanyId ? <Link2 aria-hidden="true" /> : <Building2 aria-hidden="true" />}
                      {linkForSelected?.company_id === selectedCompanyId ? "เชื่อมกับธุรกิจนี้แล้ว" : "เชื่อมกับธุรกิจนี้"}
                    </button>
                  </div>
                )}
                {linkForSelected && (
                  <p className="bi-note">
                    เชื่อมกับธุรกิจในบัญชีเมื่อ {formatDate(linkForSelected.created_at)} โดยไม่แก้ชื่อ ที่อยู่ หรือข้อมูลธุรกิจเดิม
                  </p>
                )}

                <div className="bi-section-title">ประวัติการตรวจสอบและหลักฐานต้นทาง</div>
                <div className="bi-evidence">
                  {(detail?.observations ?? []).length === 0 ? (
                    <p className="bi-note">ยังไม่มีประวัติการตรวจสอบ</p>
                  ) : (
                    (detail?.observations ?? []).map((observation) => (
                      <article key={observation.id} className="bi-evidence-row">
                        <header>
                          <strong>ตรวจสอบเมื่อ {formatDate(observation.fetched_at)}</strong>
                          <span className={`bi-tag ${observation.evidence_type === "TEST_FIXTURE" ? "bi-tag--danger" : ""}`}>
                            {observation.evidence_type === "TEST_FIXTURE" ? "ข้อมูลทดสอบภายในเครื่อง" : "ข้อมูลจากแหล่งต้นทางจริง"}
                          </span>
                        </header>
                        <small>
                          แหล่งข้อมูล: {SOURCE_LABEL[observation.source_code] ?? observation.source_code}
                          {observation.http_status ? ` · ผลการเรียกข้อมูลสำเร็จ (${observation.http_status})` : ""}
                        </small>
                        {observation.conflict_reasons && observation.conflict_reasons.length > 0 ? (
                          <small>ข้อสังเกต: พบความขัดแย้งของข้อมูลระหว่างแหล่งที่มา</small>
                        ) : null}
                        <a className="bi-link" href={observation.resource_url || observation.source_reference} target="_blank" rel="noopener noreferrer">
                          ดูหลักฐานต้นทาง <ExternalLink aria-hidden="true" />
                        </a>
                      </article>
                    ))
                  )}
                </div>

                <div className="bi-section-title">ประวัติรายการที่เปลี่ยนแปลง</div>
                <div className="bi-evidence">
                  {(detail?.changes ?? []).length === 0 ? (
                    <p className="bi-note">ยังไม่มีการเปลี่ยนแปลงที่ตรวจพบระหว่างการตรวจสอบ</p>
                  ) : (
                    (detail?.changes ?? []).map((change) => (
                      <article key={change.id} className="bi-evidence-row">
                        <header>
                          <strong>{FIELD_LABEL[change.field_name] ?? change.field_name}</strong>
                          <span className={`bi-tag ${change.severity === "HIGH" ? "bi-tag--danger" : change.severity === "MEDIUM" ? "bi-tag--warn" : ""}`}>
                            {change.severity === "HIGH" ? "สำคัญสูง" : change.severity === "MEDIUM" ? "ควรตรวจสอบ" : "ทั่วไป"}
                          </span>
                        </header>
                        <small>
                          {formatValue(change.field_name, change.old_value)} → {formatValue(change.field_name, change.new_value)}
                        </small>
                        <small>
                          ตรวจพบเมื่อ {formatDate(change.detected_at)}
                          {change.acknowledged_at ? ` · รับทราบแล้วเมื่อ ${formatDate(change.acknowledged_at)}` : ""}
                        </small>
                      </article>
                    ))
                  )}
                </div>
              </>
            )}

            {watches.length > 0 && (
              <>
                <div className="bi-section-title">รายการที่ฉันติดตาม</div>
                <div className="bi-stack">
                  {watches.map((watch) => (
                    <div key={watch.id} className="bi-inline">
                      <span className="bi-tag"><Bell aria-hidden="true" /> {watch.name}</span>
                      <button
                        type="button"
                        className="bi-btn bi-btn--danger"
                        disabled={actionBusy === `watch-${watch.id}`}
                        onClick={async () => {
                          setActionBusy(`watch-${watch.id}`);
                          setMessage(null);
                          try {
                            const response = await fetch(`/api/business-intelligence/watches/${watch.id}`, { method: "DELETE" });
                            const body = await readJson(response);
                            if (!response.ok || body.ok !== true) {
                              setMessage({ kind: "error", text: errorText(response.status, body) });
                            } else {
                              setMessage({ kind: "ok", text: "ยกเลิกการติดตามแล้ว" });
                              await loadAccountData();
                            }
                          } catch {
                            setMessage({ kind: "error", text: "ยกเลิกการติดตามไม่สำเร็จ" });
                          } finally {
                            setActionBusy("");
                          }
                        }}
                      >
                        <Trash2 aria-hidden="true" /> ยกเลิก
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

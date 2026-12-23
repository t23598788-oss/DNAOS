/**
 * Command Dispatcher — ผู้บังคับใช้กฎรัฐธรรมนูญ DNA OS
 *
 * ทุก command ต้องผ่านที่นี่:
 * 1. ตรวจว่า command อยู่ใน registry ไหม (ไม่มี = reject)
 * 2. ตรวจ input ตาม schema ที่ประกาศ
 * 3. ใส่ constraints อัตโนมัติ (document_type, status filter)
 * 4. ตรวจ requires_confirmation
 */

import {
  getOpenDebts, getAllDebts, getDebtTrackings, getDocuments,
  getLatestInvoice, getReceipts, getJobs, getPartners, getCustomerGps, getPartnerById,
  getMaterialTypes, getPendingDrafts,
  getPartnersWithDocumentSummary, getDocumentsByPartner, getBusinessEventsByPartner,
  getVisibleCompanyIds,
} from "@/services/supabase/queries";
import { buildPartnerTimeline, buildPartnerSummary } from "@/engines/partner/timeline";
import { getCurrentDebt, type CurrentDebt } from "@/engines/debt/tracking";
import { resolveMaterial } from "@/engines/material-resolver";
import { tryQuoteMaterialPrice } from "@/engines/quote-price";
import { supabaseAdmin } from "@/services/supabase/queries";
import { calcCapacity } from "@/engines/capacity";
import { calcCost } from "@/engines/cost";
import { selectVehicle } from "@/engines/vehicle-selector";
import { readCommissionRate } from "@/engines/commission";
import { loadCompanySettings } from "@/core/config/company-settings";
import registry from "@/registry/command-registry.json";
import { classify, type Classification } from "@/engines/governance/hardcode-decision-engine";
import { isTenantScopedRead, scopeCanReadTenantData, NO_DATA_SCOPE, type DataScope } from "@/core/authority/data-scope";
import { currentDataScope } from "@/core/authority/data-scope-context";
import { EngineExecutionError, CoreMissingResponseError, isEngineExecutionError } from "@/core/shared/types";
import type { EngineDiagnostic, DiagnosticFailureStage, DiagnosticErrorCode } from "@/core/shared/types";
import { getTrustedTime, getMonotonicNow, measureDuration } from "@/core/runtime/time";
import { emitExecutionEvent, ensureTraceId } from "@/core/runtime/trace";

// ── Types ──

export interface DispatchResult {
  ok: boolean;
  command: string;
  data: unknown;
  requires_confirmation: boolean;
  violations: string[];
  hardcode_warnings?: Classification[];
  diagnostic?: EngineDiagnostic;
}

interface CommandDef {
  owner: string;
  layer: string;
  input: Record<string, string>;
  output: string;
  description: string;
  requires_confirmation: boolean;
}

// ── Query Constraints ──
// command → ฟังก์ชันดึงข้อมูลที่ใส่ filter ถูกต้องตามกฎ

/** Every tenant read receives the request's verified scope; none may widen it. */
type QueryFn = (payload: Record<string, unknown>, scope: DataScope) => Promise<unknown>;

// ── Origin-evidence derivation (read-side only, existing tables/ids) ──
// ต้นทางเดิมที่พิสูจน์ได้จาก probe จริง: business_events.source_line_user_id
// ผูกผู้ส่ง LINE เข้ากับ partner_id ในแถวที่มีอยู่แล้ว และสำหรับผู้ใช้แต่ละราย
// partner ที่ปรากฏมีเพียงค่าเดียวเสมอในข้อมูลปัจจุบัน (8 ผู้ใช้ unique,
// 0 multi) จึงโยงแถวที่ partner_id ว่างผ่านผู้ส่งรายนั้นได้โดยไม่เดาเจ้าของ
// เงื่อนไขแน่น: สร้างแผนที่จากแถวจริง ณ เวลาอ่านทุกครั้ง ถ้าผู้ใช้รายใดมี
// partner มากกว่าหนึ่งค่าในฐาน แผนที่จะไม่รวมผู้ใช้รายนั้นเลย (fail-closed)
async function lineUserUniquePartnerMap(): Promise<Map<string, string>> {
  const { data, error } = await supabaseAdmin()
    .from("business_events")
    .select("source_line_user_id, partner_id")
    .not("partner_id", "is", null)
    .not("source_line_user_id", "is", null)
    .limit(1000);
  if (error) throw new Error(error.message);
  const byUser = new Map<string, Set<string>>();
  for (const r of data ?? []) {
    const u = String((r as any).source_line_user_id);
    const p = String((r as any).partner_id);
    if (!byUser.has(u)) byUser.set(u, new Set());
    byUser.get(u)!.add(p);
  }
  const out = new Map<string, string>();
  for (const [u, ps] of byUser) if (ps.size === 1) out.set(u, [...ps][0]);
  return out;
}

/** receipt id -> derived company id ผ่าน line_event_id -> line_user_id -> unique partner (เฉพาะแถวที่ customer_company_id ยังว่าง) */
async function derivedCompanyByReceiptId(receipts: { id: unknown; line_event_id?: unknown }[]): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  const lineEventIds = [...new Set(receipts.map((r) => r.line_event_id).filter(Boolean).map(String))];
  if (lineEventIds.length === 0) return out;
  const { data, error } = await supabaseAdmin()
    .from("line_events")
    .select("id, line_user_id")
    .in("id", lineEventIds);
  if (error) throw new Error(error.message);
  const userPartner = await lineUserUniquePartnerMap();
  const userByEvent = new Map((data ?? []).map((r: any) => [String(r.id), r.line_user_id ? String(r.line_user_id) : ""]));
  for (const r of receipts) {
    if (!r.line_event_id) continue;
    const uid = userByEvent.get(String(r.line_event_id));
    const partner = uid ? userPartner.get(uid) : undefined;
    if (partner) out.set(String(r.id), partner);
  }
  return out;
}

const QUERY_MAP: Record<string, QueryFn> = {
  "weather.forecast": async (params) => {
    const { fetchWeather } = await import("@/engines/weather");
    return fetchWeather(params);
  },
  "weather.historical": async (params) => {
    const { fetchHistoricalWeather } = await import("@/engines/weather");
    return fetchHistoricalWeather(params);
  },
  "weather.historical_forecast": async (params) => {
    const { fetchHistoricalForecast } = await import("@/engines/weather");
    return fetchHistoricalForecast(params);
  },
  "weather.marine": async (params) => {
    const { fetchMarine } = await import("@/engines/weather");
    return fetchMarine(params);
  },
  "weather.air_quality": async (params) => {
    const { fetchAirQuality } = await import("@/engines/weather");
    return fetchAirQuality(params);
  },
  "weather.flood": async (params) => {
    const { fetchFlood } = await import("@/engines/weather");
    return fetchFlood(params);
  },
  "weather.ensemble": async (params) => {
    const { fetchEnsemble } = await import("@/engines/weather");
    return fetchEnsemble(params);
  },
  "weather.climate": async (params) => {
    const { fetchClimate } = await import("@/engines/weather");
    return fetchClimate(params);
  },
  "weather.seasonal": async (params) => {
    const { fetchSeasonal } = await import("@/engines/weather");
    return fetchSeasonal(params);
  },
  "weather.elevation": async (params) => {
    const { fetchElevation } = await import("@/engines/weather");
    return fetchElevation(params);
  },
  "weather.geocoding": async (params) => {
    const { fetchGeocoding } = await import("@/engines/weather");
    return fetchGeocoding(params);
  },

  "fuel.price.live": async (params) => {
    const { fetchFuelPrices } = await import("@/engines/fuel-live");
    return fetchFuelPrices(params);
  },

  // Registry runtime reads — commands already declared in
  // registry/command-registry.json (owner "runtime/engine") whose real
  // handlers live in core/runtime/engine.ts. Wiring them here (instead of a
  // per-sentence producer in the chat route) lets every existing caller —
  // Workspace chat, executor, MCP tools — reach the same registry through
  // the one dispatcher. Read-only, no tenant data, no registry file change.
  "registry.load": async () => {
    const { loadRegistry } = await import("@/core/runtime/engine");
    return loadRegistry();
  },
  "registry.list_modules": async () => {
    const { listModules } = await import("@/registry/index");
    return listModules();
  },
  "registry.list_drivers": async () => {
    const { listDrivers } = await import("@/registry/index");
    return listDrivers();
  },
  "registry.list_events": async () => {
    const { listEvents } = await import("@/registry/index");
    return listEvents();
  },
  "registry.resolve": async (p) => {
    const { resolveModule } = await import("@/core/runtime/engine");
    return resolveModule(String(p.moduleId ?? ""));
  },
  "registry.get_module": async (p) => {
    const { getModule } = await import("@/registry/index");
    return getModule(String(p.moduleId ?? ""));
  },
  "registry.get_driver": async (p) => {
    const { getDriver } = await import("@/registry/index");
    return getDriver(String(p.name ?? ""));
  },
  "registry.get_service": async (p) => {
    const { getService } = await import("@/registry/index");
    return getService(String(p.name ?? ""));
  },
  "registry.get_schema": async (p) => {
    const { getSchema } = await import("@/registry/index");
    return getSchema(String(p.name ?? ""));
  },
  // Runtime event log — handlers เดิมใน core/runtime/engine.ts (getRecentEvents/
  // getEventsByTrace มีอยู่แล้วที่นั่น) ต่อผ่าน dispatcher ที่นี่ตามแบบ
  // registry.* ข้างบน ไม่สร้างตัวอ่านเหตุการณ์ใหม่ ไม่แตะ tenant DB
  "events.recent": async (p) => {
    const { getRecentEvents } = await import("@/core/runtime/engine");
    return getRecentEvents(Number(p.count ?? 20));
  },
  "events.by_trace": async (p) => {
    const { getEventsByTrace } = await import("@/core/runtime/engine");
    return getEventsByTrace(String(p.traceId ?? ""));
  },
  // Computer executor (read-only) — bound to existing workflow registry + executor engine.
  "computer.system.status": async () => {
    const { execute, getWorkflow } = await import("@/core/executor/engine");
    const wf = getWorkflow("system.status");
    if (!wf) throw new Error("workflow not found: system.status");
    // GET_WINDOW_LIST step does not require an app driver; pass a minimal no-op driver.
    const noopDriver = {
      appName: "system", bundleId: "system",
      launch: async () => ({ ok: true, step: "launch", app: "system", durationMs: 0 }),
      focus: async () => ({ ok: true, step: "focus", app: "system", durationMs: 0 }),
      close: async () => ({ ok: true, step: "close", app: "system", durationMs: 0 }),
      search: async () => ({ ok: true, step: "search", app: "system", durationMs: 0 }),
      click: async () => ({ ok: true, step: "click", app: "system", durationMs: 0 }),
      type: async () => ({ ok: true, step: "type", app: "system", durationMs: 0 }),
      read: async () => ({ ok: true, step: "read", app: "system", durationMs: 0 }),
      status: async () => "running" as const,
    };
    const result = await execute("system.status", { app: "system" }, noopDriver as any);
    if (!result.ok) throw new Error(result.error ?? "computer.system.status failed");
    return result;
  },
  // GetCurrentDebt(partnerId) — the one business capability for a single
  // customer's debt (owner, 2026-07-17, Architecture Correction). AI must
  // call this by name; it must never know getCurrentDebt()/
  // calcDebtTrackingSummary()/calcDebtFull() exist underneath.
  "debt.current":     async (p, scope) => {
    const partnerId = String(p.partner_id ?? "");
    if (!partnerId) throw new Error("ต้องระบุ partner_id");
    // Scope is proven BEFORE the debt reader runs — an out-of-scope partner
    // never reaches the financial snapshot at all.
    await getPartnerById(partnerId, scope);
    return getCurrentDebt(partnerId);
  },
  "debt.list":        async (_p, scope) => getOpenDebts(scope),
  "debt.all":         async (_p, scope) => getAllDebts(scope),
  "debt.trackings":   async (_p, scope) => getDebtTrackings(scope),
  "invoice.list":     async (_p, scope) => getDocuments("invoice", scope),
  "invoice.latest":   async (_p, scope) => getLatestInvoice(scope),
  "document.list":    async (_p, scope) => getDocuments(undefined, scope),
  "document.boq":     async (_p, scope) => getDocuments("boq", scope),
  "document.po":      async (_p, scope) => getDocuments("purchase_order", scope),
  "document.do":      async (_p, scope) => getDocuments("delivery_order", scope),
  "document.receipt":  async (_p, scope) => getReceipts(scope),
  "draft.list":       async () => getPendingDrafts(),
  "job.list":         async (_p, scope) => getJobs(undefined, scope),
  "job.active":       async (_p, scope) => getJobs("IN_PROGRESS", scope),
  "partner.list":     async (_p, scope) => getPartnersWithDocumentSummary(scope),
  // FindPartner(keyword) — was inlined in cognitive/executor's
  // resolveIdentity() as a raw getPartners() + client-side filter (owner,
  // 2026-07-17, Architecture Correction: no direct service calls from AI
  // code). "partner.find" was already declared in command-registry.json
  // with no handler — this fills that gap rather than creating a new name.
  "partner.find":     async (p, scope) => {
    const keyword = String(p.keyword ?? "").trim().toLowerCase();
    if (!keyword) return [];
    // DNA-000228: normalize ช่องว่างตอนเทียบ (production bug พิสูจน์แล้ว:
    // "ช. ธวัชชัยการช่าง" คืน 0 รายทั้งที่ "ช.ธวัชชัยการช่าง" มีอยู่จริง) — และ
    // WAVE 2: อ่านภายใต้ DataScope ของผู้เรียก (ไม่มีหลักฐานองค์กร = ไม่เห็นข้อมูล)
    const norm = (s: unknown) => String(s ?? "").toLowerCase().replace(/\s+/g, "");
    const kw = norm(keyword);
    const partners = await getPartners(scope);
    // Identity axes already stored on the company row: name, tax id, phone,
    // email, bank name/account and the LINE user id. Matching more columns is
    // the same reader, not a second one — a lookup by a real stored value must
    // not need a different command.
    const digits = (s: unknown) => String(s ?? "").replace(/\D/g, "");
    const kwDigits = digits(keyword);
    return partners.filter((x) => {
      const row = x as typeof x & {
        tax_id?: string; phone?: string; contact_name?: string; email?: string;
        bank_name?: string; bank_account_no?: string; line_user_id?: string;
      };
      const fields = [
        row.name, row.tax_id, row.phone, row.email, row.contact_name,
        row.bank_name, row.bank_account_no, row.line_user_id,
      ];
      if (fields.some((v) => norm(v).includes(kw))) return true;
      return kwDigits.length >= 4 && fields.some((v) => digits(v).includes(kwDigits));
    });
  },
  // GenerateMaterialQuote(raw_input, quantity, customer_id) — was inlined in
  // cognitive/executor's buildMaterialItems() calling getMaterialTypes(),
  // resolveMaterial(), getCustomerGps(), tryQuoteMaterialPrice() directly
  // (owner, 2026-07-17, Architecture Correction). DNA OS coordinates
  // Material Resolver + Customer GPS + Pricing Engine internally and
  // returns one business response; AI never sees those three engines.
  "material.quote":   async (p, scope) => {
    const rawInput = String(p.raw_input ?? "");
    const quantity = Number(p.quantity ?? 0);
    const customerId = String(p.customer_id ?? "");
    if (!rawInput || !quantity) throw new Error("ต้องระบุ raw_input และ quantity");

    const materialTypes = await getMaterialTypes();
    const match = resolveMaterial(rawInput, materialTypes);
    if (!match.matched) {
      return { matched: false, candidates: match.candidates.map((c) => c.name) };
    }

    if (!customerId) return { matched: true, material_name: match.matched.name, error: "no_customer_id" };
    const gps = await getCustomerGps(customerId, scope);
    if (!gps) return { matched: true, material_name: match.matched.name, error: "no_gps" };

    // docs/PRICING_DOMAIN.md §7: the input quantity is in cbm (คิว); the ton
    // math (price per ton, trips = ceil(qty_ton / load_capacity)) needs the
    // material's real density only. No valid density → the quote cannot be
    // priced in tons (fail closed, same rule as the Deno engine).
    const { data: densityRow } = await supabaseAdmin()
      .from("material_types")
      .select("density_ton_per_cbm")
      .eq("id", match.matched.id)
      .maybeSingle();
    const densityTonPerCbm = densityRow?.density_ton_per_cbm != null ? Number(densityRow.density_ton_per_cbm) : null;
    const densityOk = densityTonPerCbm != null && Number.isFinite(densityTonPerCbm) && densityTonPerCbm >= 0.3 && densityTonPerCbm <= 8;
    if (!densityOk) return { matched: true, material_name: match.matched.name, error: "no_density" };
    const quantityTon = quantity * (densityTonPerCbm as number);

    const quote = await tryQuoteMaterialPrice(match.matched.name, quantity, gps);
    if (!quote.ok || quote.unitPrice == null) {
      return { matched: true, material_name: match.matched.name, error: quote.text };
    }

    // Real transport cost (owner, 2026-07-24) — document generation (unlike
    // the chat quick-reply text, which deliberately says "ยังไม่รวมค่าขนส่ง")
    // needs a real total. Reuses the SAME matched pit/distance quote already
    // found above (never re-derives a possibly-different nearest pit), plus
    // the existing vehicle-capacity/fuel engines (engines/capacity.ts,
    // engines/cost.ts) — real GPS distance x real pump fuel price, no
    // driver-wage constant (owner correction 2026-07-25: the truck owner is
    // an independent contractor, not a cost DNA OS pays separately).
    //
    // Vehicle wiring (fix the unwired point, scope-limited): selectVehicle's
    // existing distance thresholds (≤30 / 31–100 / >100 km, engines/
    // vehicle-selector.ts) only choose the recommended TYPE; the actual
    // vehicle_type_id is then resolved from vehicle_types by matching name
    // (รถหกล้อ -> รถ 6 ล้อ etc.). That real row is passed into the existing
    // calcCapacity/calcCost unchanged — no new formula, no hardcoded spec.
    // If no matching row exists the vehicle is left unspecified and the
    // additive evidence fields below report it as null (never invented):
    // the pre-existing fallback behaviour is kept, not hidden.
    const VEHICLE_NAME_BY_RECOMMENDED = { "รถหกล้อ": "6ล้อ", "รถสิบล้อ": "10ล้อ", "รถพ่วง": "พ่วง" } as const;
    let vehicleTypeId: string | undefined;
    let vehicleName: string | undefined;
    let vehicleLoadCapacity: number | undefined;
    let vehicleFuelConsumptionRate: number | undefined;
    let recommendedVehicleType: string | undefined;
    if (quote.pitProfileId != null && quote.distanceKm != null) {
      const selection = selectVehicle({ distance_km: quote.distanceKm });
      recommendedVehicleType = selection.recommended_type;
      const needle = VEHICLE_NAME_BY_RECOMMENDED[selection.recommended_type];
      const { data: vehicles, error: vehicleErr } = await supabaseAdmin()
        .from("vehicle_types")
        .select("id, name, load_capacity, fuel_consumption_rate")
        .is("deleted_at", null)
        .not("load_capacity", "is", null)
        .not("fuel_consumption_rate", "is", null);
      if (vehicleErr) throw new Error(vehicleErr.message);
      const matchedVehicle = (vehicles ?? []).find((v: any) => String(v.name).replace(/\s+/g, "").includes(needle));
      if (matchedVehicle) {
        vehicleTypeId = String(matchedVehicle.id);
        vehicleName = String(matchedVehicle.name);
        vehicleLoadCapacity = Number(matchedVehicle.load_capacity);
        vehicleFuelConsumptionRate = Number(matchedVehicle.fuel_consumption_rate);
      }
    }

    let transportCost = 0;
    let trips: number | undefined;
    if (quote.pitProfileId != null && quote.distanceKm != null) {
      const capacity = await calcCapacity({ quantity: quantityTon, vehicle_type_id: vehicleTypeId });
      const cost = await calcCost({
        distance_km: quote.distanceKm,
        quantity: quantityTon,
        trips: capacity.trips_required,
        material_type_id: match.matched.id,
        pit_profile_id: quote.pitProfileId,
        vehicle_type_id: vehicleTypeId,
      });
      transportCost = cost.fuel_cost;
      trips = capacity.trips_required;
    }

    // Platform Commission (owner decision, Model B — docs/PRICING_DOMAIN.md
    // §3-§5). `quote.unitPrice` above is Price A, the partner's base price, and
    // stays exactly that: the commission is applied HERE, once, on both legs.
    // Never pre-multiply upstream — doing that is how the document path and the
    // LINE path drifted apart in the first place.
    //
    // readCommissionRate() reads app_configs."pricing-markup-percent" and fails
    // closed (throws) if it cannot — there is deliberately no hardcoded
    // fallback rate anywhere in this path.
    const rate = await readCommissionRate();
    const unitPriceCustomer = quote.unitPrice * (1 + rate);
    const materialTotal = quote.unitPrice * quantityTon * (1 + rate);
    const transportTotal = transportCost * (1 + rate);
    const materialCommission = quote.unitPrice * quantityTon * rate;
    const transportCommission = transportCost * rate;
    const commissionTotal = materialCommission + transportCommission;

    // Additive evidence fields (origin-row linked, no new numbers/rules):
    // density/conversion/pit coordinates are read from the matched origin
    // rows; the per-ton figures apply docs/PRICING_DOMAIN.md §7/§10 only
    // (pit_materials.price is THB/ton; cbm->ton via the real density).
    // The density was already required (fail-closed above), so quantity_ton
    // is always present here and the legacy material figures use the same
    // ton quantity.
    const { data: pitRow } = quote.pitProfileId != null
      ? await supabaseAdmin().from("pit_profiles").select("id, latitude, longitude").eq("id", quote.pitProfileId).maybeSingle()
      : { data: null };
    const unitPricePerTon = quote.unitPrice;
    const materialTotalPerTonCustomer = quantityTon * quote.unitPrice * (1 + rate);

    return {
      matched: true,
      material_name: quote.materialName ?? match.matched.name,
      quantity,
      unit: quote.quantityUnit ?? "คิว",
      // Explicit base/customer pair — never a bare `unit_price`. A caller that
      // puts Price A in front of a customer, or in a document, is the exact
      // revenue leak this replaced.
      unit_price_base: quote.unitPrice,
      unit_price_customer: unitPriceCustomer,
      commission_rate: rate,
      distance_km: quote.distanceKm,
      trips,
      transport_cost_base: transportCost,
      transport_total: transportTotal,
      material_total: materialTotal,
      total_price: materialTotal + transportTotal,
      // Additive evidence (origin rows only)
      pit_profile_id: quote.pitProfileId ?? null,
      material_type_id: match.matched.id,
      customer_id: customerId || null,
      pit_latitude: pitRow?.latitude != null ? Number(pitRow.latitude) : null,
      pit_longitude: pitRow?.longitude != null ? Number(pitRow.longitude) : null,
      density_ton_per_cbm: densityTonPerCbm,
      quantity_ton: quantityTon,
      unit_price_per_ton_base: unitPricePerTon,
      unit_price_per_ton_customer: unitPricePerTon * (1 + rate),
      material_total_per_ton_customer: materialTotalPerTonCustomer,
      material_commission: materialCommission,
      transport_commission: transportCommission,
      commission_total: commissionTotal,
      vehicle_type_id: vehicleTypeId ?? null,
      vehicle_name: vehicleName ?? null,
      vehicle_load_capacity: vehicleLoadCapacity ?? null,
      vehicle_fuel_consumption_rate: vehicleFuelConsumptionRate ?? null,
      recommended_vehicle_type: recommendedVehicleType ?? null,
    };
  },
  "partner.timeline": async (p, scope) => {
    const partnerId = String(p.partner_id ?? "");
    if (!partnerId) throw new Error("ต้องระบุ partner_id");
    // DATA-TO-PRESENTATION ALIGNMENT (2026-12-09): the summary used to be built
    // with a placeholder identity (name "", no type/phone), so the partner card
    // above a real timeline rendered blank. The relationship partner_id →
    // companies row already exists in the reader, so the summary is built from
    // that real row — and getPartnerById() also proves the partner is inside the
    // caller's scope before any timeline is built.
    const [partner, docs, events] = await Promise.all([
      getPartnerById(partnerId, scope),
      getDocumentsByPartner(partnerId, scope),
      getBusinessEventsByPartner(partnerId, scope),
    ]);
    const summary = buildPartnerSummary(
      {
        id: partnerId,
        name: String(partner?.name ?? ""),
        partner_type_label: partner?.partner_type_label ?? null,
        phone: partner?.phone ?? null,
      },
      docs,
    );
    const timeline = buildPartnerTimeline(docs, events);
    return { summary, timeline };
  },
  "material.list":    async () => getMaterialTypes(),
  // ── DNA-000222 BUSINESS DATA SOURCE COVERAGE ─────────────────────────────
  // เติมคำสั่งอ่านที่ "ตารางมีจริงใน production แต่ยังไม่มีบน dispatcher" —
  // ใช้ select เดียวกับที่ admin routes อ่านอยู่แล้ว (payment_allocations join
  //  invoices/companies แบบ app/api/admin/finance/transactions, company_expenses
  //  แบบ app/api/admin/company-expenses, bank_statement_transactions แบบที่
  //  pipeline bank ใช้) — read-only ล้วน ไม่มีการคำนวณเงินใหม่
  "invoice.payments": async (p, scope) => {
    const documentId = String(p.document_id ?? "");
    const allowed = await getVisibleCompanyIds(scope);
    if (allowed && allowed.size === 0) return { allocations: [] };
    let q = supabaseAdmin()
      .from("payment_allocations")
      .select("id, amount, allocated_at, invoice_id, receipt_document_id, invoices:invoice_id(invoice_no, customer_company_id, companies:customer_company_id(name))")
      .order("allocated_at", { ascending: false });
    if (documentId) q = q.eq("invoice_id", documentId);
    const { data, error } = await q.limit(100);
    if (error) throw new Error(error.message);
    const rows = data ?? [];
    if (!allowed) return { allocations: rows };
    // กรองด้วยขอบเขตบัญชีเดิมผ่านหลักฐานต้นทางที่มีอยู่จริงสามทาง: ใบแจ้งหนี้
    // ที่ผูกอยู่ (invoices.customer_company_id) หรือใบเสร็จที่ผูกอยู่
    // (receipt_documents.customer_company_id) หรือเหตุการณ์หนี้ที่ผูกอยู่
    // (debt_events.customer_company_id) — แถวที่ไม่มีหลักฐานโยงถึงบริษัทใน
    // ขอบเขตเลยจะไม่ถูกแสดงเป็นของบัญชีนี้ ไม่เดาเจ้าของ (platform อ่านเดิม)
    const receiptIds = [...new Set(rows.map((r: any) => r.receipt_document_id).filter(Boolean).map(String))];
    const debtIds = [...new Set(rows.map((r: any) => r.debt_event_id).filter(Boolean).map(String))];
    const linkedCompany = new Map<string, string>();
    if (receiptIds.length > 0) {
      const { data: recs, error: recErr } = await supabaseAdmin()
        .from("receipt_documents")
        .select("id, customer_company_id")
        .in("id", receiptIds);
      if (recErr) throw new Error(recErr.message);
      for (const r of recs ?? []) if ((r as any).customer_company_id) linkedCompany.set(`receipt:${(r as any).id}`, String((r as any).customer_company_id));
    }
    if (debtIds.length > 0) {
      const { data: debts, error: debtErr } = await supabaseAdmin()
        .from("debt_events")
        .select("id, customer_company_id")
        .in("id", debtIds);
      if (debtErr) throw new Error(debtErr.message);
      for (const d of debts ?? []) if ((d as any).customer_company_id) linkedCompany.set(`debt:${(d as any).id}`, String((d as any).customer_company_id));
    }
    return {
      allocations: rows.filter((r: any) => {
        const inv = Array.isArray(r.invoices) ? r.invoices[0] : r.invoices;
        if (inv?.customer_company_id && allowed.has(String(inv.customer_company_id))) return true;
        const viaReceipt = r.receipt_document_id ? linkedCompany.get(`receipt:${r.receipt_document_id}`) : undefined;
        if (viaReceipt && allowed.has(viaReceipt)) return true;
        const viaDebt = r.debt_event_id ? linkedCompany.get(`debt:${r.debt_event_id}`) : undefined;
        return Boolean(viaDebt && allowed.has(viaDebt));
      }),
    };
  },
  "expense.list":     async (_p, scope) => {
    const allowed = await getVisibleCompanyIds(scope);
    if (allowed && allowed.size === 0) return { expenses: [] };
    const { data, error } = await supabaseAdmin()
      .from("company_expenses")
      .select("id, expense_date, document_type, vendor_name, tax_invoice_no, amount, quantity, submitted_by_name, created_at, receipt_document_id, submitted_by_line_user_id")
      .order("expense_date", { ascending: false })
      .limit(200);
    if (error) throw new Error(error.message);
    const rows = (data ?? []).map((e: any) => { const { receipt_document_id: _rid, submitted_by_line_user_id: _uid, ...rest } = e; return rest; });
    if (!allowed) return { expenses: rows };
    // company_expenses ไม่มี organization_id/owner โดยตรง — เจ้าของพิสูจน์ได้
    // ทาง receipt_document_id -> receipt_documents.customer_company_id ใน
    // ขอบเขตบัญชีเท่านั้น (แบบเดียวกับ accountFinance เดิม) แถวที่ไม่มี
    // หลักฐานใบเสร็จผูกบริษัทที่เห็นได้จะไม่ถูกแสดงเป็นของบัญชีนี้
    const receiptIds = [...new Set((data ?? []).map((e: any) => e.receipt_document_id).filter(Boolean).map(String))];
    if (receiptIds.length === 0) return { expenses: [] };
    const { data: receipts, error: receiptErr } = await supabaseAdmin()
      .from("receipt_documents")
      .select("id, customer_company_id")
      .in("id", receiptIds);
    if (receiptErr) throw new Error(receiptErr.message);
    const ownReceiptIds = new Set(
      (receipts ?? [])
        .filter((r: any) => Boolean(r.customer_company_id) && allowed.has(String(r.customer_company_id)))
        .map((r: any) => String(r.id)),
    );
    // หลักฐานต้นทางที่สอง: ผู้ส่ง LINE ของค่าใช้จ่าย (submitted_by_line_user_id)
    // โยงถึง partner ที่ไม่ซ้ำของผู้ส่งรายนั้นใน business_events เดิมได้
    // (เฉพาะค่าใช้จ่ายช่องทาง line_chat ที่มีคอลัมน์นี้) — ไม่มีหลักฐานทั้งสอง
    // ทางนี้คงเป็น pending-evidence สำหรับบัญชีนี้ ไม่เหมารวมเจ้าของ
    const userPartner = await lineUserUniquePartnerMap();
    return { expenses: rows.filter((e: any, i: number) => {
      const src = (data ?? [])[i];
      if (src?.receipt_document_id && ownReceiptIds.has(String(src.receipt_document_id))) return true;
      const derived = src?.submitted_by_line_user_id ? userPartner.get(String(src.submitted_by_line_user_id)) : undefined;
      return Boolean(derived && allowed.has(derived));
    }) };
  },
  // ── DNA-000226 RECEIPT EVIDENCE READ PATH ──────────────────────────────────
  // อ่าน receipt_documents (495 แถวรอบ production) ผ่าน dispatcher — รูป query
  // ชุดเดียวกับ GET app/api/admin/receipt-documents (reader เดิม) แต่เปิด
  // ทุกสถานะ + กรองตาม verification + pagination/total ชัดเจน · document.receipt
  // (invoices PAID) ไม่ถูกแตะ — แยกคนละ source ตามเดิม
  "receipt.list":     async (p, scope) => {
    const allowed = await getVisibleCompanyIds(scope);
    if (allowed && allowed.size === 0) return { receipts: [], total: 0, limit: Math.min(Number(p.limit ?? 50), 100), offset: Math.max(Number(p.offset ?? 0), 0) };
    const limit = Math.min(Number(p.limit ?? 50), 100);
    const offset = Math.max(Number(p.offset ?? 0), 0);
    const verification = String(p.verification ?? "all");
    let q = supabaseAdmin()
      .from("receipt_documents")
      .select("id, document_type, vendor_name, sender_name, amount, document_date, transaction_datetime, status, payment_verified, verification_level, source_channel, reference_number, customer_company_id, media_path, media_mime_type, media_size_bytes, created_at, companies:customer_company_id(name)", { count: "exact" });
    if (verification === "verified") q = q.eq("payment_verified", true);
    if (verification === "unverified") q = q.eq("payment_verified", false);
    if (allowed) q = q.in("customer_company_id", [...allowed]);
    const { data, error, count } = await q.order("created_at", { ascending: false }).range(offset, offset + limit - 1);
    if (error) throw new Error(error.message);
    const mapped = (data ?? []).map((r) => ({ ...r, partner_name: r.companies?.[0]?.name ?? null, companies: undefined }));
    if (!allowed) return { receipts: mapped, total: count ?? mapped.length, limit, offset };
    // หลักฐานต้นทางที่สองภายใต้ขอบเขตเดิม: ใบเสร็จที่ customer_company_id ยัง
    // ว่างแต่ระบุต้นทาง LINE ได้ (line_event_id) และผู้ส่งรายนั้นโยงถึง
    // partner ตัวเดียวใน business_events เดิม — เพิ่มเฉพาะที่บริษัทปลายทาง
    // อยู่ในขอบเขตบัญชีของผู้เรียกเท่านั้น ไม่เติมเจ้าของจากชื่อผู้ส่ง OCR
    // ผู้สมัครต้องดึงจากต้นทาง LINE ตรง ๆ (ไม่ใช่เฉพาะหน้าที่โหลดมาแล้ว) ไม่งั้น
    // แถวที่โยงได้ซึ่งอยู่นอกหน้าต่างเวลาของหน้าปัจจุบันจะหายไปเงียบ ๆ
    const { data: cand, error: candErr } = await supabaseAdmin()
      .from("receipt_documents")
      .select("id, line_event_id, payment_verified, created_at")
      .is("customer_company_id", null)
      .not("line_event_id", "is", null);
    if (candErr) throw new Error(candErr.message);
    const derived = await derivedCompanyByReceiptId(cand ?? []);
    const extraIds = [...derived.entries()]
      .filter(([rid, cid]) => {
        if (!allowed.has(cid)) return false;
        if (mapped.some((m) => String(m.id) === rid)) return false;
        const c = (cand ?? []).find((x: any) => String(x.id) === rid) as any;
        if (verification === "verified" && !c?.payment_verified) return false;
        if (verification === "unverified" && c?.payment_verified) return false;
        return true;
      })
      .map(([rid]) => rid);
    if (extraIds.length === 0) return { receipts: mapped, total: count ?? mapped.length, limit, offset };
    // เกินหน้าแรกเดิมเฉพาะเมื่อคำขอเริ่มที่ offset 0 เพื่อให้ total สะท้อนชุดที่มองเห็นจริง
    const { data: extra, error: extraErr } = await supabaseAdmin()
      .from("receipt_documents")
      .select("id, document_type, vendor_name, sender_name, amount, document_date, transaction_datetime, status, payment_verified, verification_level, source_channel, reference_number, customer_company_id, media_path, media_mime_type, media_size_bytes, line_event_id, created_at, companies:customer_company_id(name)")
      .in("id", extraIds)
      .order("created_at", { ascending: false });
    if (extraErr) throw new Error(extraErr.message);
    const extraMapped = (extra ?? []).map((r) => ({ ...r, partner_name: derived.get(String(r.id)) ?? null, companies: undefined }));
    const merged = [...mapped, ...extraMapped].sort((a, b) => String(b.created_at ?? "").localeCompare(String(a.created_at ?? "")));
    const visible = offset === 0 ? merged.slice(0, limit) : merged;
    return { receipts: visible, total: (count ?? mapped.length) + extraMapped.length, limit, offset };
  },
  "receipt.latest":    async (_p, scope) => {
    const allowed = await getVisibleCompanyIds(scope);
    if (allowed && allowed.size === 0) return { receipt: null };
    let q = supabaseAdmin()
      .from("receipt_documents")
      .select("id, document_type, vendor_name, sender_name, amount, document_date, transaction_datetime, status, payment_verified, verification_level, source_channel, reference_number, customer_company_id, media_path, media_mime_type, media_size_bytes, created_at, companies:customer_company_id(name)")
      .order("created_at", { ascending: false });
    if (allowed) q = q.in("customer_company_id", [...allowed]);
    const { data, error } = await q.limit(1);
    if (error) throw new Error(error.message);
    const r = (data ?? [])[0] ?? null;
    if (!allowed) {
      return { receipt: r ? { ...r, partner_name: r.companies?.[0]?.name ?? null, companies: undefined } : null };
    }
    // ใบเสร็จล่าสุดที่มองเห็นได้อาจมาจากสายต้นทาง LINE (customer ว่าง) — เทียบเวลา
    // สร้างกับแถวตรงล่าสุด เฉพาะเมื่อบริษัทที่โยงได้อยู่ในขอบเขตบัญชีเท่านั้น
    const { data: cand, error: candErr } = await supabaseAdmin()
      .from("receipt_documents")
      .select("id, line_event_id, created_at")
      .is("customer_company_id", null)
      .not("line_event_id", "is", null)
      .order("created_at", { ascending: false })
      .limit(200);
    if (candErr) throw new Error(candErr.message);
    const derived = await derivedCompanyByReceiptId(cand ?? []);
    const newer = (cand ?? []).find((c: any) => {
      const cid = derived.get(String(c.id));
      return Boolean(cid && allowed.has(cid) && (!r || String(c.created_at ?? "") > String((r as any).created_at ?? "")));
    }) as any;
    if (!newer) {
      return { receipt: r ? { ...r, partner_name: r.companies?.[0]?.name ?? null, companies: undefined } : null };
    }
    const { data: full, error: fullErr } = await supabaseAdmin()
      .from("receipt_documents")
      .select("id, document_type, vendor_name, sender_name, amount, document_date, transaction_datetime, status, payment_verified, verification_level, source_channel, reference_number, customer_company_id, media_path, media_mime_type, media_size_bytes, created_at, companies:customer_company_id(name)")
      .eq("id", newer.id)
      .maybeSingle();
    if (fullErr) throw new Error(fullErr.message);
    if (!full) return { receipt: r ? { ...r, partner_name: r.companies?.[0]?.name ?? null, companies: undefined } : null };
    return { receipt: { ...full, partner_name: derived.get(String(full.id)) ?? null, companies: undefined } };
  },
  "receipt.get":       async (p, scope) => {
    const id = String(p.receipt_id ?? "");
    if (!id) throw new Error("ต้องระบุ receipt_id");
    const allowed = await getVisibleCompanyIds(scope);
    if (allowed && allowed.size === 0) throw new Error("ไม่พบรหัสหลักฐานนี้");
    const { data, error } = await supabaseAdmin()
      .from("receipt_documents")
      .select("id, document_type, vendor_name, sender_name, amount, document_date, transaction_datetime, status, payment_verified, verification_level, source_channel, reference_number, customer_company_id, media_path, media_mime_type, media_size_bytes, line_event_id, created_at, companies:customer_company_id(name)")
      .eq("id", id).maybeSingle();
    if (error) throw new Error(error.message);
    // แถวนอกขอบเขตบัญชีต้องตอบเหมือนไม่มีอยู่จริง (ไม่เปิดเผยการมีอยู่)
    if (!data) throw new Error("ไม่พบรหัสหลักฐานนี้");
    if (allowed) {
      const directOk = Boolean(data.customer_company_id) && allowed.has(String(data.customer_company_id));
      if (!directOk) {
        // โยงผ่านต้นทาง LINE ได้เฉพาะเมื่อผู้ส่งโยงถึง partner ตัวเดียวและอยู่ในขอบเขต
        const derived = await derivedCompanyByReceiptId([{ id: data.id, line_event_id: (data as any).line_event_id }]);
        const cid = derived.get(String(data.id));
        if (!cid || !allowed.has(cid)) throw new Error("ไม่พบรหัสหลักฐานนี้");
        return { receipt: { ...data, partner_name: cid, companies: undefined, customer_company_id: data.customer_company_id ?? cid } };
      }
    }
    return { receipt: { ...data, partner_name: data.companies?.[0]?.name ?? null, companies: undefined } };
  },
  "bank.statement":   async (_p, scope) => {
    const allowed = await getVisibleCompanyIds(scope);
    if (allowed && allowed.size === 0) return { transactions: [] };
    const { data, error } = await supabaseAdmin()
      .from("bank_statement_transactions")
      .select("*")
      .order("transaction_date", { ascending: false })
      .limit(100);
    if (error) throw new Error(error.message);
    const rows = data ?? [];
    if (!allowed) return { transactions: rows };
    // เห็นได้เมื่อ organization_id อยู่ใน scope ของผู้ใช้ หรือโยงกับใบเสร็จ
    // ของบริษัทในขอบเขตผ่าน matched_receipt_document_id เท่านั้น — รายการที่
    // ไม่มีหลักฐานผูกทั้งสองทางจะไม่เดาเจ้าของให้บัญชีนี้
    const orgIds = scope.mode === "organization" ? scope.organizationIds : [];
    const matchedIds = [...new Set(rows.map((r: any) => r.matched_receipt_document_id).filter(Boolean).map(String))];
    let ownMatched = new Set<string>();
    if (matchedIds.length > 0) {
      const { data: receipts, error: receiptErr } = await supabaseAdmin()
        .from("receipt_documents")
        .select("id, customer_company_id")
        .in("id", matchedIds);
      if (receiptErr) throw new Error(receiptErr.message);
      ownMatched = new Set(
        (receipts ?? [])
          .filter((r: any) => Boolean(r.customer_company_id) && allowed.has(String(r.customer_company_id)))
          .map((r: any) => String(r.id)),
      );
    }
    return {
      transactions: rows.filter((r: any) =>
        Boolean(r.organization_id && orgIds.includes(String(r.organization_id)))
        || Boolean(r.matched_receipt_document_id && ownMatched.has(String(r.matched_receipt_document_id)))),
    };
  },
  // PartnerProfile(partnerId) — owner, 2026-07-17, Invoice Preview
  // Redesign. Wraps the existing getPartnerById() (services/supabase/
  // queries.ts:564), which had zero AI-facing callers before this.
  "partner.profile":  async (p, scope) => {
    const partnerId = String(p.partner_id ?? "");
    if (!partnerId) throw new Error("ต้องระบุ partner_id");
    return getPartnerById(partnerId, scope);
  },
  // InvoiceItems(partnerId) — owner, 2026-07-17, Invoice Preview Redesign.
  // Scoped to debt-priced documents (invoice/billing/receipt) — material-
  // priced documents (quotation/boq/delivery_order) go through the
  // separate "material.quote" capability, unchanged. Takes the debt object
  // the ORCHESTRATOR already fetched via GetCurrentDebt in the SAME
  // request — never re-derives it from a different source, and never reads
  // planner results[]. debt === null is a real business state (no
  // outstanding debt), not an error — returned as-is so the caller can
  // decide what to do, never silently priced at ฿0.00.
  "invoice.items":    async (p) => {
    const debt = p.debt as CurrentDebt | null;
    if (!debt) return { status: "NO_OUTSTANDING_DEBT" as const, items: [] };

    const items: { description: string; qty: number; unit: string; unitPrice: number }[] = [
      { description: "เงินต้นยกมา", qty: 1, unit: "รายการ", unitPrice: debt.principal },
    ];
    if (debt.interest > 0) items.push({ description: `ดอกเบี้ย (${debt.overdue_days} วัน)`, qty: 1, unit: "รายการ", unitPrice: debt.interest });
    if (debt.penalty > 0) items.push({ description: `ค่าปรับล่าช้าชำระ (${debt.overdue_days} วัน)`, qty: 1, unit: "รายการ", unitPrice: debt.penalty });
    if (debt.collection_fee > 0) items.push({ description: "ค่าธรรมเนียมติดตามหนี้", qty: 1, unit: "รายการ", unitPrice: debt.collection_fee });

    return { status: "OK" as const, items };
  },
  // CalculateTax(amount) — owner, 2026-07-17, Invoice Preview Redesign.
  // Was a registered command with zero handler (confirmed empty in the
  // prior audit) — filled in against the schema command-registry.json
  // already declared (amount/vat_rate?/withholding_rate?), not a new
  // contract. vat_rate defaults to the real DB-driven company setting
  // (core/config/company-settings.ts's "vat-rate" key) when not supplied —
  // never hardcoded. withholding_rate only applied if the caller supplies
  // it explicitly; no default is invented for it since no config source
  // for it exists yet.
  "business.calculate_tax": async (p) => {
    const amount = Number(p.amount ?? 0);
    const branding = await loadCompanySettings();
    const vatRate = p.vat_rate != null ? Number(p.vat_rate) : branding.vatRate;
    const vat = Math.round(amount * vatRate * 100) / 100;
    const withholdingRate = p.withholding_rate != null ? Number(p.withholding_rate) : null;
    const withholding = withholdingRate != null ? Math.round(amount * withholdingRate * 100) / 100 : 0;
    return {
      subtotal: amount,
      vat_rate: vatRate,
      vat,
      withholding_rate: withholdingRate,
      withholding,
      total: amount + vat - withholding,
    };
  },
  // "invoice.preview" moved OUT of this file (owner, 2026-07-18) —
  // Architecture Drift fix. It needed GenerateDocument (gateway/actions.ts's
  // previewDocumentCreate), and engines/ is not allowed to import gateway/
  // (registry/dependency-graph.json — the intended direction is gateway ->
  // engines, never the reverse). Orchestration now lives in
  // cognitive/executor/index.ts's generateInvoicePreview(), which already
  // legitimately imports both engines (via dispatchCommand, calling
  // partner.profile/debt.current/invoice.items/business.calculate_tax below)
  // and gateway directly — same pattern cognitive already used elsewhere.
  // No behavior changed, only which file owns the orchestration.
};

// ── Dispatcher ──

const commands = registry.commands as Record<string, CommandDef>;

export function isRegistered(command: string): boolean {
  return command in commands;
}

export function getCommandDef(command: string): CommandDef | null {
  return commands[command] ?? null;
}

export function listCommands(): string[] {
  return Object.keys(commands);
}

/**
 * HCG-P2 — Command Execution Layer wiring, REPORT_ONLY (registry/hardcode-governance/
 * enforcement-config.json -> integration_points.command_execution_layer). Classifies
 * string/number payload values before dispatch executes; never blocks — findings are
 * returned on DispatchResult.hardcode_warnings and logged, not enforced, at this phase.
 */
let hardcodeScanUnavailable = false;

function scanPayloadForHardcodes(command: string, payload: Record<string, unknown>): Classification[] {
  const findings: Classification[] = [];
  for (const [key, value] of Object.entries(payload)) {
    if (typeof value !== "string" && typeof value !== "number") continue;
    let c: Classification;
    try {
      c = classify({ value: String(value), context_key: key, file: `dispatcher:${command}`, line: 0 });
    } catch (error) {
      // REPORT_ONLY scan (findings are warnings, never violations). The
      // classifier loads registry files from disk, which does not exist in the
      // Cloudflare Worker runtime — that must not abort a real business read
      // (production: partner.find with any keyword failed with ENOENT).
      if (!hardcodeScanUnavailable) {
        hardcodeScanUnavailable = true;
        console.warn("[hardcode-governance][REPORT_ONLY] scan unavailable in this runtime — reads continue", {
          errorName: error instanceof Error ? error.name : "UnknownError",
        });
      }
      return findings;
    }
    if (c.verdict !== "ALLOWED" && c.category !== "UNKNOWN") {
      findings.push(c);
    }
  }
  if (findings.length > 0) {
    console.warn(
      `[hardcode-governance][REPORT_ONLY] command "${command}" payload has ${findings.length} flagged value(s):`,
      findings.map((f) => `${f.value} (${f.category}/${f.verdict})`).join("; ")
    );
  }
  return findings;
}

export function validateInput(command: string, payload: Record<string, unknown>): string[] {
  const def = commands[command];
  if (!def) return [`command "${command}" ไม่อยู่ใน registry — ปฏิเสธ`];

  const violations: string[] = [];
  for (const [field, type] of Object.entries(def.input)) {
    if (field.endsWith("?")) continue;
    if (!(field in payload)) {
      violations.push(`ขาด input "${field}" (ต้องเป็น ${type})`);
    }
  }
  return violations;
}

export async function dispatch(
  command: string,
  payload: Record<string, unknown> = {},
  confirmed = false,
  accessScope?: DataScope,
): Promise<DispatchResult> {
  const requestStartedAt = getMonotonicNow();
  const def = commands[command];

  if (!def) {
    const durationMs = measureDuration(requestStartedAt);
    return {
      ok: false,
      command,
      data: null,
      requires_confirmation: false,
      violations: [`command "${command}" ไม่อยู่ใน registry — Shadow Command ถูกปฏิเสธ`],
      diagnostic: {
        engineId: "core.dispatcher",
        commandId: command,
        traceId: ensureTraceId(command),
        status: "failed",
        failureStage: "command_reception",
        errorCode: "COMMAND_NOT_REGISTERED",
        failureSource: "core",
        timestamp: getTrustedTime(),
        durationMs,
        retryEligible: false,
      },
    };
  }

  // STEP 1 (2026-10-25): a tenant read without a verified scope is DENIED,
  // never "unfiltered". The scope comes from the request boundary (session or
  // API token), never from the command payload.
  const scope = accessScope ?? currentDataScope();
  if (isTenantScopedRead(command) && !scopeCanReadTenantData(scope)) {
    const durationMs = measureDuration(requestStartedAt);
    emitExecutionEvent({
      event: "tool.selected",
      toolId: command,
      sourceReference: `registry/command-registry.json#${command}`,
      status: "denied",
    });
    return {
      ok: false,
      command,
      data: null,
      requires_confirmation: false,
      violations: [
        `DATA_SCOPE_REQUIRED: "${command}" อ่านข้อมูลธุรกิจได้เฉพาะเมื่อมี scope ที่ยืนยันแล้ว (session/org หรือ platform owner) — ตรวจ ${scope?.reason ?? "NO_VERIFIED_ACTOR"}`,
      ],
      diagnostic: {
        engineId: def.owner,
        commandId: command,
        traceId: ensureTraceId(command),
        status: "failed",
        failureStage: "command_reception",
        errorCode: "SCOPE_DENIED",
        failureSource: "core",
        timestamp: getTrustedTime(),
        durationMs,
        retryEligible: false,
      },
    };
  }

  const sourceReference = `registry/command-registry.json#${command}`;
  emitExecutionEvent({ event: "tool.selected", toolId: command, sourceReference, status: "selected" });
  const violations = validateInput(command, payload);

  if (def.requires_confirmation && !confirmed) {
    const durationMs = measureDuration(requestStartedAt);
    return {
      ok: false,
      command,
      data: null,
      requires_confirmation: true,
      violations: violations.length > 0
        ? violations
        : [`command "${command}" ต้องได้รับการยืนยันจากมนุษย์ก่อน (Rule 72)`],
      diagnostic: {
        engineId: def.owner,
        commandId: command,
        traceId: ensureTraceId(command),
        status: "failed",
        failureStage: "command_reception",
        errorCode: "CONFIRMATION_REQUIRED",
        failureSource: "core",
        timestamp: getTrustedTime(),
        durationMs,
        retryEligible: false,
      },
    };
  }

  if (violations.length > 0) {
    const durationMs = measureDuration(requestStartedAt);
    return {
      ok: false, command, data: null, requires_confirmation: def.requires_confirmation, violations,
      diagnostic: {
        engineId: def.owner,
        commandId: command,
        traceId: ensureTraceId(command),
        status: "failed",
        failureStage: "input_validation",
        errorCode: "INPUT_INVALID",
        failureSource: "core",
        timestamp: getTrustedTime(),
        durationMs,
        retryEligible: false,
      },
    };
  }

  const hardcode_warnings = scanPayloadForHardcodes(command, payload);

  const queryFn = QUERY_MAP[command];
  if (queryFn) {
    const startedAt = getMonotonicNow();
    emitExecutionEvent({ event: "reader.started", toolId: command, sourceReference, status: "started" });
    let data: unknown;
    try {
      data = await queryFn(payload, scope ?? NO_DATA_SCOPE);
      if (data === undefined || data === null) {
        throw new CoreMissingResponseError();
      }
    } catch (err) {
      const durationMs = measureDuration(startedAt);

      let failureStage: DiagnosticFailureStage = "engine_execution";
      let errorCode: DiagnosticErrorCode = "ENGINE_EXECUTION_FAILED";
      let retryEligible = false;
      let failureSource: "engine" | "core" = "core";

      if (isEngineExecutionError(err)) {
        failureStage = err.stage;
        errorCode = err.code;
        retryEligible = err.retryEligible;
        failureSource = "engine";
      } else if (err instanceof CoreMissingResponseError) {
        failureStage = "result_delivery";
        errorCode = "MISSING_RESPONSE";
        retryEligible = false;
        failureSource = "core";
      }

      const diagnostic: EngineDiagnostic = {
        engineId: def.owner,
        commandId: command,
        traceId: ensureTraceId(command),
        status: "failed",
        failureStage,
        errorCode,
        failureSource,
        timestamp: getTrustedTime(),
        durationMs,
        retryEligible,
      };

      emitExecutionEvent({
        event: "reader.completed",
        toolId: command,
        sourceReference,
        status: "failed",
        durationMs,
        diagnostic,
      });

      const violations = ["ไม่สามารถประมวลผลคำสั่งได้ในขณะนี้"];
      return {
        ok: false, command, data: null, requires_confirmation: false,
        violations, hardcode_warnings,
        diagnostic,
      };
    }

    const durationMs = measureDuration(startedAt);
    const successDiagnostic: EngineDiagnostic = {
      engineId: def.owner,
      commandId: command,
      traceId: ensureTraceId(command),
      status: "success",
      timestamp: getTrustedTime(),
      durationMs,
      retryEligible: false,
    };
    emitExecutionEvent({
      event: "reader.completed",
      toolId: command,
      sourceReference,
      status: "completed",
      durationMs,
      recordCount: Array.isArray(data) ? data.length : undefined,
      diagnostic: successDiagnostic,
    });

    return {
      ok: true, command, data, requires_confirmation: false, violations: [], hardcode_warnings,
      diagnostic: successDiagnostic,
    };
  }

  const durationMs = measureDuration(requestStartedAt);
  return {
    ok: false,
    command,
    data: null,
    requires_confirmation: def.requires_confirmation,
    violations: [`command "${command}" registered แต่ยังไม่มี query handler — ต้องพัฒนาเพิ่ม`],
    hardcode_warnings,
    diagnostic: {
      engineId: def.owner,
      commandId: command,
      traceId: ensureTraceId(command),
      status: "failed",
      failureStage: "engine_execution",
      errorCode: "HANDLER_NOT_IMPLEMENTED",
      failureSource: "core",
      timestamp: getTrustedTime(),
      durationMs,
      retryEligible: false,
    },
  };
}

export async function triggerWeather(
  params: Record<string, unknown> = {},
): Promise<DispatchResult> {
  return dispatch("weather.forecast", params);
}

export async function triggerHistoricalWeather(
  params: Record<string, unknown> = {},
): Promise<DispatchResult> {
  return dispatch("weather.historical", params);
}

export async function triggerHistoricalForecast(
  params: Record<string, unknown> = {},
): Promise<DispatchResult> {
  return dispatch("weather.historical_forecast", params);
}

export async function triggerMarineWeather(
  params: Record<string, unknown> = {},
): Promise<DispatchResult> {
  return dispatch("weather.marine", params);
}

export async function triggerAirQuality(
  params: Record<string, unknown> = {},
): Promise<DispatchResult> {
  return dispatch("weather.air_quality", params);
}

export async function triggerFlood(
  params: Record<string, unknown> = {},
): Promise<DispatchResult> {
  return dispatch("weather.flood", params);
}

export async function triggerEnsemble(
  params: Record<string, unknown> = {},
): Promise<DispatchResult> {
  return dispatch("weather.ensemble", params);
}

export async function triggerClimate(
  params: Record<string, unknown> = {},
): Promise<DispatchResult> {
  return dispatch("weather.climate", params);
}

export async function triggerSeasonal(
  params: Record<string, unknown> = {},
): Promise<DispatchResult> {
  return dispatch("weather.seasonal", params);
}

export async function triggerElevation(
  params: Record<string, unknown> = {},
): Promise<DispatchResult> {
  return dispatch("weather.elevation", params);
}

export async function triggerGeocoding(
  params: Record<string, unknown> = {},
): Promise<DispatchResult> {
  return dispatch("weather.geocoding", params);
}

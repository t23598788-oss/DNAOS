import { getAuthedUser, ADMIN_TIER } from "@/core/auth/session";
import { currentDataScope } from "@/core/authority/data-scope-context";
import { NO_DATA_SCOPE, type DataScope } from "@/core/authority/data-scope";
import type { DebtSummaryDTO } from "../presenters/debtPresenter";
import type { PartnerSummaryDTO } from "../presenters/partnerPresenter";
import type { InvoiceSummaryDTO } from "../presenters/invoicePresenter";
import type { OrderSummaryDTO } from "../presenters/orderPresenter";
import type { DocumentSummaryDTO } from "../presenters/documentPresenter";
import type { MaterialSummaryDTO } from "../presenters/materialPresenter";
import type { TransportSummaryDTO } from "../presenters/transportPresenter";
import type { WorkflowSummaryDTO } from "../presenters/workflowPresenter";

// Phase 2.3A: core must not import services/* or engines/* directly
// (registry/dependency-graph.json: allowed_imports.core = ["registry"]).
// Every real data function this Gateway needs is now injected — callers
// (already allowed to import services/ and engines/) supply the real
// implementations from @/services/supabase/queries and
// @/engines/transactions/state-machine via createPresentationGateway().
// These interfaces intentionally describe only the fields this file
// actually reads, not the full real return shape, so the real functions
// (which return richer objects) satisfy them structurally.
export interface WorkflowStepShape {
  event: string;
  label: string;
}

export interface WorkflowShape {
  label: string;
  steps: WorkflowStepShape[];
}

export interface PresentationGatewayDeps {
  // Scope-taking readers: the gateway resolves the caller's DataScope from
  // the verified session (requireGatewayAuth → resolveSessionDataScope) and
  // passes it explicitly. The deps therefore accept an optional scope —
  // services/supabase/queries fail-closes (empty) when none is supplied.
  getOpenDebts: (scope?: unknown) => Promise<{ id: string; outstanding_amount: number; invoice_status: string }[]>;
  getPartners: (scope?: unknown) => Promise<{ id: string; name: string; partner_type_label: string; phone: string }[]>;
  getDocuments: (docType?: string, scope?: unknown) => Promise<{
    id: string;
    document_number: string;
    status: string;
    party_name: string;
    net_amount: number;
    document_type: string;
  }[]>;
  getMaterialTypes: () => Promise<{ id: string; name: string }[]>;
  getTransactions: (scope?: unknown) => Promise<{
    id: string;
    title: string;
    state: string;
    tx_type: string;
    partners: { name?: string } | null;
  }[]>;
  getWorkflow(txType: string): WorkflowShape;
  // Method-shorthand syntax (not `prop: (fn) => T`) — TypeScript checks
  // method-signature parameters bivariantly, which is what allows the real
  // isFinalEvent/isPendingEvent (whose actual parameter is the richer
  // engines/transactions/workflows.ts TxWorkflow, a superset of
  // WorkflowShape) to satisfy this interface. Arrow-function-typed
  // properties are checked contravariantly and would reject them.
  isFinalEvent(workflow: WorkflowShape, event: string): boolean;
  isPendingEvent(workflow: WorkflowShape, event: string): boolean;
}

async function requireGatewayAuth(): Promise<DataScope> {
  const user = await getAuthedUser();
  if (!user || !ADMIN_TIER.includes(user.role)) {
    throw new Error("unauthorized");
  }
  // Prefer the scope already resolved+attached at the HTTP boundary
  // (runWithDataScope in app/ routes — core may not import engines/ per
  // registry/dependency-graph.json). If no boundary attached one, DENY:
  // return NO_DATA_SCOPE so every scoped reader downstream sees an empty
  // company set and reads nothing. No scope is ever invented here, and a
  // missing scope never means "unrestricted".
  return currentDataScope() ?? NO_DATA_SCOPE;
}

// Presentation Gateway (Phase 4B) — the ONLY place a Presenter's data may
// come from. This file is the sole server boundary: it owns authentication,
// authorization, and every call into the Service Layer / Business Engine
// (now injected rather than imported directly, Phase 2.3A). It is only ever
// used from Server Components (never from a "use client" file) — that's
// what keeps services/supabase/queries.ts's service-role client out of the
// browser bundle. Returns a shaped Presentation DTO, never a raw database
// row (getOpenDebts()'s rows carry fields like customer_order_id that have
// no reason to leave this file).
export function createPresentationGateway(deps: PresentationGatewayDeps) {
  return {
    async getDebtSummary(): Promise<DebtSummaryDTO> {
      const scope = await requireGatewayAuth();
      const debts = await deps.getOpenDebts(scope);

      return {
        totalOutstanding: debts.reduce((sum, d) => sum + d.outstanding_amount, 0),
        openCount: debts.length,
        items: debts.map((d) => ({
          id: d.id,
          outstandingAmount: d.outstanding_amount,
          status: d.invoice_status,
        })),
      };
    },

    async getPartnerSummary(): Promise<PartnerSummaryDTO> {
      const scope = await requireGatewayAuth();
      const partners = await deps.getPartners(scope);
      return {
        totalCount: partners.length,
        items: partners.map((p) => ({ id: p.id, name: p.name, type: p.partner_type_label, phone: p.phone })),
      };
    },

    async getInvoiceSummary(): Promise<InvoiceSummaryDTO> {
      const scope = await requireGatewayAuth();
      const invoices = await deps.getDocuments("invoice", scope);
      return {
        totalCount: invoices.length,
        totalAmount: invoices.reduce((sum, i) => sum + i.net_amount, 0),
        items: invoices.map((i) => ({
          id: i.id,
          documentNumber: i.document_number,
          status: i.status,
          partyName: i.party_name,
          netAmount: i.net_amount,
        })),
      };
    },

    async getOrderSummary(): Promise<OrderSummaryDTO> {
      const scope = await requireGatewayAuth();
      const orders = await deps.getTransactions(scope);
      return {
        totalCount: orders.length,
        items: orders.map((o) => ({
          id: o.id,
          orderNo: o.title,
          status: o.state,
          partnerName: o.partners?.name ?? "",
        })),
      };
    },

    async getDocumentSummary(): Promise<DocumentSummaryDTO> {
      const scope = await requireGatewayAuth();
      const documents = await deps.getDocuments(undefined, scope);
      return {
        totalCount: documents.length,
        items: documents.map((d) => ({
          id: d.id,
          documentType: d.document_type,
          documentNumber: d.document_number,
          status: d.status,
          partyName: d.party_name,
        })),
      };
    },

    async getMaterialSummary(): Promise<MaterialSummaryDTO> {
      await requireGatewayAuth();
      const materials = await deps.getMaterialTypes();
      return {
        totalCount: materials.length,
        items: materials.map((m) => ({ id: m.id, name: m.name })),
      };
    },

    async getTransportSummary(): Promise<TransportSummaryDTO> {
      await requireGatewayAuth();
      // This OLD workspace presenter is deliberately not wired to the job
      // capability, and its original note here was factually corrected on
      // 2026-09-23 by a live read-only check: public.jobs DOES exist and is the
      // table getJobs() reads (now scoped to deleted_at IS NULL);
      // public.transport_jobs still does not exist. Runtime behaviour is
      // unchanged — an explicit unavailable state, never a fabricated or
      // silently-empty one. (Its DTO still carries the legacy transport_jobs
      // shape, so wiring it is a separate, owner-approved change.)
      return { available: false, totalCount: 0, items: [] };
    },

    async getWorkflowSummary(): Promise<WorkflowSummaryDTO> {
      const scope = await requireGatewayAuth();
      const orders = await deps.getTransactions(scope);
      return {
        items: orders.map((o) => {
          const workflow = deps.getWorkflow(o.tx_type);
          const step = workflow.steps.find((s) => s.event === o.state);
          return {
            orderId: o.id,
            orderNo: o.title,
            txType: workflow.label,
            stepLabel: step?.label ?? o.state,
            isFinal: deps.isFinalEvent(workflow, o.state),
            isPending: deps.isPendingEvent(workflow, o.state),
          };
        }),
      };
    },
  };
}

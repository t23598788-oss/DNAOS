# DNA OS — Foundational Architecture Design

**Date:** 2026-12-09
**Status:** DESIGN ONLY — no code, database, account permission, or production change was made.
**Base evidence:** `audits/ARCHITECTURE_BOUNDARY_MAP_2026-12-09.md` (boundary map) + live schema probe + source code + `registry/*.json`.

**Design directive:** Move from "authorization by Admin position" to infrastructure that coordinates **human identity, duty, ownership, agreement, and delegated authority**. Do not patch individual failing tests. Preserve existing data and capabilities.

---

## 0. Evidence base (verified 2026-12-09)

### 0.1 Database tables that EXIST
`profiles`, `organizations(id,name,created_at,created_by)`, `org_members(organization_id,user_id,role,created_at)`, `api_tokens`, `audit_logs`, `companies` (86 rows), `invoices` (6), `partners`, `customer_sites` (5), `customer_orders`, `material_types` (11), `pit_profiles` (84), `app_configs(title,data,updated_at)`, `business_events` (255), `payment_allocations` (4), `company_expenses` (149), `receipt_documents` (494), `bank_statement_transactions` (115), `jobs`, `parties` (exists, empty).

### 0.2 Database tables that DO NOT EXIST (PGRST205)
`authority_grants`, `scoped_grants`, `device_commands`, `device_registry`, `documents`, `debt_trackings`, `agreements`, `contracts`, `delegations`, `consents`, `disclosures`, `responsibilities`, `relationships`, `company_contacts`, `partner_contracts`, `capability_grants`, `authority_requests`, `delegation_requests`, `session_proposals`, `workflows`.

### 0.3 Registry / source evidence used
- `registry/CONSTITUTION.json` — amendment policy, architecture principles, iron rules.
- `registry/permissions.json` — role tiers, route/API access, capability access.
- `registry/owner-context.json` — owner identity and design rules.
- `core/identity/identity.ts`, `core/auth/session.ts`, `core/auth/requireAuth.ts`.
- `core/authority/data-scope.ts`, `core/authority/resolve.ts`, `core/authority/rights.ts`, `core/authority/data-scope-context.ts`.
- `engines/authority/load.ts`, `engines/authority/session-scope.ts`.
- `core/policy/scope.ts`.
- `services/supabase/api-tokens.ts`, `app/api/v1/query/route.ts`.
- `supabase/migrations/20260926000001_tool_scope_and_commands.sql` (scoped_grants/device_commands declared, not applied).
- `supabase/migrations/20261025000002_authority_grants_proposal.sql` (authority_grants declared, not applied).
- `dna-os-mcp-server/src/*` (external integration).
- `core/executor/audit.ts`, `core/runtime/trace.ts`, `registry/VALIDATION_RESULTS.json`.

---

## 1. The Long-Term Architecture Contract

The contract is stated as **invariants**, not as features. Any future implementation must satisfy every invariant; a failure is a design defect, not a permission bug to patch.

### 1.1 Human Identity & Responsibility
**Contract**
- One human = one canonical `profiles` row, resolved by auth user id only.
- A human has **responsibilities** (declared duties) separate from **roles** (coarse access tiers).
- Responsibility is evidence: who is accountable for a decision, not merely what they can click.

**Invariants**
- I1.1 No session may resolve to another human's profile by email or any claim.
- I1.2 Every authorization decision names a canonical `profileId`.
- I1.3 A role alone never proves responsibility for a resource.

**Existing**
- `core/identity/identity.ts` — `resolveIdentityContext` by auth id only (P0 closure), `resolveActorProfileId`.
- `profiles` table; `registry/owner-context.json` owner identity.

**Reusable**
- `IdentityContext`, `LinkedIdentity`, `isConfirmedEmail`, `resolveActorProfileId`.

**Conflict**
- `org_members` is keyed by `user_id` (auth id) in `getAuthedUser`, while `org-context` route resolves by canonical profile id (`resolveActorProfileId`). Two different keys for "the same human".
- Roles (`profiles.role`) and org roles (`org_members.role`) both act as authority, with no separate responsibility record.

**Missing**
- A responsibility model (duty register) distinct from role; no `responsibilities` table or registry.

---

### 1.2 Account & Resource Ownership
**Contract**
- Every business resource has an explicit owner: a `profileId` or an `organizationId`.
- Ownership is the primary proof for read/write; role is never a substitute.

**Invariants**
- I2.1 Reads/writes of another party's resource require ownership, agreement, or delegation.
- I2.2 A platform operator may read for operation but is not the owner and gets no transaction right.
- I2.3 Unattributed records are platform-only, never implicitly tenant-owned.

**Existing**
- `core/authority/resolve.ts` — R1–R5; `OWNER_ACTIONS`; `ROLE_IS_NOT_AUTHORITY`.
- `core/authority/rights.ts` — `owns()`, `resolveTransactionRight` (`PLATFORM_IS_NOT_TRANSACTOR`).
- `engines/authority/load.ts#loadResourceOrganizationId` (company/site/transaction).
- `pit_profiles.user_id` as explicit owner.

**Reusable**
- `ResourceRef`, `AuthorityDecision`, `authorityEvidence`, `scopeCoversOrganization`.

**Conflict**
- `super_admin` gets platform read scope in `data-scope.ts` while `resolveAuthority` denies role-only actions — read and write disagree on platform meaning.
- `pit` has no organization column; ownership falls back to `user_id` only.
- `companies` has `organization_id` but 86 companies include `NULL` org rows.

**Missing**
- Uniform ownership columns across resource tables; ownership backfill registry; explicit `resource_owner` model.

---

### 1.3 Business Relationship & Agreement
**Contract**
- Relationships between parties are explicit records: who, in what role, under what terms, for what validity window, with what confidentiality.
- Authority derived from an agreement is a **delegation** (see 1.4), not an assumption.

**Invariants**
- I3.1 No business authority is inferred from a name, a first link, or a display name.
- I3.2 An agreement has a party set, scope, terms, validity, and acceptance evidence.
- I3.3 Ending/expiring an agreement removes the derived authority immediately.

**Existing**
- `parties` table exists (empty); `companies` (86), `partners`, `jobs` (engagement with `partner_id`).
- Document types in command registry: quotation / BOQ / PO / DO / invoice / receipt.
- `registry/owner-context.json` declares the owning business entity.

**Reusable**
- `companies`/`partners` as party records; `jobs` as an engagement; document types as agreement artefacts.

**Conflict**
- `documents`, `partner_contracts`, `company_contacts` tables are missing — agreements have no home.
- `parties` exists but has no defined columns in the applied schema (probe returned no columns).

**Missing**
- Agreement/contract entity, party-role model, terms, validity, acceptance, confidentiality scope.

---

### 1.4 Delegated Authority
**Contract**
- Delegation is explicit, scoped (subject × resource × action), time-bound, revocable, and records the grantor.
- No delegation is implied by role, org membership, or employment.

**Invariants**
- I4.1 A grant row is the only proof of delegated authority.
- I4.2 Missing/expired/revoked grant = DENY (fail-closed).
- I4.3 The grantor must be a real human/account authorized to grant; AI/external principals never grant.
- I4.4 Organization scope on a grant must match both the resource and the subject's actual membership.

**Existing**
- `core/authority/resolve.ts#ScopeGrant` + `resolveAuthority` grant loop (R4).
- `supabase/migrations/20261025000002_authority_grants_proposal.sql` — full table design.
- `supabase/migrations/20260926000001_tool_scope_and_commands.sql` — `scoped_grants`.
- `core/policy/scope.ts#evaluateScope` — deny-by-default grant evaluation.
- `engines/authority/load.ts#loadScopeGrants` — reads `authority_grants`.
- `app/api/admin/devices/grants/route.ts` — grant create/revoke over `scoped_grants`.

**Reusable**
- Pure resolvers, migration definitions, `evaluateScope`, `resourceMatches`, evidence shapes.

**Conflict**
- Two competing grant models: `authority_grants` (authority resolver, action vocabulary `price.write/...`) and `scoped_grants` (tool-scope policy, action vocabulary `read/write/run/...`). Neither table is applied.
- `app/api/admin/devices/grants` writes `scoped_grants`, which does not exist — the route is non-functional.
- `loadScopeGrants` reads `authority_grants`, which does not exist — delegation always returns `[]`.

**Missing**
- Applied grant table; canonical single grant vocabulary; grant issuance for `authority_grants`; delegation request/approval flow; revocation audit.

---

### 1.5 Confidentiality & Disclosure Policy
**Contract**
- Four separate rights that must never collapse into one "can read" flag:
  - `record.read.internal`
  - `directory.discover`
  - `price.publish`
  - `transaction.create`
- Disclosure outside the tenant requires explicit owner acceptance; discovery shows public fields only.

**Invariants**
- I5.1 Internal read does not imply external discovery.
- I5.2 Discovery does not imply contact or financial fields.
- I5.3 Price publication requires ownership/verification, never internal read.
- I5.4 Disclosure is revocable and recorded.

**Existing**
- `core/authority/rights.ts` — all four rights, `discoverable` and `ownerVerified` flags, `rightEvidence`.
- `core/authority/data-scope.ts` — internal read scope only.

**Reusable**
- `resolveDataRight`, `RightResource`, `RightDecision`.

**Conflict**
- Rights are pure functions but are **not called** by the dispatcher or gateway; no enforcement path.
- No DB columns for `discoverable`/`ownerVerified` on `companies`/`pit_profiles`; the flags have no storage.

**Missing**
- Disclosure/consent records, field-level redaction, public-field projection, revocation of disclosure.

---

### 1.6 Control Plane / Data Plane Isolation
**Contract**
- Control Plane = develop/administer infrastructure; no implicit access to user confidential data.
- Data Plane = operate business data by account/ownership/resource.
- The two planes have separate authorities; neither implies the other.

**Invariants**
- I6.1 Holding a control-plane capability never grants data-plane read/write.
- I6.2 Holding data-plane ownership never grants control-plane administration.
- I6.3 Platform operations that must read data are recorded as explicit operator access, not ownership.

**Existing**
- `/api/admin/*` guarded by `requireAuth(ADMIN_TIER)`; `registry/permissions.json` tiers.
- `core/authority/data-scope.ts` separate read scope.
- `app/admin/*` UI.

**Reusable**
- `requireAuth`, `ADMIN_TIER`, permissions registry, data-scope.

**Conflict**
- `core/auth/session.ts` maps org `owner`/`admin` → app `admin`, so a tenant org owner reaches `/api/admin/*` control-plane routes. This is the core "Admin position" flaw the directive targets.
- The same `admin`/`employee` role both administers infrastructure and reads business data; no plane separation in the registry.

**Missing**
- Separate control-plane capability/identity; plane-aware registry entries; operator-access audit.

---

### 1.7 External System Identity & Integration
**Contract**
- External systems (MCP clients, programs, devices, services) are **principals**, distinct from humans.
- Each external principal has its own identity, scoped capabilities, and an explicit integration agreement.
- An external principal never inherits a human's full authority.

**Invariants**
- I7.1 A token resolves to a principal and its granted scopes, not to a human's role.
- I7.2 Capabilities are explicit and enumerated; unknown scope = DENY.
- I7.3 Device/service registration is explicit and revocable.
- I7.4 External principals cannot grant authority.

**Existing**
- `api_tokens` + `services/supabase/api-tokens.ts` (validate/revoke/scopes).
- `dna-os-mcp-server/` (token-gated, passes `X-DNA-Token`).
- `app/api/v1/query/route.ts` gateway.
- `core/connector-loader.ts`, `engines/connectors/*`, `app/api/connectors/*`, `core/auth/oauthState.ts`, `core/webhook-signature.ts`.

**Reusable**
- `api_tokens`, `ALLOWED_API_TOKEN_SCOPES`, MCP server, connector lifecycle.

**Conflict**
- A token is keyed by `user_email`, conflating external principal with a human account.
- Token issuance requires a human admin session (`/api/admin/api-tokens`), so the external principal cannot exist independently.
- `machine:status` was added in code only (no migration/registry), creating a scope not backed by schema.
- `device_registry`/`device_commands` missing → device identity unenforceable.

**Missing**
- External principal entity (distinct from human email); integration agreement; device/service registry; scope registry as data.

---

### 1.8 Execution & Accountability
**Contract**
- Every execution names: the accountable principal, the purpose, the authorization decision, and the trace.
- Execution cannot exceed the decision that authorized it.

**Invariants**
- I8.1 Dispatcher/executor receives a resolved decision, not a role.
- I8.2 A command without a verified decision for its resource is denied.
- I8.3 Human confirmation is required where the registry declares it.
- I8.4 Machine control requires an explicit capability, not org role.

**Existing**
- `engines/validation/dispatcher.ts` — registry validation, `requires_confirmation`, tenant-scope gate, `emitExecutionEvent`.
- `core/executor/engine.ts`, workflow registry.
- `registry/command-registry.json`, `registry/EXECUTION_CONTRACT.json`.

**Reusable**
- `DispatchResult`, `requires_confirmation`, `emitExecutionEvent`, command/capability registries.

**Conflict**
- `dispatch` has no actor parameter; it reads a request-scoped `DataScope` but not a decision.
- `computer.system.status` uses a no-op driver; execution proof is partial.
- Workflow step aliases and unimplemented commands remain.

**Missing**
- Decision object carried into execution; execution record linking decision id; actor propagation.

---

### 1.9 Audit & Data Provenance
**Contract**
- Every authorization decision and execution is appended to a persistent, verifiable log: actor, principal type, resource, action, decision, reason, trace id, timestamp.
- Provenance is queryable end-to-end: request → decision → execution → result.

**Invariants**
- I9.1 Audit is append-only; no update/delete of decision records.
- I9.2 Every decision has a stable trace id propagated to execution and response.
- I9.3 Missing audit = incomplete operation (not silently allowed).

**Existing**
- `request_id` (UUID) per `/api/v1/query`, returned in success and error.
- `core/runtime/trace.ts#emitExecutionEvent` (tool.selected, reader.started/completed).
- `audit_logs` (9059 rows) written by a few routes.
- `registry/VALIDATION_RESULTS.json` (manual evidence log).
- `core/executor/audit.ts` (in-memory, volatile).

**Reusable**
- `trace.registry.json` schema, `audit_logs`, `request_id`, event shapes.

**Conflict**
- `core/executor/audit.ts` is in-memory (max 500, lost on restart).
- `VALIDATION_RESULTS` is appended manually; `scripts/record-validation.ts` cannot run (`__dirname` ESM).
- No persistent record of authorization decisions; only some routes write `audit_logs`.

**Missing**
- Persistent decision/authorization log; provenance chain; trace store; tamper evidence.

---

## 2. Consolidated classification

| Contract domain | Existing | Reusable | Conflicting | Missing |
|---|---|---|---|---|
| 1 Human Identity & Responsibility | identity.ts, profiles, owner-context | IdentityContext, resolveActorProfileId | auth-id vs profile-id keying; role=responsibility conflation | responsibility/duty register |
| 2 Account & Resource Ownership | resolve.ts R1–R5, rights.ts owns, pit user_id | ResourceRef, authorityEvidence | platform read vs no platform write; pit no org column | uniform ownership model + backfill |
| 3 Business Relationship & Agreement | parties (empty), companies, partners, jobs | party/engagement records, doc types | documents/partner_contracts missing | agreement entity, terms, acceptance |
| 4 Delegated Authority | resolve.ts grant loop, 2 migrations, evaluateScope | pure resolvers, migration SQL | two incompatible grant models, both unapplied | applied table, single vocabulary, issuance/approval |
| 5 Confidentiality & Disclosure | rights.ts four rights | resolveDataRight, rightEvidence | not enforced; no storage for flags | disclosure/consent records, field redaction |
| 6 Control Plane / Data Plane | admin routes, data-scope | requireAuth, permissions registry | org owner→admin; planes share role | separate control-plane authority |
| 7 External System Identity | api_tokens, MCP, connectors | api-tokens service, connector lifecycle | token keyed by human email; code-only scope; device tables missing | external principal, integration agreement, device registry |
| 8 Execution & Accountability | dispatcher, executor, command registry | DispatchResult, requires_confirmation, trace events | no actor/decision param; no-op driver | decision-carrying execution record |
| 9 Audit & Data Provenance | request_id, audit_logs, registry | trace schema, audit_logs | in-memory audit; manual validation log | persistent decision log, provenance chain |

---

## 3. Target Architecture

### 3.1 Layer model (conceptual, not yet implemented)

```
┌──────────────────────────────────────────────────────────────┐
│ 9. Audit & Provenance  (append-only; every layer emits)       │
├──────────────────────────────────────────────────────────────┤
│ 8. Execution & Accountability  (decision-carrying gateway)    │
├──────────────────────────────────────────────────────────────┤
│ 5. Disclosure Policy    │ 6. Plane Isolation                 │
├──────────────────────────────────────────────────────────────┤
│ 4. Authority Engine: ownership • delegation • rights (pure)   │
├──────────────────────────────────────────────────────────────┤
│ 3. Relationship & Agreement Graph (parties, terms, validity)  │
├──────────────────────────────────────────────────────────────┤
│ 2. Account & Resource Ownership (explicit owner per resource) │
├──────────────────────────────────────────────────────────────┤
│ 1. Identity Core: Human (profiles) + External Principal       │
└──────────────────────────────────────────────────────────────┘
```

### 3.2 Canonical decision flow (one path for every request)

```
Request
  → Principal resolution        (human profile | external principal; never by email claim)
  → Account / relationship      (which account, which org memberships, which agreements)
  → Resource ownership          (explicit ownerProfileId / organizationId from DB)
  → Capability / right          (control-plane capability | data-plane right)
  → Delegation check            (live, scoped, unrevoked grant)
  → Disclosure check            (field set: internal | public | none)
  → Decision {allow, reason, fields, via, grantId}
  → Execution with decision id  (dispatcher receives the decision, not a role)
  → Audit append                (principal, resource, action, decision, trace)
```

**One decision object** is the single input to execution. No layer may recompute a wider decision.

### 3.3 Principal model

- `HumanPrincipal` = canonical `profiles.id`.
- `ExternalPrincipal` = a distinct entity (service/device/tool) with its own id, scopes, integration agreement, and revocability.
- A token belongs to a principal, not to a human email. A human may own/authorize a principal; the principal does not inherit the human's full authority.

### 3.4 Authority model

- **Ownership**: explicit owner columns (profile/org) per resource.
- **Agreement**: party set + terms + validity + acceptance; may produce delegations.
- **Delegation**: one grant model, one action vocabulary, time-bound, revocable, grantor recorded.
- **Responsibility**: declared duty (accountable human) separate from role; role is only a coarse filter for UI/navigation.

### 3.5 Plane model

- **Control Plane authority**: infrastructure capabilities (deploy, migration, backup, device provisioning). Held by explicit control-plane responsibility.
- **Data Plane authority**: business rights (internal read, discovery, price, transaction). Held by ownership, agreement, delegation.
- Cross-plane access is an explicit, audited operator action — never implicit.

### 3.6 Audit model

- Append-only decision log (one row per decision) + execution log (one row per execution) linked by `trace_id` and `decision_id`.
- Every layer emits; missing emission is a defect.
- `VALIDATION_RESULTS.json` remains the test-evidence ledger, but PASS requires a real trace id backed by the decision/execution log.

---

## 4. Migration Roadmap (additive, data-preserving)

> Every phase is additive and reversible. No phase deletes existing data or changes existing role values. Enforcement is turned on only after the data exists and is backfilled.

### Phase 0 — Freeze & Baseline (no change)
- Freeze ad-hoc authorization patches. Baseline the current schema, registries, and `audit_logs`.
- Output: signed baseline snapshot + decision inventory.

### Phase 1 — Identity Key Canonicalization
- Define one key for "human" (canonical `profiles.id`) used by every membership/ownership read.
- Add read-only adapters that accept both auth id and profile id during transition (no schema change yet).
- Backfill report: which `org_members.user_id` values equal a profile id.
- **Preserves** all existing accounts; no role change.

### Phase 2 — Delegation Foundation
- Choose ONE grant model (recommend `authority_grants`, since `resolveAuthority` already consumes it) and one action vocabulary.
- Apply the chosen migration after owner review; map `scoped_grants` usages or retire the unused tool-scope path.
- Backfill: no existing grants to migrate (tables empty).
- Add grant issuance/revocation routes bound to explicit responsibility.
- **Preserves** existing ownership behavior; delegation only widens where a grant exists.

### Phase 3 — Ownership & Relationship Model
- Add explicit owner columns to resource tables lacking them (additive, nullable first).
- Introduce agreement/party model (`parties` columns, agreements) additively.
- Backfill owners from existing `pit_profiles.user_id`, `companies.organization_id`, `jobs.partner_id`.
- **Preserves** existing records; `NULL` remains platform-only.

### Phase 4 — Plane Separation
- Introduce control-plane capability distinct from data-plane role; no change to `profiles.role` values.
- Move `/api/admin/*` data reads behind explicit operator-access decisions.
- Registry gains plane-aware entries.
- **Preserves** admin UI capability; only makes cross-plane access explicit/audited.

### Phase 5 — External Principal & Device Identity
- Introduce external principal entity and integration agreement (additive).
- Apply device registry/commands migrations if the device capability is retained; otherwise remove code references.
- Move scopes from code constants to a data registry.
- **Preserves** existing tokens by mapping them to principals.

### Phase 6 — Decision-Carrying Execution
- Dispatcher accepts a resolved decision; executor records decision id.
- Remove role/scope recomputation inside execution.
- **Preserves** command registry and workflow behavior.

### Phase 7 — Persistent Audit & Provenance
- Write every decision and execution to append-only tables; link `trace_id`.
- Replace in-memory audit and manual PASS claims with trace-backed evidence.
- **Preserves** existing `audit_logs`.

### Phase 8 — Enforcement & Retirement
- Turn on enforcement layer by layer (ownership → delegation → disclosure → planes).
- Retire role-only checks (`profiles.role` in admin tier for data, org-role elevation for control plane) only after the decision path covers them.
- **Preserves** all data and user-facing capabilities.

---

## 5. Non-goals / prohibitions for this design round

- No source code edits.
- No database/schema changes.
- No account/role/permission changes.
- No production change.
- No test-specific shortcut to force a PASS.
- No new parallel authentication or authorization system; the target reuses `core/identity`, `core/authority`, `core/policy`, `api_tokens`, and existing registries.

---

## 6. Open decisions for the owner

1. **Grant model**: adopt `authority_grants` as canonical and retire `scoped_grants`, or merge vocabularies?
2. **Plane authority**: should org `owner`/`admin` ever reach control-plane routes, or only explicit control-plane responsibility?
3. **External principals**: keep tokens bound to human email for now, or introduce a distinct principal entity?
4. **Disclosure**: which fields are public for `companies`/`pit_profiles`, and who can approve disclosure?
5. **Agreement scope**: is the first agreement type a supply/price agreement, a service job, or a partner contract?
6. **Audit retention**: append-only DB table vs external immutable store?

---

*Design-only document. No code, schema, role, or production change was made.*

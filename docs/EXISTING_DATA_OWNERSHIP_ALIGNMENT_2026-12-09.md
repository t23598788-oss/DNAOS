# DNA OS — Existing Data Ownership Alignment

**Date:** 2026-12-09
**Mode:** READ-ONLY investigation. No table created, no column added, no schema change, no role change, no data updated, no production change.
**Goal:** Align existing Supabase data to the real authenticated account that owns it, using only existing columns and foreign keys.
**Governing architecture:** the 9-layer Foundational Architecture Contract (`docs/FOUNDATIONAL_ARCHITECTURE_2026-12-09.md`) — this round is an ownership-alignment audit, not a schema expansion.

---

## 1. Method and starting point

Read-only probes through the service client (no writes) against the live database, plus source inspection of the Workspace and Gateway read paths.

**Authenticated account chain (verified):**

| Element | Value |
|---|---|
| Auth User ID | `33a80907-9112-43a4-b7d6-555830b5beb2` |
| Profile ID | `33a80907-9112-43a4-b7d6-555830b5beb2` (identical) |
| Email | `t23598788@gmail.com` |
| Profile role | `customer` |
| Organization | `1f52520a-39fa-448f-8455-9ee4c72b00b0` ("สำนักงานใหญ่") |
| Org membership | role `owner`, `org_members.user_id` = same auth id |
| Second member | `dnaos.tech@gmail.com` (`c8cf2d52-…`), role `admin`, same org |

**Key fact:** in the current dataset **Auth ID = Profile ID** for all 3 accounts (`profiles` has exactly 3 rows and `org_members.user_id` matches). The "auth-id vs profile-id" divergence described in the boundary map is currently only theoretical; the ownership audit can use the auth id directly.

---

## 2. Ownership matrix by domain

Counts are exact (read-only). "Owner axis" is the column that currently proves ownership.

### 2.1 Business / partners

| Table | Rows | Owner axis | Status |
|---|---|---|---|
| `companies` | 86 | `owner_user_id` = owner (86/86) | **Correct owner via `owner_user_id`; `organization_id` NULL (86/86)** |
| `business_events` | 255 | `partner_id` → `companies.id` (233), NULL (22) | Correct when partner set; 22 unlinked |
| `partners` | 0 | — | Empty |
| `parties` | exists, empty | — | No data |

### 2.2 Documents

| Table | Rows | Owner axis | Status |
|---|---|---|---|
| `invoices` | 6 | `owner_user_id` = owner (6/6); `customer_company_id` → 2 owned companies | Correct |
| `invoice_items` | 18 | `invoice_id` → `invoices.id` | Correct by FK |
| `standalone_documents` | 6 | `owner_user_id` = owner (6/6); `customer_company_id` all resolve to companies | Correct |
| `standalone_document_items` | 1 | `document_id` → `standalone_documents.id` | Correct by FK |
| `document_versions` | 12 | `invoice_id` / `standalone_document_id` | Correct by FK |
| `document_artifacts` | 10 | `document_version_id` | Correct by FK |
| `document_groups` | 2 | `customer_company_id` → companies | Correct by FK |
| `receipt_documents` | 494 | `customer_company_id` (12 set, 482 NULL); `confirmed_by` (3 set) | Mostly **unlinked** |

### 2.3 Finance

| Table | Rows | Owner axis | Status |
|---|---|---|---|
| `payment_allocations` | 4 | `invoice_id` → invoices | Correct by FK (verify each) |
| `company_expenses` | 149 | `submitted_by_line_user_id` (4 set, 145 NULL) | Mostly **unlinked**; no account FK |
| `bank_notifications` | 1122 | `organization_id` NULL (1122/1122) | **Unlinked**; could derive via `matched_receipt_document_id` |
| `bank_statement_transactions` | 115 | `organization_id` = org (115/115) | Correct org link |
| `debt_events` | 22 | `customer_company_id` → companies | Correct by FK |
| `debt_snapshots` | 11 | `customer_company_id` → companies | Correct by FK |
| `partner_payable_requests` | 1 | `partner_company_id` | Needs check |

### 2.4 Resources / transport / operations

| Table | Rows | Owner axis | Status |
|---|---|---|---|
| `customer_sites` | 5 | `customer_company_id` → companies | Correct by FK |
| `projects` | 3 | `customer_company_id`, `customer_site_id` | Correct by FK |
| `jobs` | 18 | `created_by` (17 set, 1 NULL); `partner_id` NULL (18) | **Incorrectly referenced**: all 5 `created_by` ids are dangling (not in `profiles` or `auth.users`) |
| `pit_profiles` | 84 | `user_id` (13 set, 71 NULL) | **Incorrectly referenced**: all 4 distinct `user_id` are dangling; `owner_type` = LINE_OWNER (76) / ADMIN_MANAGED (8) |
| `pit_materials` | 36 | `pit_profile_id` | Correct by FK (but parent ownership unverifiable) |
| `line_events` | 959 | `line_user_id` | Unverifiable as account; LINE ids |
| `conversations` | 17 | `owner_user_id` (1 set, 16 NULL) | Mostly **unlinked** |
| `messages` | 961 | `conversation_id` | Correct by FK if conversation owned |
| `message_attachments` | 84 | `message_id` | Correct by FK if conversation owned |
| `ai_tasks` | 437 | `owner_user_id` | Needs distribution check |
| `audit_logs` | 9059 | `actor_user_id` (12 set, 9047 NULL) | Mostly **unlinked** |

### 2.5 What is NOT a table
`documents`, `debt_trackings`, `authority_grants`, `scoped_grants`, `device_*`, `agreements`, etc. do not exist in this database (PGRST205). No linking can target them.

---

## 3. Classification

### 3.1 Correctly owned (owner column or FK proves the account)
- `companies` — 86/86 via `owner_user_id` = owner auth id (but org column NULL).
- `invoices` — 6/6 via `owner_user_id`; children via FK.
- `standalone_documents` — 6/6 via `owner_user_id`; children via FK.
- `customer_sites`, `projects`, `document_groups`, `debt_events`, `debt_snapshots`, `invoice_items`, `document_versions`, `document_artifacts` — resolve transitively through owned companies/documents.
- `bank_statement_transactions` — 115/115 via `organization_id`.

### 3.2 Unlinked (owner exists but not connected to the account/org)
- `companies.organization_id` — NULL for all 86; the org cannot see them.
- `receipt_documents.customer_company_id` — 482/494 NULL.
- `company_expenses` — 145/149 have no submitter.
- `bank_notifications.organization_id` — 1122/1122 NULL.
- `conversations.owner_user_id` — 16/17 NULL.
- `business_events.partner_id` — 22/255 NULL; `transaction_id` — 255/255 NULL.
- `audit_logs.actor_user_id` — 9047/9059 NULL.

### 3.3 Incorrectly referenced (dangling evidence)
- `jobs.created_by` — all 5 distinct ids are **not** in `profiles` or `auth.users`:
  `284a2268…`, `f27a3fcc…`, `3357ddc8…`, `26d52649…`, `0a0e8612…`.
- `pit_profiles.user_id` — all 4 distinct ids are **not** in `profiles` or `auth.users`:
  `f27a3fcc…`, `284a2268…`, `5004cf38…`, `3357ddc8…`.
  These look like deleted LINE-era auth users; they cannot be resolved without an external mapping.

### 3.4 Unverifiable owner
- `pit_profiles` — 71/84 `user_id` NULL, `owner_type=LINE_OWNER` (76); no account proof.
- `company_expenses` — 145/149 no submitter.
- `bank_notifications` — no org, and matched receipt may be NULL.
- `receipt_documents` — 482/494 no company and only 3 `payment_verified=true`.
- `line_events` — `line_user_id` are LINE ids, not accounts.
- `business_events` with `partner_id` NULL and `transaction_id` NULL.

---

## 4. ID linkage plan (existing columns / FKs only)

> **No schema change.** Every step uses an existing column or FK. Steps are ordered read-only → approved backfill. Nothing below is executed in this round.

### Step A — Verify identity equivalence (done, read-only)
- `profiles.id` = `auth.users.id` for all 3 accounts.
- `org_members.user_id` = auth id for both members.
- Conclusion: `owner_user_id` / `created_by` / `user_id` can be compared to the authenticated auth id directly in this dataset.

### Step B — Link companies to the organization (data backfill, later approval)
- Source: `org_members` (user_id → organization_id).
- Rule: for each `companies.owner_user_id` that is a member of exactly one org, set `companies.organization_id` to that org.
- Guard: only when `owner_user_id` is non-null and resolves to a real profile; never infer from name/line id.
- Effect: the org-based DataScope would then see these companies. No role change.

### Step C — Resolve documents/finance through existing FKs
- `receipt_documents` → `customer_company_id` already links 12; the 482 NULL rows can only be resolved via `line_event_id` → `line_events` → channel ownership, or `matched_receipt_document_id` reverse; if neither exists, remain **unverifiable** (do not assign).
- `company_expenses` → `receipt_document_id` → `receipt_documents.customer_company_id` → company owner. Rows without a receipt stay unverifiable.
- `bank_notifications` → `matched_receipt_document_id` → receipt → company → org; rows without a match stay unverifiable.
- `payment_allocations` → invoice → company → owner.

### Step D — Business events / partners
- `business_events.partner_id` already points to `companies` (all 8 distinct ids exist). Ownership derives from the partner company owner.
- `transaction_id` is NULL for all 255; leave as-is (no new column).

### Step E — Jobs
- `jobs` has no account owner column and `created_by` is dangling. Existing FKs: `pit_profile_id` (parent `user_id` dangling) and `partner_id` (all NULL).
- **No reliable account link exists today.** Classify jobs as unverifiable until an approved mapping from the dangling ids is supplied by the owner. Do not reassign to the current account by default.

### Step F — Pit profiles
- `user_id` dangling; `owner_type=LINE_OWNER`. Existing `line_user_id` can be matched to `line_events.line_user_id` but that is a LINE identity, not an account.
- **Unverifiable** without an owner-approved LINE→account mapping. Do not bulk-assign.

### Step G — Conversations / messages / attachments
- `conversations.owner_user_id` (1 set) is the owner axis; the 16 NULL rows can be linked only via `external_account_id` → owned LINE channel (if a channel ownership record exists). Otherwise unverifiable.

### Step H — Audit
- `audit_logs.actor_user_id` mostly NULL; cannot be backfilled from nothing. Leave as historical.

---

## 5. Permission verification — real account vs admin role

**Observed design (source):**
- `core/auth/session.ts` maps org `owner`/`admin` → app `admin`. The authenticated owner therefore gets `ADMIN_TIER` at `/api/admin/*` purely from org membership, even though `profiles.role = customer`.
- Gateway `/api/v1/query` now admits the token via `resolveApiTokenCallerAuthorization` (profile admin-tier **or** org membership admin-tier), then applies DataScope.
- Gateway DataScope is **organization-based** (`resolveTokenDataScope` → `org_members`).

**Result of testing through the real account (owner token, existing Gateway):**
| Command | Result | Why |
|---|---|---|
| `computer.system.status` | `ok:true` | machine capability + account authority |
| `debt.list` | `ok:true`, **0 rows** | org scope; no company has `organization_id` |
| `partner.list` | `ok:true`, **0 rows** | same |
| `invoice.list` | `ok:true`, **0 rows** | same |
| `document.list` | `ok:true`, **0 rows** | same |

**Critical finding:** the owner has 86 owned companies, 6 invoices, 6 standalone documents, but the Gateway returns **zero** because ownership is stored in `owner_user_id`, while the Gateway scope only reads `organization_id` (all NULL). The Workspace account-data route, by contrast, reads `owner_user_id` (`app/api/workspace/account-data/route.ts`: companies/invoices/standalone filtered by `owner_user_id = auth.id`), so it would show the owner's data. **Workspace and Gateway disagree on the ownership axis.**

**Permission through real account, not admin role:** the owner is authenticated as `customer` yet reaches admin-tier because of `org_members.role=owner`. That is the org-role elevation the architecture contract flags; it is not a real account-level permission and must not be relied on.

**Workspace verification (read-only, source + data axes):**
- `account-data` uses `auth.id` → `owner_user_id` for companies/invoices/standalone; `conversations.owner_user_id`; `line_events` on owned channels; `receipt_documents` via owned line events.
- `recent` uses `getRecentAccountDocuments(account.id)` and `getJobs(..., {accountId})` — account-id based.
- These paths would surface the owner's documents/companies; the Gateway does not. This round did not perform a browser login; the Workspace result is established from its source and the same ownership columns, not from a live UI session.

---

## 6. Risks and guards

- **Do not bulk-assign to the current account.** 71 pit profiles, 145 expenses, 482 receipts, 1122 bank notifications have no proof. Assigning them would fabricate ownership.
- **Dangling ids are not accounts.** Never map `jobs.created_by` / `pit_profiles.user_id` to the owner without an owner-supplied mapping.
- **Backfilling `companies.organization_id` is a data change**, not a schema change, and must be approved; it would make the org scope see 86 companies and change Gateway results.
- **Org-role elevation is not permission.** Keep `profiles.role` unchanged; do not treat org membership as account authority for data.
- **Two ownership axes must converge:** `owner_user_id` (Workspace) and `organization_id` (Gateway/DataScope). The linking plan converges them without deleting either.

---

## 7. Phased execution plan (nothing executed now)

1. **Phase 0 (this round):** read-only inventory + classification (done).
2. **Phase 1:** owner approves the linking rules and the treat-as-unverifiable list.
3. **Phase 2:** read-only dry-run report of how many rows each rule would link (no writes).
4. **Phase 3:** approved backfill of `companies.organization_id` from `org_members` for provable owners only.
5. **Phase 4:** re-run Gateway and Workspace reads; confirm the same owned records appear in both.
6. **Phase 5:** only if the owner supplies a LINE/user mapping, resolve jobs and pit profiles; otherwise keep unverifiable.
7. **Phase 6:** align Gateway DataScope to honor `owner_user_id` (code change, separate approval) so both planes use one ownership contract.

---

## 8. Appendix — evidence summary

- Auth users: 3 (`209a…`, `33a8…`, `c8cf…`). Profiles: 3. Orgs: 1. Org members: 2 (owner + admin).
- Companies: 86 total, 86 `owner_user_id` set, 86 `organization_id` NULL.
- Invoices: 6, all `owner_user_id` = owner; companies `8650…` (4), `df8f…` (2).
- Standalone documents: 6, all owner; customer companies `ff7f…` (3), `8650…` (3).
- Receipts: 494; company set 12, NULL 482; `payment_verified=true` 3.
- Bank notifications: 1122; `organization_id` NULL 1122.
- Bank statement transactions: 115; org `1f52…` 115.
- Expenses: 149; submitter NULL 145.
- Jobs: 18; `created_by` dangling 17; `partner_id` NULL 18.
- Pit profiles: 84; `user_id` NULL 71; dangling 13; owner_type LINE_OWNER 76 / ADMIN_MANAGED 8.
- Business events: 255; partner set 233 (all resolve to companies); partner NULL 22; transaction NULL 255.
- Audit logs: 9059; actor NULL 9047; owner actor 2.
- Gateway: `debt.list`, `partner.list`, `invoice.list`, `document.list` all `ok:true` with **0 rows**.

*Read-only audit complete. No table, column, schema, role, data, or production change was made.*

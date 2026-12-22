# DBD Juristic Status Guard — Test Report (2026-12-16)

## Real registration numbers tested

| # | Registration number | Company (DBD) | DBD status text | deriveRegistrationStatus code | Guard result |
|---|---|---|---|---|---|
| 1 | 0405569002851 | บริษัท ดีเอ็นเอ โอเอส จำกัด (DNA OS CO., LTD.) | ยังดำเนินกิจการอยู่ | ACTIVE | ALLOWED (when other conditions pass) |
| 2 | 0102568000146 | ห้างหุ้นส่วนสามัญ ลักซ์ริกะ | เสร็จการชำระบัญชี | DISSOLVED | BLOCKED (422 BUSINESS_NOT_ACTIVE_FOR_TRANSACTIONS) |
| 3 | 0102569000166 | หส.อีเอ็นพี ซัพพลาย | เลิก | DISSOLVED | BLOCKED |
| 4 | 9999999999999 | (not found) | n/a (404) | n/a | BUSINESS_ENTITY_NOT_FOUND (404) |
| 5 | 123 (invalid) | n/a | n/a | n/a | INVALID_REGISTRATION_NUMBER (400) |

## Statuses not located as real numbers in this session

- ร้าง (abandoned) → deriveRegistrationStatus returns UNKNOWN (not ACTIVE) → BLOCKED
- อยู่ระหว่างชำระบัญชี (liquidating, text contains "ชำระบัญชี" but not "เสร็จการชำระบัญชี") → LIQUIDATING → BLOCKED
- ควบ (merged) → MERGED → BLOCKED
- ล้มละลาย / พิทักษ์ทรัพย์เด็ดขาด → UNKNOWN → BLOCKED
- ไม่ทราบ / API ไม่ตอบสนอง → UNKNOWN → BLOCKED (no default to ACTIVE)

## Verified (VERIFIED)

- Backend `linkBusinessCompany` rejects non-ACTIVE entities with 422 + status info (tested with dissolved fixture + real dissolved number).
- Backend `company-links` API route propagates status info (tested).
- Frontend BI screen disables link button + shows reason when status ≠ ACTIVE.
- Frontend Account Settings disables confirm + shows reason when status ≠ ACTIVE.
- API entity route exposes `registration_status_code` from `deriveRegistrationStatus` (real DBD code, no custom codes, no default ACTIVE).
- `deriveRegistrationStatus(null)` → UNKNOWN (not ACTIVE).
- Typecheck passes (`tsc --noEmit --skipLibCheck`).
- BI local DB tests: 15/15 pass; Account Settings: 5/5 pass.
- Port 3000 running (HTTP 200) for manual verification.

## Unverified (UNVERIFIED)

- Browser UI rendering of the new reason text (not visually inspected; user can test with numbers above on http://localhost:3000).
- Real numbers for "ร้าง", "ชำระบัญชี" in-progress, "ควบ", "ล้มละลาย" not located in DBD open data during this session; logic blocks them by code (all non-ACTIVE).
- CSS/layout unchanged (not reviewed visually).

## Notes

- No data or transaction history deleted.
- No DB schema changes.
- No Build/Commit/Push/Deploy performed.
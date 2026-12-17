# Gmail Workspace Plugin — การเชื่อมต่อ ขอบเขตข้อมูล และเส้นทางประมวลผล

**วันที่:** 2026-12-10 · **สถานะ:** พัฒนาเสร็จในเครื่อง (local) — ยังไม่ deploy, ไม่แก้ Production, ไม่สร้าง Connector/ฐานข้อมูลซ้ำ
**ขอบเขต:** เฉพาะปลั๊กอิน Gmail ภายใน Workspace ไม่ขยายไปยังปลั๊กอินอื่น

---

## 1. ภาพรวม

หน้าเดิม `/workspace/plugins` มีฟอร์มเชื่อมต่อของ LINE, Kob Chat, Facebook, TikTok แต่ **ไม่มี Gmail** ทั้งที่ระบบมี OAuth app (`connectors.gmail-285298`) และ Edge functions ที่อ่านอีเมลจริง (`bank-email-sync`, `subscription-email-sync`) อยู่แล้ว งานนี้จึงเพิ่ม "การตั้งค่า + คู่มือ + ปุ่มอนุญาต" ของ Gmail โดย**ใช้ OAuth engine และ Connector Lifecycle เดิมทั้งหมด** ไม่สร้างระบบที่สอง

## 2. ไฟล์ที่เพิ่ม/แก้

| ไฟล์ | บทบาท |
|---|---|
| `app/workspace/plugins/gmailSpecs.ts` (ใหม่) | ข้อมูลกลาง: ขอบเขต (scope), กลไกประมวลผล, Silo ปลายทาง, ความสามารถปลายน้ำ, คู่มือ 3 ขั้น, หมายเหตุ (ไม่มี credential) |
| `app/workspace/plugins/GmailConnectionForm.tsx` (ใหม่) | หน้าตั้งค่า Gmail: สถานะ/บัญชีที่ยืนยันแล้ว/ปุ่มอนุญาต/scope/processing/silo/downstream |
| `app/api/workspace/connections/gmail/route.ts` (ใหม่) | `GET` สถานะของบัญชีนี้ · `POST` เตรียม connector รายบัญชี (ถ้ามีแล้วใช้ตัวเดิม) และคืน `authorize_url` ของ OAuth เดิม |
| `app/api/connectors/oauth/authorize/[slug]/route.ts` (แก้) | สิทธิ์ = `ADMIN_TIER` **หรือ** เจ้าของ connector รายบัญชีนั้น + เก็บ `return` ไว้ในคุกกี้ `dna_oauth_return` (allowlist) |
| `app/api/connectors/oauth/callback/[slug]/route.ts` (แก้) | resolve connector จาก state cookie ที่ตรวจแล้ว + ตรวจ path ต้องตรง `redirect_uri` + ตรวจกรรมสิทธิ์ + ยืนยันตัวตนด้วย `users/me/profile` + ผูก `owner_user_id` + audit + กลับหน้าตั้งค่า |
| `core/auth/oauthState.ts` (เพิ่ม) | `OAUTH_RETURN_COOKIE`, `isAllowedOAuthReturnPath` (normalize + allowlist), `peekOAuthState` — **ไม่ได้แก้** `createOAuthState`/`verifyOAuthState`/TTL/nonce |
| `engines/connect/platformAccounts.ts` (เพิ่ม) | `getAccountOwningConnector`, `isConnectorOwnedByUser` — ตัวตัดสินกรรมสิทธิ์ตัวเดียว |
| `app/workspace/plugins/PluginsScreen.tsx` (แก้) | แสดง `GmailConnectionForm` เมื่อเลือกปลั๊กอิน gmail + เพิ่ม gmail ในชุดที่ตั้งค่าได้ |
| `app/workspace/plugins/page.tsx` (แก้) | การ์ด Gmail ใช้สถานะ connector ของ **บัญชีที่ลงชื่อ** (`connect_external_accounts.owner_user_id`) |
| `app/workspace/plugins/connectionGuides.ts` (แก้) | เพิ่ม `PLATFORM_CONNECTION_USE.gmail` (ขั้นตอน + การทำงานร่วมกับ DNA OS) |

## 3. ความปลอดภัย (ไม่ลดการตรวจเดิม)

- **OAuth state / nonce / session:** ยังใช้ `createOAuthState` + คุกกี้ httpOnly `dna_oauth_state` + `verifyOAuthState` (timing-safe, TTL 10 นาที, ใช้ครั้งเดียว) — ไม่แก้กลไก
- **สิทธิ์:** authorize และ callback ยอมรับ `ADMIN_TIER` (เดิม) หรือ **เจ้าของแถว Connect ที่ชี้ connector นั้น** (`credential_ref = connectors:<slug>:secret` และ `owner_user_id` = ผู้ใช้ที่ลงชื่อ) เท่านั้น — ไม่มีการลดชั้นสิทธิ์ และไม่ยกระดับ role
- **isolated ownership:** แถว Connect ที่เป็นของบัญชีอื่น → 403 ก่อนแตะ token; email ที่ผูกกับผู้ใช้คนอื่นแล้ว → ไม่ยึด (`EMAIL_LINKED_TO_ANOTHER_USER`); แถวที่ถือ connector โดยผู้อื่น → `ACCOUNT_OWNED_BY_ANOTHER_USER`
- **return path:** allowlist เฉพาะ `/workspace/plugins` และ normalize ก่อนตรวจ (`/workspace/plugins/../admin` ถูกปฏิเสธ) — กัน open redirect
- **secrets:** หน้าเว็บไม่รับ/ไม่แสดง token; `client_secret` **ไม่ถูกคัดลอก** ลง connector รายบัญชี — callback อ่านจาก OAuth app ผ่าน `config.app_connector_id`; audit ไม่เก็บ token ใด ๆ
- **ไม่แตะ Production:** ไม่ deploy, ไม่แก้ `.env`, ไม่แก้ connector เดิม (`gmail-285298` คงสภาพ)

## 4. ตัวตนบัญชี → Canonical User

หลังแลก token สำเร็จ ถ้า connector ประกาศ `config.identity_url` (= `https://www.googleapis.com/gmail/v1/users/me/profile`) ระบบจะ:

1. เรียก `users/me/profile` ด้วย access token ที่เพิ่งได้ → `emailAddress`
2. อัปเดตแถว `connect_external_accounts` ของ **ผู้ใช้ที่ลงชื่อ**: `external_account_id` = อีเมล, `label` = อีเมล, `config.identity_verified_at` / `identity_source` / `identity_email`
3. เขียน `audit_logs` (`entity_type=connector`, `action=oauth_identity_verified`, `actor_user_id`, evidence ไม่มี token)
4. เก็บ `owner_user_id` = `resolveActorProfileId(user)` (canonical profile id) → ความสัมพันธ์กับ Canonical User

ล้มเหลวกรณี identity ตอบไม่ผ่าน = ไม่บันทึกความสัมพันธ์ (fail closed) แต่ไม่ทำให้ token ที่ได้เสียหาย

## 5. ขอบเขตการรับข้อมูล

| รายการ | ค่า |
|---|---|
| scope | `https://www.googleapis.com/auth/gmail.readonly` (อ่านอย่างเดียว) |
| อ่านอะไร | หัวข้อ ผู้ส่ง ผู้รับ เนื้อความ ของข้อความที่ตรงเงื่อนไขผู้ส่ง (`from:kasikornbank.com`, รายชื่อผู้ให้บริการ SaaS 8 ราย) |
| ไม่ทำ | ไม่ส่ง ไม่ลบ ไม่แก้ไขอีเมล ไม่ขอ scope อื่น |

## 6. กลไกประมวลผล → Silo ปลายทาง

| ขั้น | กลไก (ของเดิม) | Silo |
|---|---|---|
| รับโทเค็น | `app/api/internal/gmail/token` + `supabase/functions/_shared/gmail-client.ts` (ผ่าน `requireConnector`) | — |
| อีเมลธนาคาร | `bank-email-sync` → `parseKBizEmail()` regex | `bank_notifications` (1,122 แถว) |
| ค่าบริการรายเดือน | `subscription-email-sync` (8 กฎ, regex-first) | `subscription_services` (825) → `company_expenses` (145) |
| ตัวตนบัญชี | `users/me/profile` ที่ callback | `connect_external_accounts.owner_user_id` + `audit_logs` |

**ความสามารถปลายน้ำ (ของจริงในโค้ด):** Payment Verification (Rule 115 ผ่าน `process-classified-image` / `receipt-reconcile-sweep`), ใบสั่งซื้อ→`business_events` transition + แจ้งลูกค้า LINE, `partner_payable_requests` (+`bank_email_verified`), รายงานการเงิน (`finance-summary`, `transaction-detail`, `accountFinance`)

## 7. ข้อจำกัดที่ยังจริง (ไม่ปิดบัง)

1. **การซิงก์อีเมลยังไม่แยกตามบัญชี** — Edge functions อ่านผ่าน connector ส่วนกลาง (`gmail-285298`) ตาม lifecycle เดิม; grant รายบัญชีที่เพิ่งบันทึกยังไม่มีผู้บริโภค (ต้องอนุมัติงานแยก)
2. **redirect_uri** ของ connector รายบัญชีใช้ path ที่ลงทะเบียนไว้กับ Google แล้ว (`/api/connectors/oauth/callback/gmail-285298`) และ callback resolve connector จาก state cookie ที่ตรวจแล้ว + ตรวจว่า path ตรงกับ `redirect_uri` ของ connector นั้น — การเปลี่ยน path ต้องแก้ Google Console (owner เท่านั้น)
3. **OAuth app ยังไม่มี refresh_token** (ตรวจแล้ว: `connectors.secret` มีเฉพาะ `client_secret`) → การเชื่อมต่อจริงครั้งแรกจะได้ refresh_token ใหม่จากผู้ใช้เอง
4. **post-consent ต้องมีผู้ใช้จริงกดอนุญาต** — local test ตรวจได้ถึงชั้น "ปฏิเสธเมื่อไม่มีสิทธิ์" เท่านั้น

## 8. การทดสอบที่รันจริง (local, 2026-12-10)

| การทดสอบ | ผล |
|---|---|
| `npx tsc --noEmit` | ผ่าน เหลือเฉพาะ error เดิม `scripts/_test-connect-crash.ts(67,54) TS5097` |
| unit: state/nonce/return allowlist (`tsx`) | ผ่าน: state ถูกต้อง=ok · คนละ user=`WRONG_INITIATOR` · คนละ connector=`WRONG_CONNECTOR` · หมดอายุ=`EXPIRED` · nonce ถูกแก้=`NONCE_MISMATCH` · return `/workspace/plugins/../admin`, `//evil.com`, `https://evil.com`, `/workspace/pluginsx` = ปฏิเสธ |
| `GET /api/workspace/connections/gmail` (ไม่มี session) | `401 {"ok":false,"error":"ต้อง login ก่อนใช้งาน"}` |
| `GET /api/connectors/oauth/authorize/gmail-285298` (ไม่มี session) | `307 /login?next=…` |
| `GET /api/connectors/oauth/callback/gmail-285298?...` (ไม่มี session) | `307 /login?next=…` |
| กรรมสิทธิ์: connector ส่วนกลาง | ไม่มีแถว Connect ที่ถือ `connectors:gmail-285298:secret` → ผู้ที่ไม่ใช่ ADMIN_TIER ถูกปฏิเสธ (fail closed) |
| การ resolve OAuth app | พบผู้สมัคร 1 ตัว = `gmail-285298` (0 หรือ >1 = fail closed) |

> ยังไม่ได้ทดสอบ: การแลก token จริงกับ Google (ต้องมีผู้ใช้อนุญาต + client ที่ลงทะเบียน redirect นี้) และการอ่านอีเมลผ่าน grant รายบัญชี (ยังไม่มีผู้บริโภคตามข้อ 7.1)

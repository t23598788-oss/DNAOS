# ทะเบียนเวอร์ชัน Source สำหรับ Edge v158 และเส้นทางเชื่อม Runtime

วันที่: 2026-12-07 · ขอบเขต: **READ ONLY / เตรียมเอกสารเท่านั้น**
สถานะที่ยังไม่ถูกแตะ: commit, tag, deploy, Worker, secret, URL, ตาราง, Frontend, สูตรราคา, ระบบรับส่งข้อความ

เอกสารนี้ใช้ผลตรวจ 4 ข้อของ session ก่อนเป็น **หลักฐานกลาง** ไม่ตรวจซ้ำ:
`reports/production-verification-and-phase-readiness-2026-12-07.md` (Production record-level, Secret parity, Edge v158 diff, Phase 2/6 readiness)

ไฟล์ข้อมูลประกอบ (สร้างใหม่ในรอบนี้):
`reports/edge-v158-source-manifest-2026-12-07.csv` — 69 แถว: sha256, ขนาด, ชั้น, สถานะ git, commit ล่าสุด

---

## 1. ทะเบียนเวอร์ชัน Source ที่ตรงกับ deployed v158

### 1.1 หลักฐานอ้างอิง (ไม่ตรวจใหม่)

| รายการ | ค่า |
|---|---|
| Function | `line-webhook-v2` |
| Version ที่รันอยู่ | **158** (ACTIVE) |
| `updated_at` | 2026-12-07 03:40:36Z |
| ตรวจซ้ำ ณ รอบนี้ | `supabase functions list` → ยังเป็น v158, ACTIVE, 03:40:36 (ไม่เปลี่ยน) |
| ที่มาของไบต์ | ดาวน์โหลดด้วย `supabase functions download --use-api` → `/tmp/dnaos-edge-v158` |
| ผลเทียบที่ได้มาแล้ว | 16/16 ไฟล์เหมือน working tree ทุกไบต์ |

### 1.2 กติกาการแบ่งชั้น (ใช้ตัดสินขอบเขต commit)

ขอบเขตที่วัดได้จริง = 2 โฟลเดอร์ที่ deploy ใช้: `supabase/functions/line-webhook-v2/` + `supabase/functions/_shared/`

```
68 ไฟล์ในสองโฟลเดอร์
 ├─ 16  verified  (ดาวน์โหลดได้ + hash เท่ากัน)        → ชั้น A
 └─ 52  ยังเปรียบเทียบไม่ได้                          → ชั้น B / D
      ├─ 38 อยู่ใน import graph ของ index.ts          → ชั้น B (ต้องมีใน commit)
      └─ 14 ไม่ถูก import จาก index.ts เลย             → ชั้น D (ไม่ใช่ส่วนของ v158)
+ 1 ไฟล์นอกโฟลเดอร์ที่ bundle อ้างถึง                  → ชั้น C
```

68 − 16 = **52** ตรงกับตัวเลขที่รายงานไว้เดิม จึงกระทบยอดได้พอดีโดยไม่ต้องตรวจ diff ซ้ำ

**Import graph** คำนวณแบบ static จาก `line-webhook-v2/index.ts` (relative + path `supabase/...`, `app/...`, `engines/...`): ได้ **54 ไฟล์ในโฟลเดอร์ + 1 นอกโฟลเดอร์ = 55 ไฟล์** ซึ่งเป็นขอบเขตที่แคบที่สุดที่อธิบาย bundle ของ v158 ได้

### 1.3 ชั้น A — 16 ไฟล์ที่ยืนยันตรง v158 ทุกไบต์

| ไฟล์ | sha256 (24 ตัวแรก) | git |
|---|---|---|
| `_shared/connect-forward.ts` | `637abc61940cf5eeba884e77` | clean · 53e4a464 |
| `_shared/connect-identity.ts` | `1f57b73e7d480bf8380ba2cd` | clean · 9efe1edf |
| `_shared/contact-state.ts` | `ff7f95691bbb9487ed4ef437` | **untracked (ใหม่)** |
| `_shared/line-client.ts` | `9cbf632a9e01ba03c2c845ff` | clean · e0804b49 |
| `_shared/line-send.ts` | `cd6bd0e0020bb13bdf97bf22` | **untracked (ใหม่)** |
| `engines/local-event-buffer.ts` | `d9b7b60d4391c1f1a14ea93b` | clean · f392e033 |
| `engines/profile.ts` | `57f73a92a43a7a7cc7bb9549` | **modified** · e0804b49 |
| `engines/relationship-qa.ts` | `f249450a7c6bf186660361a1` | **modified** · 5806c269 |
| `engines/response.ts` | `ada69da610908374342bf749` | **modified** · bafc389d |
| `engines/tool-router.ts` | `5f4b5639a05e8fb2a7a23bfa` | clean · f392e033 |
| `events/store.ts` | `2f5d8627096c1d5fd2ccac94` | **modified** · d7fbb05b |
| `handlers/follow.ts` | `8cdf5dcd00943a7b408a4053` | **modified** · d7fbb05b |
| `handlers/text.ts` | `afb4f062fc51435efe1bce45` | **modified** · 5ef43df4 |
| `handlers/unfollow.ts` | `b231cc4e4c4e30e7d1816af9` | **modified** · d7fbb05b |
| `index.ts` | `28fc34054eeebdf7ed38b8b2` | clean · 256f12aa |
| `middleware/signature.ts` | `417b4492a6447fa35d30ca4c` | clean · 256f12aa |

hash เต็ม 64 ตัวทุกไฟล์อยู่ใน CSV คอลัมน์ `sha256` (ชั้น A = 16 แถว) — ใช้เป็นค่าอ้างอิงตอนตรวจซ้ำหลัง commit ได้ทันที

### 1.4 ชั้น B — 38 ไฟล์ที่ bundle ต้องมี แต่ยังพิสูจน์ไบต์ไม่ได้

ทั้งหมดอยู่ใน import graph ของ `index.ts` จึง**ต้องอยู่ใน commit เดียวกับ v158** ไม่งั้น source ที่ commit จะไม่ใช่ source ที่ deploy

| # | ไฟล์ | git | commit |
|---|---|---|---|
| 1 | `_shared/ai/contract.ts` | clean | 0f4bb627 |
| 2 | `_shared/ai/runtime.ts` | clean | 0f4bb627 |
| 3 | `_shared/canonicalTransport.ts` | clean | 0ce81978 |
| 4 | `_shared/connect-event.ts` | clean | 94e18757 |
| 5 | `_shared/connect-expense.ts` | clean | aff5fd3a |
| 6 | `_shared/connect-inbound.ts` | clean | 06040d1d |
| 7 | `_shared/connect-payment.ts` | clean | d7c0d766 |
| 8 | `_shared/connect-price.ts` | clean | 5806c269 |
| 9 | `engines/auto-confirm-payment.ts` | **modified** | 78d22fa5 |
| 10 | `engines/build-event-from-extraction.ts` | clean | 94e18757 |
| 11 | `engines/claude-client.ts` | clean | 067ef7b0 |
| 12 | `engines/debt-followup.ts` | clean | 94e18757 |
| 13 | `engines/deterministic-response.ts` | clean | d112aba1 |
| 14 | `engines/event-followup.ts` | clean | 94e18757 |
| 15 | `engines/external-facts.ts` | clean | f392e033 |
| 16 | `engines/human-takeover.ts` | clean | 7f24d62b |
| 17 | `engines/material-density.ts` | clean | 8a3a2bdb |
| 18 | `engines/media.ts` | clean | e0804b49 |
| 19 | `engines/ocr-classify.ts` | clean | f392e033 |
| 20 | `engines/order-status.ts` | clean | 70b2a615 |
| 21 | `engines/owner-dispatcher.ts` | clean | aff5fd3a |
| 22 | `engines/payment-claim.ts` | **modified** | 06040d1d |
| 23 | `engines/payment-instructions.ts` | clean | 94e18757 |
| 24 | `engines/print-jobs.ts` | clean | 8a3a2bdb |
| 25 | `engines/process-classified-image.ts` | **modified** | 78d22fa5 |
| 26 | `engines/purchase-history.ts` | clean | 70b2a615 |
| 27 | `engines/quote-price.ts` | clean | 8a4893b0 |
| 28 | `engines/supplier-quote-reply.ts` | clean | 5806c269 |
| 29 | `events/types.ts` | clean | d7fbb05b |
| 30 | `handlers/audio.ts` | **modified** | d7fbb05b |
| 31 | `handlers/fallback.ts` | **modified** | d7fbb05b |
| 32 | `handlers/file.ts` | **modified** | d7fbb05b |
| 33 | `handlers/group.ts` | **modified** | d7fbb05b |
| 34 | `handlers/image.ts` | **modified** | d7fbb05b |
| 35 | `handlers/location.ts` | **modified** | d7fbb05b |
| 36 | `handlers/postback.ts` | **modified** | d7fbb05b |
| 37 | `templates/flex/boq-card.ts` | clean | 8a3a2bdb |
| 38 | `templates/flex/location-received.ts` | clean | 70b2a615 |

> เหตุที่ยังพิสูจน์ไม่ได้: `supabase functions download` หยุดทันทีเมื่อเจอ path นอก `supabase/functions` (`refusing to extract Function file outside …`) จึงดึงได้ไม่ครบ และ CLI ไม่มี flag ให้ข้ามข้อจำกัดนี้

### 1.5 ชั้น C — 1 ไฟล์นอกโฟลเดอร์ที่ bundle อ้างถึง

| ไฟล์ local | path ใน bundle | sha256 | สถานะ |
|---|---|---|---|
| `engines/debt/tracking-calculator.ts` | `app/engines/debt/tracking-calculator.ts` | `55eeae37d5e34a7be3ec684d81cd22f80bf0dcd5876d5afb566036c8413b98b1` | clean · 465f4fb5 (2026-09-22) |

- รูปแบบ path `app/...` = build/deploy ทำงานจาก root เหนือรีโป (container `/app`) ไม่ใช่ repo root
- ไฟล์นี้ไม่ถูกแก้ใน working tree → การอ้างถึงน่าจะตรง แต่**ยังไม่มีการพิสูจน์ไบต์** เช่นเดียวกับชั้น B

### 1.6 ชั้น D — 14 ไฟล์ที่ **ไม่ใช่** ส่วนของ v158 (ตัดออกจากขอบเขต commit)

ไม่ถูก import จาก `index.ts` เลย → ไม่มีทางอยู่ใน bundle (หรือเป็นไฟล์สำรองที่สร้างหลัง deploy)

| ไฟล์ | เหตุผลที่ตัดออก |
|---|---|
| `engines/response.ts.bak-20261207-102950` | ไฟล์สำรอง สร้าง 10:29:50 local = หลัง/ใกล้ deploy |
| `events/store.ts.bak-20261207-102433` | ไฟล์สำรอง |
| `handlers/text.ts.bak-20261207-104018` | ไฟล์สำรอง สร้าง 10:40:18 local = **หลัง** deploy 18 วินาที (10:40:36) |
| `_shared/core-event.ts` | untracked, ไม่มีใคร import |
| `_shared/bank-evidence.ts` | ไม่ถูก import |
| `_shared/gmail-client.ts` | ไม่ถูก import |
| `_shared/haversine.ts` | ไม่ถูก import |
| `engines/authorization-check.ts` | ไม่ถูก import |
| `engines/customer-memory.ts` | ถูก import เฉพาะจาก `thoughtful-fallback.ts` ซึ่งไม่มีใคร import → ตายทั้งคู่ |
| `engines/thoughtful-fallback.ts` | ไม่ถูก import |
| `helpers.ts` | ไม่ถูก import |
| `templates/flex/job-status-card.ts` | ไม่ถูก import |
| `templates/quick-reply/confirm-job.ts` | ไม่ถูก import |
| `templates/quick-reply/vehicle-select.ts` | ไม่ถูก import |

(รายละเอียดใน CSV ชั้น D = 14 แถว)

### 1.7 ขอบเขตบันทึกเวอร์ชันที่เสนอ (ยังไม่ดำเนินการ)

| รายการ | ค่าที่เสนอ |
|---|---|
| จำนวนไฟล์ | **55** = A 16 + B 38 + C 1 |
| ไฟล์ที่ **ไม่** รวม | 14 ไฟล์ชั้น D (รวม `.bak` 3 ไฟล์) |
| metadata ที่ต้องตัดสินใจแยก | `deno.lock` (modified, commit ล่าสุด d112aba1) |
| tag ที่เสนอ | `edge-v158` (annotated, ชี้ commit เดียวกับ source ชุดนี้) |
| ข้อความ commit ที่เสนอ | `chore(edge): record source matching deployed line-webhook-v2 v158` |
| สิ่งที่ commit นี้ **ไม่** ทำ | ไม่ deploy, ไม่ redeploy Edge, ไม่แตะ secret/URL, ไม่แก้ logic ใด ๆ |

เหตุผลที่ต้องเป็น commit เดียวทั้ง 55 ไฟล์: v158 ถูก build จาก working tree ที่มีทั้งไฟล์ modified และไฟล์ใหม่ ถ้า commit เฉพาะ 8 ไฟล์ที่ต่างจาก HEAD จะได้ source ที่ **ไม่ตรง** กับสิ่งที่รัน (ชั้น B ส่วนใหญ่ clean อยู่แล้วจึงไม่เพิ่มความเสี่ยง)

### 1.8 ช่องว่างที่ต้องปิดก่อน commit จริง

1. **พิสูจน์ชั้น B + C** — ต้องอ่าน index ของ eszip bundle โดยตรง (Management API `/v1/projects/{ref}/functions/{slug}/body` คืน eszip; ต้อง parse รายการ module + hash) การทำเช่นนี้เป็น read-only แต่ต้องมีเครื่องมือ eszip และ token ที่อ่านได้ ซึ่งรอบนี้ไม่มี (`~/.supabase/access-token` ไม่มีในเครื่องนี้ — CLI เก็บ credential ที่อื่น) → **ต้องขออนุมัติ/วิธีเข้าถึงก่อน**
2. **`.bak` 3 ไฟล์** ต้องย้ายออกนอก repo หรือใส่ ignore ก่อน commit เพื่อไม่ให้หลุดเข้าไป
3. **`deno.lock`** ต้องตัดสินใจว่าเป็นส่วนของ v158 หรือไม่ (แก้ล่าสุดก่อน deploy แต่ไม่ยืนยันว่า deploy ใช้)
4. **ไฟล์ชั้น D 11 ไฟล์** (ไม่รวม `.bak`) เป็นโค้ดค้างที่ไม่ถูกใช้ — ควรแยกเป็นงานทำความสะอาดต่างหาก ไม่ปนกับ commit v158

---

## 2. Runtime Host และ Deployment Configuration เดิม (ตรวจรายการเท่านั้น)

### 2.1 เจ้าบ้านที่มีอยู่จริง

| Host | หลักฐาน | สถานะ |
|---|---|---|
| **Cloudflare Pages** `dnaos-developer-portal` | `wrangler pages project list` → domains: `dnaos-developer-portal.pages.dev`, **`dnaos.dev`, `www.dnaos.dev`** (แก้ล่าสุด 4 วันก่อน, Git provider: Yes) | **ทำงาน** — เป็นที่มาของ `200` ที่ apex |
| **Cloudflare Worker** `dnaos-api-gateway` | `wrangler` list/secrets → `Worker not found` (10007) | **ยังไม่มี** |
| **Vercel** project `dna-os-deadboard` | `vercel project ls` → `https://dna-os-deadboard-t23598788-3511s-projects.vercel.app` | **ค้าง 118 วัน**; repo ไม่มี `.vercel/` link |
| **Railway** | `railway list` → `DNA-OS-STAGING`, `dna-os-cline-worker`, `DNA-OS-INFRASTRUCTURE` | 3 โปรเจกต์; ยังไม่ link จาก repo นี้ (`railway status` = Project not found) |
| **Railway production host** `dna-os-deadboard-production.up.railway.app` | ค่าที่ hash ตรงกับ `DNA_OS_APP_URL` | **ตาย — 404 Application not found** |
| **Cloud Run** `dna-runtime` (asia-southeast1) | `cloudbuild.yaml`, `Dockerfile`, `deploy-full.sh` | **ยังไม่เคย deploy**; `gcloud` ไม่มีในเครื่องนี้ |

### 2.2 Deployment configuration ที่มีในรีโป (ของเดิมทั้งหมด)

| ไฟล์ | ใช้ทำอะไร | หมายเหตุที่กระทบการตัดสินใจ |
|---|---|---|
| `Dockerfile` | Next.js image สำหรับ Cloud Run, port **8080** | `NEXT_PUBLIC_*` ถูกฝังตอน build (build ARG) → ต้องส่งค่าจริงตอน build |
| `cloudbuild.yaml` | build → push Artifact Registry repo `cloud-run-source-deploy` | ต้องมี repo ก่อน (สร้างครั้งเดียว) |
| `deploy-full.sh` | build → deploy Cloud Run → Cloud Scheduler | **สร้าง resource จริง**: enable APIs, สร้าง Artifact Registry repo ถ้าไม่มี, สร้าง Secret Manager secrets, สร้าง Scheduler jobs; ต้องมี `CONFIRM_DEPLOY=yes`; `gcloud` ไม่มีในเครื่อง |
| `workers/api-gateway/index.ts` + `wrangler.jsonc` | proxy `/api/*` → `RUNTIME_ORIGIN`, บล็อก `/api/internal/*`, timeout 25s, fail-closed 503 | `workers_dev:false`, route `dnaos.dev/api/*`, `vars: {}` (origin ว่างโดยเจตนา) |
| `vercel.json` | cron 3 ตัว (`operations-loop`, `gateway-workers`, `supabase-project-status`) | ถ้าย้ายไป Cloud Run จะมี Scheduler แทน (deploy-full.sh) — ต้องไม่ให้ cron ซ้อนกัน |
| `supabase/functions/_shared/connect-forward.ts` | Edge forward ไป `${DNA_OS_APP_URL}/api/gateway/observe/line` | best-effort 3s timeout — ถ้า host ตาย webhook ยัง ACK |
| `app/api/gateway/observe/line/route.ts` | ปลายทางของ forward (Core Runtime) | มีอยู่แล้วใน Next app |

### 2.3 ข้อค้นพบใหม่ที่เปลี่ยนภาพของ Phase 2

1. **`dnaos.dev` ไม่ได้ว่าง** — apex + www ถูกผูกกับ Pages project `dnaos-developer-portal` ตั้งแต่ก่อน deploy Worker จึงตอบ `200 text/html` (หน้า static ของ portal) และทุก `/api/*` เป็น `404` ของ Pages
   - `/api/gateway/observe/line` ก็ได้ `404` → เส้นทางที่ Edge forward ไป **ไม่มีอยู่จริงบน apex วันนี้**
2. **Route ชนะ custom domain** — ตามเอกสาร Cloudflare: route บน hostname เดียวกันมีลำดับเหนือ custom domain (`Routes can fetch() Custom Domains and take precedence if configured on the same hostname`) ดังนั้น route `dnaos.dev/api/*` ของ Worker จะ intercept ก่อน Pages ได้ **โดยไม่ต้องเปลี่ยน URL** แต่ Pages เคยมีข้อจำกัดว่าเพิ่ม hostname ที่มี Worker route อยู่แล้วไม่ได้ (กรณีย้อนทาง) → ต้องยืนยันตอนผูกจริง
3. **ไม่มี runtime host ที่พร้อมใช้** — Vercel project เก่า 118 วัน, Railway prod ตาย, Cloud Run ยังไม่ deploy, Pages เป็น static portal
4. **Edge v158 อ้าง path แบบ `app/...`** — bundle ถูก build จาก context ที่ root มี `app/` (container `/app`) ไม่ใช่ repo root ตรง ๆ → การ reproduce ต้อง commit source ให้ครบตามข้อ 1

---

## 3. เส้นทางเชื่อม Cloudflare Gateway → Core Runtime (ใช้ระบบเดิม ไม่สร้าง Runtime ซ้ำ)

### 3.1 สถาปัตยกรรมเป้าหมาย (ของเดิมทุกชิ้น)

```
LINE Platform
   │  (signature เดิม ไม่แตะ)
   ▼
Supabase Edge  line-webhook-v2 v158   ← คงไว้ทั้งระบบรับส่งข้อความ
   │  forwardLineInbound()  →  ${DNA_OS_APP_URL}/api/gateway/observe/line
   ▼
Core Runtime (Next.js — Dockerfile เดิม)  บน host เดียว
   ▲
   │  RUNTIME_ORIGIN
Cloudflare Worker  dnaos-api-gateway (code เดิม)
   ▲  route dnaos.dev/api/*
ผู้ใช้ / พอร์ทัล
```

### 3.2 ลำดับที่เสนอ (3 ระยะ — ยังไม่อนุมัติดำเนินการ)

| ระยะ | สิ่งที่ทำ | ใช้ของเดิม | ต้องอนุมัติ |
|---|---|---|---|
| R1 | เลือกเจ้าบ้านเดียวสำหรับ Core Runtime และเปิดใช้ **1** ตัว (ข้อ 3.3) | Dockerfile / cloudbuild / deploy-full.sh **หรือ** Vercel project เดิม | ✅ owner |
| R2 | ตั้ง `RUNTIME_ORIGIN` ของ Worker = host จาก R1 (secret ของ Worker ไม่ใส่ใน `wrangler.jsonc`) | Worker code เดิม + route เดิม | ✅ owner |
| R3 | เปลี่ยน `DNA_OS_APP_URL` ของ Edge ให้ชี้ host เดียวกัน (ค่าปัจจุบันชี้ Railway ที่ตาย) | `connect-forward.ts` เดิม | ✅ owner |

R1–R3 เป็นการ **เปลี่ยนค่า config 3 จุด ไม่มีโค้ดใหม่ ไม่มี runtime ตัวที่สอง** และไม่แตะระบบรับส่งข้อความ (Edge ยังทำงานเหมือนเดิมทุกอย่าง; forward เป็น best-effort)

### 3.3 ทางเลือกเจ้าบ้าน (ต้องเลือกก่อนทุกอย่าง)

| ทางเลือก | ข้อดี | ข้อเสีย/ความเสี่ยง |
|---|---|---|
| **A. Cloud Run `dna-runtime`** (แนะนำ) | config ครบที่สุดในรีโป (Dockerfile port 8080 + cloudbuild + deploy-full.sh + Scheduler แทน vercel cron); เป็นเป้าหมายที่ทีมเตรียมไว้แล้ว | `gcloud` ไม่มีในเครื่อง; deploy-full.sh จะ **สร้าง** Artifact Registry repo + Secret Manager secrets + Scheduler jobs (ต้องอนุมัติ); build ต้องผ่าน `prebuild → scripts/deploy-gate.ts`; default `BRANCH_TO_DEPLOY=feature/payment-webhook-integration` (ไม่ใช่ main — ต้องแก้เป็นค่าที่อนุมัติ) |
| **B. Vercel `dna-os-deadboard`** | เป็น Next.js host ตรงสปีชีส์, มี project อยู่แล้ว, ไม่ต้องสร้าง infra ใหม่ | ค้าง 118 วัน; ไม่มี `.vercel/` link; `NEXT_PUBLIC_*` ต้องตั้งใน project; cron ใน `vercel.json` จะทำงานซ้อนกับของเดิม; ต้องตรวจว่า project ยังผูก repo/branch ไหน |
| **C. Railway** | มี 3 โปรเจกต์เดิม | production service ตายแล้ว (404); การกู้ = สร้าง service ใหม่ = **ซ้ำซ้อน**; `DNA-OS-STAGING` เป็นคนละ environment ห้ามใช้แทน production |

**ข้อสรุป:** ถ้าเป้าหมายคือ "ไม่สร้าง Runtime ซ้ำ" และ "มี config ครบในรีโป" → **A (Cloud Run)** เป็นเส้นทางที่ตรงที่สุด เพราะทุกชิ้นมีอยู่แล้วในรีโป และมี Scheduler แทน cron ที่ค้างอยู่ใน Vercel; Vercel (B) เหมาะเป็นทางถอยถ้าไม่ต้องการแตะ GCP

### 3.4 ข้อจำกัดที่ต้องยอมรับ

- Route `dnaos.dev/api/*` จะทำให้ `/api/*` ทั้งหมดของ apex ไปที่ Worker — วันนี้ Pages ตอบ 404 ทุก path ใต้ `/api/*` อยู่แล้ว จึงไม่เกิด regression ที่เห็นได้ แต่ต้องยืนยันว่า `dnaos-developer-portal` ไม่มี Pages Functions ที่ใช้ `/api/*`
- Worker บล็อก `/api/internal/*` ที่ edge (by design) → internal endpoints ต้องเรียกจากใน runtime/เครื่องเท่านั้น
- Edge ยัง ACK LINE ได้แม้ runtime ตาย (best-effort 3s) → การกู้ runtime ไม่กระทบ SLA ของ webhook

---

## 4. สิ่งที่ต้องตัดสินใจก่อนเริ่มกู้ Runtime

| # | คำถามที่ต้องตัดสิน | ตัวเลือก | ผลถ้าไม่ตัดสิน |
|---|---|---|---|
| **D1** | เจ้าบ้าน Core Runtime ตัวเดียว | A Cloud Run / B Vercel เดิม / C Railway | ตั้ง `RUNTIME_ORIGIN` ไม่ได้ → Worker ยัง 503 |
| **D2** | อนุมัติให้ `deploy-full.sh` สร้าง resource (Artifact Registry repo, Secret Manager secrets, Scheduler jobs) หรือไม่ | อนุมัติทั้งชุด / จำกัดเฉพาะที่จำเป็น / ใช้ Vercel แทน | ไม่มี secret store ฝั่ง runtime → ตรวจ parity ไม่ได้ |
| **D3** | branch ที่ใช้ build/deploy | `main` (แนะนำ) / ค่าอื่น | ค่า default คือ `feature/payment-webhook-integration` — เสี่ยง deploy โค้ดคนละสาย |
| **D4** | จะพิสูจน์ชั้น B (38) + C (1) ด้วยวิธีใด | (a) parse eszip ผ่าน Management API (read-only, ต้องมี token) (b) ยอมรับว่า commit = deploy-of-record โดยไม่พิสูจน์ไบต์ | source ที่ commit อาจไม่ตรง v158 และแยกไม่ออกในอนาคต |
| **D5** | จัดการ `.bak` 3 ไฟล์ + ชั้น D 11 ไฟล์ | ย้ายออกนอก repo / ignore / ปล่อยไว้ | หลุดเข้า commit ปนกับ v158 |
| **D6** | `deno.lock` รวมในบันทึกเวอร์ชันหรือไม่ | รวม / แยก | reproducibility ของ Deno build ไม่ชัด |
| **D7** | เปลี่ยน `DNA_OS_APP_URL` (Edge) เมื่อใด | พร้อม R3 / หลัง runtime ผ่าน health | ตอนนี้ชี้ Railway ที่ตาย → forward เงียบทุกครั้ง |
| **D8** | cron จะอยู่ที่ไหนหลังย้าย | Cloud Scheduler (จาก deploy-full.sh) / Vercel cron เดิม | อาจมี cron ซ้อน 2 ชุดยิง endpoint เดียวกัน |

**สิ่งที่ยังไม่ต้องตัดสินตอนนี้:** IP allowlist, ค่า secret, migration ตาราง, externalization — อยู่นอกขอบเขตที่อนุมัติ

---

## 5. สิ่งที่ทำในรอบนี้ และข้อจำกัด

**ทำ:** ตรวจรายการ host/config แบบอ่านอย่างเดียว, คำนวณ manifest (hash 69 ไฟล์), คำนวณ import graph, เขียน CSV + รายงานนี้

**ไม่ได้ทำ (ตามคำสั่ง):** commit, tag, deploy, สร้าง/แก้ Worker, เปลี่ยน secret, เปลี่ยน URL, สร้างตาราง, แก้ Frontend/สูตรราคา/ระบบรับส่งข้อความ, แตะ IP allowlist, query Production DB

**ข้อจำกัดที่ยังค้าง:**
- พิสูจน์ไบต์ของ 39 ไฟล์ (B38 + C1) ไม่ได้ในรอบนี้เพราะ CLI ปฏิเสธ path นอก `supabase/functions` และไม่มี token สำหรับ Management API บนเครื่องนี้
- ไม่ได้ยืนยันว่า `dnaos-developer-portal` มี Pages Functions ใต้ `/api/*` หรือไม่ (ต้องเข้าถึงโปรเจกต์นั้น)
- ไม่ได้ตรวจ Cloud Run/Railway resource ภายใน (ไม่มี `gcloud`, repo ยังไม่ link Railway project)
- ตรวจแล้ว: `customer-memory.ts` ← `thoughtful-fallback.ts` เท่านั้น และไม่มีใคร import `thoughtful-fallback.ts` → ทั้งคู่เป็นโค้ดตาย (ชั้น D) ไม่ใช่ส่วนของ v158

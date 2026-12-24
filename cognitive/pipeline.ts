import { supabase, supabaseAdmin } from "@/services/supabase/queries";
import { loadConnectors } from "@/core/connector-loader";
import { listOwnedPlatformAccounts, getOwnedPlatformAccount } from "@/engines/connect/platformAccounts";
import { getOwnedKodchatAccount } from "@/engines/connect/kodchatAccounts";
import { CAPABILITIES, TOOLS } from "@/plugins/capabilities";
import { invokeAiGateway } from "@/services/ai/gateway";
import { loadConfigs, getNum, getConfigUpdatedAt } from "@/core/config-loader";
import { getAllBangchakFuelPrices } from "@/engines/fuel-live";
import { getLatestExchangeRates } from "@/engines/bot-exchange-rate";
import { normalizeThaiColloquial } from "@/cognitive/normalize";
import { translate as translateEntities } from "@/services/ai/translator";
import { dispatch as dispatchCommand, triggerWeather, triggerGeocoding } from "@/engines/validation/dispatcher";
import type { DispatchResult } from "@/engines/validation/dispatcher";
import { getTrustedDate, getBusinessTimezone } from "@/core/runtime/time";
import { ensureTraceId, addStep } from "@/core/runtime/trace";
import { SYSTEM_GUIDE_TEXT, systemGuideResult } from "@/app/api/chat/_lib/systemGuideResult";
import { composeBoard, isDocumentLookup, type BoardResponse } from "@/cognitive/board";
import { evaluate, type ExecutionOutput } from "@/cognitive/evaluation";
import { executePlan } from "@/cognitive/executor";
import { generateHypotheses } from "@/cognitive/hypothesis";
import { learn } from "@/cognitive/learning";
import {
  applyReflection, cancelPending, clear, enrichWithMemory, get, getMemory, hasWho,
  isSameSubject, isStale, newSession, resetMemory, updateFromExecutor, updateFromGoal,
  whatChanged, whatIsCurrentGoal, whatIsPending, whatWasCancelled,
  type ExecutorResult, type GoalOutput,
} from "@/cognitive/memory";
import { resolveObjective, type EnrichedInput, type Session } from "@/cognitive/objective";
import { plan, type Decision, type WorkflowDefinition } from "@/cognitive/planner";
import { reason, type Goal } from "@/cognitive/reasoning";
import { reflect, type ExecutionResult } from "@/cognitive/reflection";
import { buildSituation } from "@/cognitive/situation";
import { answerDocumentQuestion } from "@/engines/documents/qa";
import { runOwnerRequestViaCline, type ClineWorkerTransport } from "@/app/api/chat/_lib/clineWorker";
import { connectionPanelBlocks } from "@/app/api/chat/_lib/connectionPanelResult";
import { runOwnerRequestViaRailwayTaskQueue } from "@/app/api/chat/_lib/clineTaskQueue";
import { hasQuestionPhrase, looksLikeSystemQuestion } from "@/app/api/chat/_lib/questionFrame";
import type { SituationInput } from "@/cognitive/state";

const INTENT_CATALOG: Record<string, string[]> = {
  open_profile: ["เปิดลูกค้า", "ดูลูกค้า", "ข้อมูลลูกค้า"],
  review_debt: ["ดูหนี้", "หนี้", "ลูกหนี้", "ค้างจ่าย", "ค้าง", "ค้างชำระ"],
  collect_debt: ["ทวงเงิน", "เก็บเงิน", "ตามหนี้", "ทวงหนี้", "เก็บหนี้"],
  create_invoice: ["ออกบิล", "สร้างใบแจ้งหนี้", "ทำบิล", "ออกใบแจ้งหนี้"],
  create_quotation: ["เสนอราคา", "สร้างใบเสนอราคา", "ออกใบเสนอราคา"],
  create_boq: ["สร้าง boq", "ออก boq", "สร้างใบประมาณปริมาณงาน", "ออกใบประมาณปริมาณงาน"],
  create_receipt: ["ออกใบเสร็จ", "สร้างใบเสร็จ", "ออกใบรับเงิน", "สร้างใบรับเงิน"],
  create_delivery: ["ออกใบส่งสินค้า", "สร้างใบส่งสินค้า", "ออกใบส่งของ", "ออก DO"],
  create_billing: ["ออกใบกำกับภาษี", "สร้างใบกำกับภาษี", "ออกใบวางบิล"],
  review_partner: ["โรงโม่", "โม่หิน", "บ่อทราย", "บ่อดิน", "ดูคู่ค้า"],
  review_customer: ["ลูกค้า", "รายการลูกค้า", "แสดงรายการลูกค้า", "ดูรายการลูกค้า"],
  review_material: ["ดูวัสดุ", "วัสดุ", "ราคาวัสดุ"],
  review_job: ["ดูงาน", "งาน", "จัดส่ง", "โปรเจกต์"],
  review_document: ["ดูเอกสาร", "เอกสาร"],
  review_financials: ["งบการเงิน", "งบดุล", "งบกำไร", "กระแสเงินสด", "เงินสดคงเหลือ", "เงินสดคงอยู่", "สรุปการเงิน", "ภาพรวมการเงิน", "สถานะการเงิน"],
  review_receipt: ["ดูใบเสร็จ", "ใบเสร็จ", "ใบเสร็จทั้งหมด"],
  review_quotation: ["ดูใบเสนอราคา", "แสดงใบเสนอราคา", "ใบเสนอราคาทั้งหมด"],
  review_boq: ["ดู boq", "แสดง boq", "ดูใบประมาณปริมาณงาน", "แสดงใบประมาณปริมาณงาน"],
  send_line: ["ส่ง LINE", "ส่งไลน์"],
  execute_pending: ["ส่งเลย", "ทำเลย", "ดำเนินการ"],
  continue_workflow: ["เหมือนเดิม", "ลองใหม่", "คำนวณใหม่"],
  navigation: ["ล้าง", "เคลียร์"],
  review_capabilities: ["ทำอะไรได้บ้าง", "ทำอะไรได้", "มีความสามารถอะไร", "ความสามารถของระบบ", "ความสามารถของ DNA OS", "ความสามารถ DNA OS", "DNA OS ทำอะไรได้", "ระบบทำอะไรได้บ้าง", "ระบบนี้ทำอะไรได้", "what can you do", "what can DNA OS do"],
  review_account: ["สถานะบัญชี", "บัญชีของฉันเชื่อมต่อกับอะไรไว้แล้วบ้าง", "บัญชีของฉัน", "บัญชีผู้ใช้ของฉัน", "ข้อมูลบัญชีของฉัน", "บัญชีที่ล็อกอิน", "ล็อกอินด้วยบัญชีอะไร", "ฉันล็อกอินอยู่ไหม", "ฉันเป็นใครในระบบ", "account status", "who am i logged in as"],
};

const WORKFLOW_INTENTS = new Set(["collect_debt", "continue_workflow"]);
const TRANSPORT_INTENTS = new Set(["send_line", "execute_pending"]);
type GatewayContext = { ownerId: string; sessionId: string };

const WORKFLOWS: Record<string, WorkflowDefinition> = {
  open_profile: {
    id: "open_profile",
    trigger: ["open_profile"],
    required_business_objects: ["customer"],
    required_inputs: [{ field: "who", source: "session", ask_if_missing: "" }],
    steps: [
      step(0, "identity.resolve", { name: "$who" }),
      step(1, "debt.query", { customer_id: "$0.id" }, 0, [2], true),
      step(2, "document.query", { customer_id: "$0.id" }, 0, [1], true),
    ],
    possible_next_workflows: ["create_invoice", "collect_debt"],
    rollback_strategy: "skip_failed",
  },
  review_debt: {
    id: "review_debt",
    trigger: ["review_debt"],
    required_business_objects: ["debt"],
    required_inputs: [{ field: "who", source: "session", ask_if_missing: "ดูหนี้ของใครครับ" }],
    steps: [step(0, "identity.resolve", { name: "$who" }), step(1, "debt.query", { customer_id: "$0.id" }, 0)],
    possible_next_workflows: ["collect_debt", "create_invoice"],
    rollback_strategy: "skip_failed",
  },
  create_invoice: {
    id: "create_invoice",
    trigger: ["create_invoice"],
    required_business_objects: ["invoice"],
    required_inputs: [{ field: "who", source: "session", ask_if_missing: "ออกบิลให้ใครครับ" }],
    steps: [
      step(0, "identity.resolve", { name: "$who" }),
      step(1, "debt.query", { customer_id: "$0.id" }, 0),
      step(2, "invoice.create", { customer_id: "$0.id", amount: "$1.total" }, 1, [], false, false),
      step(3, "document.present", { document_id: "$2.document_id" }, 2, [], false, false),
      step(4, "pdf.export", { document_id: "$2.document_id", document_number: "$2.document_number", html: "$2.html" }, 3, [], false, true, "retry"),
      step(5, "line.send", { customer_id: "$0.id", message: "$3.summary", pdf_url: "$4.pdf_url" }, 4, [], false, true, "retry"),
    ],
    possible_next_workflows: ["send_line"],
    rollback_strategy: "abort",
  },
  create_quotation: {
    id: "create_quotation",
    trigger: ["create_quotation"],
    required_business_objects: ["quotation"],
    required_inputs: [{ field: "who", source: "session", ask_if_missing: "ออกใบเสนอราคาให้ใครครับ" }],
    steps: [
      step(0, "identity.resolve", { name: "$who" }),
      step(1, "quotation.create", { customer_id: "$0.id" }, 0, [], false, false),
      step(2, "document.present", { document_id: "$1.document_id" }, 1, [], false, false),
      step(3, "pdf.export", { document_id: "$1.document_id", document_number: "$1.document_number", html: "$1.html" }, 2, [], false, true, "retry"),
      step(4, "line.send", { customer_id: "$0.id", message: "$2.summary", pdf_url: "$3.pdf_url" }, 3, [], false, true, "retry"),
    ],
    possible_next_workflows: ["send_line"],
    rollback_strategy: "abort",
  },
  create_boq: {
    id: "create_boq",
    trigger: ["create_boq"],
    required_business_objects: ["boq"],
    required_inputs: [{ field: "who", source: "session", ask_if_missing: "ออก BOQ ให้ใครครับ" }],
    steps: [
      step(0, "identity.resolve", { name: "$who" }),
      step(1, "boq.create", { customer_id: "$0.id" }, 0, [], false, false),
      step(2, "document.present", { document_id: "$1.document_id" }, 1, [], false, false),
      step(3, "pdf.export", { document_id: "$1.document_id", document_number: "$1.document_number", html: "$1.html" }, 2, [], false, true, "retry"),
      step(4, "line.send", { customer_id: "$0.id", message: "$2.summary", pdf_url: "$3.pdf_url" }, 3, [], false, true, "retry"),
    ],
    possible_next_workflows: ["send_line"],
    rollback_strategy: "abort",
  },
  create_receipt: {
    id: "create_receipt",
    trigger: ["create_receipt"],
    required_business_objects: ["receipt"],
    required_inputs: [{ field: "who", source: "session", ask_if_missing: "ออกใบเสร็จให้ใครครับ" }],
    steps: [
      step(0, "identity.resolve", { name: "$who" }),
      step(1, "debt.query", { customer_id: "$0.id" }, 0),
      step(2, "receipt.create", { customer_id: "$0.id", amount: "$1.total" }, 1, [], false, false),
      step(3, "document.present", { document_id: "$2.document_id" }, 2, [], false, false),
      step(4, "pdf.export", { document_id: "$2.document_id", document_number: "$2.document_number", html: "$2.html" }, 3, [], false, true, "retry"),
      step(5, "line.send", { customer_id: "$0.id", message: "$3.summary", pdf_url: "$4.pdf_url" }, 4, [], false, true, "retry"),
    ],
    possible_next_workflows: ["send_line"],
    rollback_strategy: "abort",
  },
  create_delivery: {
    id: "create_delivery",
    trigger: ["create_delivery"],
    required_business_objects: ["delivery_order"],
    required_inputs: [{ field: "who", source: "session", ask_if_missing: "ออกใบส่งสินค้าให้ใครครับ" }],
    steps: [
      step(0, "identity.resolve", { name: "$who" }),
      step(1, "delivery_order.create", { customer_id: "$0.id" }, 0, [], false, false),
      step(2, "document.present", { document_id: "$1.document_id" }, 1, [], false, false),
      step(3, "pdf.export", { document_id: "$1.document_id", document_number: "$1.document_number", html: "$1.html" }, 2, [], false, true, "retry"),
      step(4, "line.send", { customer_id: "$0.id", message: "$2.summary", pdf_url: "$3.pdf_url" }, 3, [], false, true, "retry"),
    ],
    possible_next_workflows: ["send_line"],
    rollback_strategy: "abort",
  },
  create_billing: {
    id: "create_billing",
    trigger: ["create_billing"],
    required_business_objects: ["billing"],
    required_inputs: [{ field: "who", source: "session", ask_if_missing: "ออกใบกำกับภาษีให้ใครครับ" }],
    steps: [
      step(0, "identity.resolve", { name: "$who" }),
      step(1, "debt.query", { customer_id: "$0.id" }, 0),
      step(2, "billing.create", { customer_id: "$0.id", amount: "$1.total" }, 1, [], false, false),
      step(3, "document.present", { document_id: "$2.document_id" }, 2, [], false, false),
      step(4, "pdf.export", { document_id: "$2.document_id", document_number: "$2.document_number", html: "$2.html" }, 3, [], false, true, "retry"),
      step(5, "line.send", { customer_id: "$0.id", message: "$3.summary", pdf_url: "$4.pdf_url" }, 4, [], false, true, "retry"),
    ],
    possible_next_workflows: ["send_line"],
    rollback_strategy: "abort",
  },
  collect_debt: {
    id: "collect_debt",
    trigger: ["collect_debt"],
    required_business_objects: ["debt"],
    required_inputs: [{ field: "who", source: "session", ask_if_missing: "ทวงหนี้ใครครับ" }],
    steps: [step(0, "identity.resolve", { name: "$who" }), step(1, "debt.query", { customer_id: "$0.id" }, 0)],
    possible_next_workflows: ["send_line"],
    rollback_strategy: "abort",
  },
  send_line: {
    id: "send_line",
    trigger: ["send_line", "execute_pending"],
    required_business_objects: [],
    required_inputs: [],
    steps: [step(0, "line.send", { customer_id: "$who_id" }, null, [], false, true, "retry")],
    possible_next_workflows: [],
    rollback_strategy: "retry_last",
  },
  review_partner: {
    id: "review_partner",
    trigger: ["review_partner"],
    required_business_objects: ["partner"],
    required_inputs: [],
    steps: [step(0, "partner.list", {})],
    possible_next_workflows: [],
    rollback_strategy: "retry_last",
  },
  review_customer: {
    id: "review_customer",
    trigger: ["review_customer"],
    required_business_objects: ["customer"],
    required_inputs: [],
    steps: [step(0, "customer.list", {})],
    possible_next_workflows: ["open_profile", "create_invoice", "collect_debt"],
    rollback_strategy: "retry_last",
  },
  review_material: {
    id: "review_material",
    trigger: ["review_material"],
    required_business_objects: ["material"],
    required_inputs: [],
    steps: [step(0, "material.list", {})],
    possible_next_workflows: [],
    rollback_strategy: "retry_last",
  },
  review_job: {
    id: "review_job",
    trigger: ["review_job"],
    required_business_objects: ["job"],
    required_inputs: [],
    steps: [step(0, "job.list", {})],
    possible_next_workflows: [],
    rollback_strategy: "retry_last",
  },
  review_document: {
    id: "review_document",
    trigger: ["review_document"],
    required_business_objects: ["document"],
    required_inputs: [],
    steps: [step(0, "document.query", {})],
    possible_next_workflows: ["send_line"],
    rollback_strategy: "retry_last",
  },
  review_invoice: {
    id: "review_invoice",
    trigger: ["review_invoice"],
    required_business_objects: [],
    required_inputs: [],
    steps: [step(0, "invoice.query", { document_type: "invoice" })],
    possible_next_workflows: ["send_line"],
    rollback_strategy: "retry_last",
  },
  review_quotation: {
    id: "review_quotation",
    trigger: ["review_quotation"],
    required_business_objects: [],
    required_inputs: [],
    steps: [step(0, "quotation.query", { document_type: "quotation" })],
    possible_next_workflows: ["send_line"],
    rollback_strategy: "retry_last",
  },
  review_boq: {
    id: "review_boq",
    trigger: ["review_boq"],
    required_business_objects: [],
    required_inputs: [],
    steps: [step(0, "boq.query", { document_type: "boq" })],
    possible_next_workflows: ["send_line"],
    rollback_strategy: "retry_last",
  },
  process_feedback: {
    id: "process_feedback",
    trigger: ["process_feedback"],
    required_business_objects: [],
    required_inputs: [],
    steps: [step(0, "action.execute", { action: "$pending_action" })],
    possible_next_workflows: [],
    rollback_strategy: "abort",
  },
  continue_workflow: {
    id: "continue_workflow",
    trigger: ["continue_workflow"],
    required_business_objects: [],
    required_inputs: [],
    steps: [step(0, "action.execute", { action: "$pending_action" })],
    possible_next_workflows: [],
    rollback_strategy: "retry_last",
  },
};

// Real Data Analysis Layer (owner, 2026-07-30): "ai ในเครื่องมันตัวเล็กมาก
// มันไม่สามารถประมวลผลด้วยตัวของมันเองและวิเคราะห์ได้รวดเร็ว เราต้องใช้
// ข้อมูลที่ถูกต้องจริงๆ เล็กๆ ไร้ขยะ สะอาดจริง ให้ ai มันค่อยวิเคราะห์แล้วก็
// ตอบ...มันจะไม่มั่วเลย" — every question that touches an external, checkable
// fact (fuel price, weather, exchange rate, today's date) must pass through
// a REAL analysis step (call the actual data source, verify the result)
// BEFORE any AI ever sees the question — never "AI thinks then answers" for
// things that are actually knowable facts. Moved here from
// app/api/chat/route.ts (owner correction, same conversation: "ทำไมไม่ย้าย
// เข้าไปเป็นส่วนหนึ่งของขั้นวิเคราะห์เจตนา") so EVERY caller of
// runCognitivePipeline (admin secretary chat, /ask route, anything future)
// goes through this same one real analysis layer — not duplicated per route.
// Returns null (never a guess) when the question isn't one of these facts,
// letting the normal intent/workflow pipeline continue as before.
// Real "Command Intercept" (owner, 2026-07-30): "คำสั่ง 'เปิดหน้าแอดมิน',
// 'เปิดหน้าผู้ช่วย', 'ไปหน้า...' ให้ซอร์สโค้ดเปลี่ยนหน้าจอทันที ห้ามปล่อยหลุด
// ไปให้ AI นั่งตอบปฏิเสธ" — covers every real admin route in this codebase
// (verified against the actual `ls app/admin` folder list, not guessed).
// Requires an explicit navigation verb (เปิด/ไป/พาไป/สลับ) alongside a
// screen keyword — not a bare keyword alone — since some keywords (เช่น
// "งาน") are short enough to appear inside unrelated real sentences.
const NAV_VERB_PATTERN = /เปิด|ไปหน้า|ไปที่|พาไป|สลับ.*หน้า|เข้าไปหน้า|ไปดู/;
const NAV_KEYWORDS: [RegExp, string][] = [
  [/ผู้ช่วย|เลขา/, "/admin/dashboard"],
  [/แอดมิน|หน้าหลัก/, "/admin/relationships"],
  [/คู่ค้า|พาร์ทเนอร์|บริษัทคู่ค้า/, "/admin/partners"],
  [/ลูกค้า|ความสัมพันธ์/, "/admin/relationships"],
  [/หนี้|ติดตามหนี้/, "/admin/debt-tracking"],
  [/ใบเสร็จ|เอกสาร/, "/admin/receipts"],
  [/บ่อ(วัสดุ|หิน|ทราย|ดิน)?/, "/admin/pits"],
  [/คิวเสนอราคา|รอเสนอราคา/, "/admin/quotation-queue"],
  [/ภาพรวมการเงิน|การเงิน/, "/admin/finance"],
  [/เครื่องยนต์|เครื่องจักร/, "/admin/equipment"],
  [/โปรไฟล์.*(ไลน์|line)/i, "/admin/line-profiles"],
  [/ตัวเชื่อมต่อ|connector/i, "/admin/connectors"],
  // Real gap, owner-reported 2026-07-31: "สถาปัตยกรรม" used to map only to
  // /admin/graph (the 3D node-cloud view) — but the new Flow View page the
  // owner asked to be built lives at /admin/architecture (extends the real,
  // pre-existing Registry Viewer, per Rule 101/103 — not a new page). Needs
  // its OWN distinct keywords so "เปิดผังการไหล"/"เปิดทะเบียนโมดูล" lands on
  // the right one instead of both colliding on "สถาปัตยกรรม".
  [/ผังการไหล|ทะเบียนโมดูล|registry viewer/i, "/admin/architecture"],
  [/กราฟ|โครงสร้างระบบ|สถาปัตยกรรม/, "/admin/graph"],
  [/เรียลไทม์|สถานะระบบสด|telemetry/i, "/admin/telemetry"],
  [/งาน/, "/admin/jobs"],
  [/ผู้ใช้งาน/, "/admin/users"],
];

function tryNavigationIntercept(text: string): { sender: "ai"; type: "text"; text: string; navigate_url: string; pulse_node: string } | null {
  if (!NAV_VERB_PATTERN.test(text)) return null;
  // FOLLOW-UP REFERENCE GUARD (Owner Workspace AI integration, 2026-10-11):
  // คำสั่งที่อ้างถึงสิ่งที่กำลังคุยอยู่ ("...ของบริษัทนี้", "...ล่าสุด") ไม่ใช่
  // คำสั่งเปิดหน้า — ปล่อยให้ชั้นถัดไป (workflow/reasoning/Cline) จัดการ
  if (/(?:ของ(?:บริษัท|คน|ราย|ลูกค้า|คู่ค้า|เอกสาร|งวด|งาน)?\s*นี้|ล่าสุด)/.test(text)) return null;
  for (const [pattern, url] of NAV_KEYWORDS) {
    if (pattern.test(text)) {
      // Real module id for the Live State Signal (owner, 2026-07-30): "ให้มัน
      // ส่ง Pulse ไฟวิ่งผ่านเส้น Node นั้นจริงๆ" — derived directly from the
      // real page file this navigation actually lands on, matching
      // registry/architecture.json's own "module:<path>" node id scheme —
      // never a decorative/guessed node.
      return { sender: "ai", type: "text", text: "เปิดหน้าให้แล้วครับ", navigate_url: url, pulse_node: `module:app${url}/page.tsx` };
    }
  }
  return null;
}

const FUEL_PRICE_PATTERN = /(ราคา|ค่า|เท่าไหร่|เท่าไร|ดึง|ขอ|เอา).*(น้ำมัน|ดีเซล|เบนซิน|diesel)|(\bน้ำมัน|ดีเซล|เบนซิน\b).*(ราคา|ค่า|เท่าไหร่|เท่าไร)/i;
const ALL_FUEL_TYPES_PATTERN = /ทุกชนิด|ทั้งหมด/;
const WEATHER_PATTERN = /สภาพอากาศ|อากาศ(วันนี้|เป็นไง|เป็นยังไง)|ฝน(ตก|ไหม|จะตก|หรือเปล่า)|จะมีฝน|พายุ|มีพายุ/;
const EXCHANGE_RATE_PATTERN = /อัตราแลกเปลี่ยน|เรทเงิน|ค่าเงิน(บาท|ดอลลาร์|ยูโร)?|(ดอลลาร์|USD|EUR|ยูโร|GBP|JPY|เยน).*(เท่าไหร่|เท่าไร|กี่บาท)/i;
const TODAY_DATE_PATTERN = /วันนี้.*วันที่เท่าไหร่|วันที่เท่าไหร่.*วันนี้|today.*date|^วันที่เท่าไหร่/i;

type ChatReply = { sender: "ai"; type: "text"; text: string };

const WEATHER_CODE_TH: Record<number, string> = {
  0: "ท้องฟ้าแจ่มใส", 1: "แจ่มใสเป็นส่วนใหญ่", 2: "มีเมฆบางส่วน", 3: "มีเมฆมาก",
  45: "หมอก", 48: "หมอกน้ำแข็ง",
  51: "ฝนละอองเบา", 53: "ฝนละอองปานกลาง", 55: "ฝนละอองหนัก",
  61: "ฝนตกเบา", 63: "ฝนตกปานกลาง", 65: "ฝนตกหนัก",
  80: "ฝนตกเป็นช่วงๆ เบา", 81: "ฝนตกเป็นช่วงๆ ปานกลาง", 82: "ฝนตกเป็นช่วงๆ หนัก",
  95: "พายุฝนฟ้าคะนอง", 96: "พายุฝนฟ้าคะนองมีลูกเห็บเบา", 99: "พายุฝนฟ้าคะนองมีลูกเห็บหนัก",
};

export async function answerExternalFact(rawText: string, knownCustomer?: { id: string; name: string } | null): Promise<ChatReply | null> {
  // Real fix, owner-reported 2026-07-30: "วันที่ห้ามีฝนมั้ย" matched nothing —
  // "มั้ย" isn't "ไหม" and "ห้า" isn't "5" to a literal regex. Normalize
  // spoken/informal Thai to a canonical form BEFORE any pattern below runs,
  // instead of patching one exact spelling at a time forever.
  const text = normalizeThaiColloquial(rawText);
  if (TODAY_DATE_PATTERN.test(text)) {
    const now = getTrustedDate();
    return {
      sender: "ai", type: "text",
      text: `วันนี้วันที่ ${now.toLocaleDateString("th-TH", { timeZone: getBusinessTimezone(), weekday: "long", year: "numeric", month: "long", day: "numeric" })} ครับ`,
    };
  }

  if (FUEL_PRICE_PATTERN.test(text) && ALL_FUEL_TYPES_PATTERN.test(text)) {
    const all = await getAllBangchakFuelPrices();
    if (all) {
      const lines = all.prices.map((p) => `${p.name}: ${p.priceToday.toLocaleString("th-TH")} บาท/ลิตร`);
      return { sender: "ai", type: "text", text: `ราคาน้ำมันบางจากวันนี้ (ทุกชนิด):\n${lines.join("\n")}\n(ข้อมูลจริง real-time จาก Bangchak, มีผล ${all.effectiveDate})` };
    }
    return { sender: "ai", type: "text", text: "เรียกข้อมูลราคาน้ำมันไม่สำเร็จตอนนี้ครับ (แหล่งข้อมูลภายนอกไม่ตอบสนอง) ลองใหม่อีกครั้งครับ" };
  }

  if (FUEL_PRICE_PATTERN.test(text)) {
    const configs = await loadConfigs(supabase());
    const price = getNum(configs, "fuel-price");
    const updatedAt = getConfigUpdatedAt("fuel-price");
    if (price) {
      const dateStr = updatedAt ? new Date(updatedAt).toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "numeric" }) : null;
      return { sender: "ai", type: "text", text: `ราคาน้ำมันดีเซล (B20) วันนี้อยู่ที่ ${price.toLocaleString("th-TH")} บาท/ลิตร${dateStr ? ` (ข้อมูลอัปเดตล่าสุด ${dateStr}, ซิงค์อัตโนมัติจากบางจากทุกวัน)` : ""}` };
    }
  }



  if (WEATHER_PATTERN.test(text)) {
    const traceId = ensureTraceId(text);
    // Location interpretation (language processing) stays here, in the
    // Cognitive Pipeline — the Weather Engine (engines/weather.ts) only
    // forwards caller-supplied parameters through the central Gateway.
    const locationQuery = text
      .replace(/วันที่\s*\d{1,2}/g, "")
      .replace(/สภาพอากาศ|พยากรณ์อากาศ|อากาศ|อุณหภูมิ|ฝนจะตก|ฝนตก|จะมีฝน|มีฝน|พายุ/g, "")
      .replace(/วันนี้|ตอนนี้|พรุ่งนี้|มะรืนนี้|มะรืน/g, "")
      .replace(/เป็นอย่างไร|เป็นยังไง|เป็นไง|เท่าไหร่|เท่าไร|หรือเปล่า|ไหม|มั้ย|ครับ|ค่ะ|หน่อย/g, "")
      .replace(/^(?:ขอ)\s+/g, "")
      .replace(/^(?:ดู|เช็ก|เช็ค|ที่|จังหวัด|อำเภอ|จ\.)\s*/g, "")
      .replace(/^(?:ที่|จังหวัด|อำเภอ|จ\.)\s*/, "")
      .replace(/[?？]/g, "")
      .trim();

    let place: { latitude: number; longitude: number; timezone: string; label: string } | null = null;

    if (locationQuery) {
      // Resolve named locations through the existing triggerGeocoding().
      let geoResult: DispatchResult | null = null;
      try {
        geoResult = await triggerGeocoding({ name: locationQuery });
      } catch {
        geoResult = null;
      }
      if (!geoResult || !geoResult.ok) {
        // Preserve the structured diagnostic internally; never expose it.
        addStep(traceId, { layer: "cognitive", module: "pipeline", action: "weather.geocoding", input: { name: locationQuery }, output: {}, duration_ms: 0, error: geoResult?.diagnostic?.errorCode ?? "GEOCODING_FAILED" });
        return {
          sender: "ai", type: "text",
          text: "เรียกข้อมูลสถานที่ไม่สำเร็จตอนนี้ครับ (แหล่งข้อมูลภายนอกไม่ตอบสนอง) ลองใหม่อีกครั้งครับ",
        };
      }
      const geoData = geoResult.data as { results?: unknown[] } | null;
      const geoResults = Array.isArray(geoData?.results) ? geoData!.results : [];
      if (geoResults.length === 0) {
        return {
          sender: "ai", type: "text",
          text: "ไม่พบสถานที่ที่ระบุครับ กรุณาระบุจังหวัดหรือเมืองใหม่",
        };
      }
      if (geoResults.length > 1) {
        const names = geoResults
          .map((r: any) => `${r?.name ?? ""}${r?.admin1 ? ", " + r.admin1 : ""}${r?.country ? " (" + r.country + ")" : ""}`.trim())
          .filter(Boolean)
          .join(", ");
        return {
          sender: "ai", type: "text",
          text: `พบหลายสถานที่: ${names} — กรุณาระบุให้ชัดเจนขึ้นครับ`,
        };
      }
      const r = geoResults[0] as any;
      if (typeof r?.latitude !== "number" || typeof r?.longitude !== "number") {
        return {
          sender: "ai", type: "text",
          text: "ไม่พบพิกัดของสถานที่ที่ระบุครับ กรุณาระบุจังหวัดหรือเมืองใหม่",
        };
      }
      place = {
        latitude: r.latitude,
        longitude: r.longitude,
        timezone: typeof r.timezone === "string" && r.timezone ? r.timezone : "auto",
        label: typeof r.name === "string" && r.name ? r.name : locationQuery,
      };
    } else if (knownCustomer) {
      // Preserve authorized customer GPS resolution; never substitute.
      try {
        const { getCustomerGps } = await import("@/services/supabase/queries");
        const gps = await getCustomerGps(knownCustomer.id);
        if (gps && typeof gps.lat === "number" && typeof gps.lng === "number") {
          place = { latitude: gps.lat, longitude: gps.lng, timezone: "auto", label: knownCustomer.name };
        }
      } catch {
        place = null;
      }
      if (!place) {
        return {
          sender: "ai", type: "text",
          text: "ต้องการตรวจสอบสภาพอากาศที่จังหวัดหรือเมืองไหนครับ",
        };
      }
    } else {
      return {
        sender: "ai", type: "text",
        text: "ต้องการตรวจสอบสภาพอากาศที่จังหวัดหรือเมืองไหนครับ",
      };
    }

    // Time interpretation stays here; the Weather Engine receives only
    // caller-supplied parameters. Use the shared runtime clock and resolve
    // calendar dates in the target timezone.
    // Resolve calendar dates in the target location timezone. When the
    // destination timezone is unknown ("auto" or missing), do NOT silently
    // substitute UTC or the business timezone; relative day-of-month queries
    // cannot be resolved without a concrete destination timezone.
    const tzForDates = place.timezone && place.timezone !== "auto" ? place.timezone : null;
    const now = getTrustedDate();

    const isTomorrow = /พรุ่งนี้/.test(text);
    const isDayAfter = /มะรืนนี้|มะรืน/.test(text);
    let offset = 0;
    let dayLabel = "วันนี้";
    if (isTomorrow) { offset = 1; dayLabel = "พรุ่งนี้"; }
    else if (isDayAfter) { offset = 2; dayLabel = "มะรืนนี้"; }
    else {
      const m = text.match(/วันที่\s*(\d{1,2})(?!\s*บาท)/);
      if (m) {
        const targetDay = Number(m[1]);
        if (targetDay < 1 || targetDay > 31) {
          return {
            sender: "ai", type: "text",
            text: `วันที่ ${targetDay} ไม่ถูกต้องหรืออยู่นอกช่วงที่พยากรณ์อากาศได้ครับ`,
          };
        }
                  let foundOffset = -1;
        if (tzForDates) {
          for (let i = 0; i <= 15; i++) {
            const cand = new Date(now.getTime() + i * 86_400_000);
            const d = Number(new Intl.DateTimeFormat("en-CA", { timeZone: tzForDates, day: "2-digit" }).formatToParts(cand).find((p) => p.type === "day")?.value ?? "0");
            if (d === targetDay) { foundOffset = i; break; }
          }
        }
        if (foundOffset < 0) {
          return {
            sender: "ai", type: "text",
            text: `วันที่ ${targetDay} ไม่ถูกต้องหรืออยู่นอกช่วงที่พยากรณ์อากาศได้ครับ`,
          };
        }
        offset = foundOffset;
        const cand = new Date(now.getTime() + offset * 86_400_000);
        dayLabel = tzForDates
          ? cand.toLocaleDateString("th-TH", { timeZone: tzForDates, day: "numeric", month: "long" })
          : cand.toLocaleDateString("th-TH", { day: "numeric", month: "long" });
      }
    }

    const params = {
      latitude: place.latitude,
      longitude: place.longitude,
      timezone: place.timezone,
      forecast_days: offset + 1,
      current: ["temperature_2m", "precipitation", "weather_code"],
      daily: ["weather_code", "precipitation_probability_max", "precipitation_sum", "temperature_2m_max", "temperature_2m_min"],
    };

    // DNA OS Weather Trigger — the single internal entry point for weather.
    let result: DispatchResult | null = null;
    try {
      result = await triggerWeather(params);
    } catch {
      result = null;
    }
    if (!result || !result.ok) {
      addStep(traceId, { layer: "cognitive", module: "pipeline", action: "weather.forecast", input: params, output: {}, duration_ms: 0, error: result?.diagnostic?.errorCode ?? "WEATHER_FAILED" });
      return {
        sender: "ai", type: "text",
        text: "เรียกข้อมูลอากาศไม่สำเร็จตอนนี้ครับ (แหล่งข้อมูลภายนอกไม่ตอบสนอง) ลองใหม่อีกครั้งครับ",
      };
    }

    const data = result.data as {
      current?: { temperature_2m?: number; weather_code?: number; precipitation?: number };
      daily?: {
        time?: string[];
        weather_code?: number[];
        precipitation_probability_max?: number[];
        precipitation_sum?: number[];
        temperature_2m_max?: number[];
        temperature_2m_min?: number[];
      };
    };

    if (offset === 0) {
      const code = data?.current?.weather_code;
      const temp = data?.current?.temperature_2m;
      if (typeof code !== "number" || typeof temp !== "number") {
        return { sender: "ai", type: "text", text: "เรียกข้อมูลอากาศไม่สำเร็จตอนนี้ครับ (แหล่งข้อมูลภายนอกไม่ตอบสนอง) ลองใหม่อีกครั้งครับ" };
      }
      const rainPct = data?.daily?.precipitation_probability_max?.[0];
      const rainSum = data?.daily?.precipitation_sum?.[0];
      const rainLine = typeof rainPct === "number"
        ? `โอกาสฝนตกวันนี้ ${rainPct}% (คาดปริมาณฝนรวม ${typeof rainSum === "number" ? rainSum : "ไม่มีข้อมูล"} มม.)`
        : (typeof rainSum === "number" ? `คาดปริมาณฝนรวม ${rainSum} มม. (ไม่มีข้อมูลโอกาสฝนตก)` : "ไม่มีข้อมูลโอกาสฝนตกหรือปริมาณฝน");
      return {
        sender: "ai", type: "text",
        text: [
          `สภาพอากาศ ${place.label} ตอนนี้: ${WEATHER_CODE_TH[code] ?? "ไม่ทราบสภาพอากาศแน่ชัด"} อุณหภูมิ ${temp}°C`,
          rainLine,
          "(ข้อมูลจริงจาก Open-Meteo, real-time)",
        ].filter((s): s is string => Boolean(s)).join("\n"),
      };
    }

    const code = data?.daily?.weather_code?.[offset];
    const tempMax = data?.daily?.temperature_2m_max?.[offset];
    const tempMin = data?.daily?.temperature_2m_min?.[offset];
    if (typeof code !== "number" || typeof tempMax !== "number" || typeof tempMin !== "number") {
      return { sender: "ai", type: "text", text: "เรียกข้อมูลอากาศไม่สำเร็จตอนนี้ครับ (แหล่งข้อมูลภายนอกไม่ตอบสนอง) ลองใหม่อีกครั้งครับ" };
    }
    const rainPct = data?.daily?.precipitation_probability_max?.[offset];
    const rainSum = data?.daily?.precipitation_sum?.[offset];
    const rainLine = typeof rainPct === "number"
      ? `โอกาสฝนตก ${rainPct}% (คาดปริมาณฝนรวม ${typeof rainSum === "number" ? rainSum : "ไม่มีข้อมูล"} มม.)`
      : (typeof rainSum === "number" ? `คาดปริมาณฝนรวม ${rainSum} มม. (ไม่มีข้อมูลโอกาสฝนตก)` : "ไม่มีข้อมูลโอกาสฝนตกหรือปริมาณฝน");
    const date = data?.daily?.time?.[offset] ?? "";
    return {
      sender: "ai", type: "text",
      text: [
        `พยากรณ์อากาศ ${place.label} ${dayLabel} (${date}): ${WEATHER_CODE_TH[code] ?? "ไม่ทราบสภาพอากาศแน่ชัด"} อุณหภูมิ ${tempMin}–${tempMax}°C`,
        rainLine,
        "(ข้อมูลพยากรณ์จริงจาก Open-Meteo)",
      ].filter((s): s is string => Boolean(s)).join("\n"),
    };
  }

  if (EXCHANGE_RATE_PATTERN.test(text)) {
    const result = await getLatestExchangeRates();
    if (result) {
      const lines = result.rates.map((r) => `${r.currencyId}: ซื้อ ${r.buyingTransfer.toFixed(2)} / ขาย ${r.selling.toFixed(2)} บาท (เฉลี่ย ${r.midRate.toFixed(2)})`);
      return { sender: "ai", type: "text", text: `อัตราแลกเปลี่ยนล่าสุด (${result.period}):\n${lines.join("\n")}\n(ข้อมูลจริงจาก ธนาคารแห่งประเทศไทย)` };
    }
    return { sender: "ai", type: "text", text: "เรียกข้อมูลอัตราแลกเปลี่ยนไม่สำเร็จตอนนี้ครับ (แหล่งข้อมูลภายนอกไม่ตอบสนอง) ลองใหม่อีกครั้งครับ" };
  }

  return null;
}

// Central Intent Dispatcher (owner, 2026-07-30): "ห้ามให้ไฟล์ UI แต่ละหน้าไป
// นั่งดักจับคำสั่งเสียงกันเองแบบสะเปะสะปะ...ข้อความทั้งหมดจากเฮียต้องวิ่งเข้า
// Central Brain Pipeline ที่เดียว" — real bug this fixes: wake-word,
// back/home, window-control, and external-app-open detection used to live
// as separate regex piles inside components/admin/SecretaryChat.tsx (a UI
// file), completely disconnected from this pipeline's own separate
// classification (tryNavigationIntercept/answerExternalFact). ONE
// classification function now covers all of it, here, server-side — the
// client becomes a thin executor that just carries out whatever this
// function decided, for the few actions that genuinely can ONLY run in the
// browser/Tauri process (window minimize/maximize, opening an external URL,
// taking a screenshot) and can never run on a Node server.
//
// Real module IDs below match the actual real architecture graph nodes
// (registry/architecture.json's node id scheme, "module:<path>") — used to
// drive a REAL pulse signal on the 3D graph overlay (owner: "ให้มันส่ง Pulse
// ไฟวิ่งผ่านเส้น Node นั้นจริงๆ...เพื่อให้เฮียเห็นกระแสสมองของมันจริงๆ")
// instead of the overlay just decoratively appearing with no connection to
// what actually ran.
export type ClientDirective = {
  back?: boolean;
  window_action?: "minimize" | "maximize" | "close";
  external_url?: string;
  screen_vision?: boolean;
  // Vision-Guided Step Assistant (owner, 2026-07-30): "เป็นหูเป็นตาเป็น
  // ประสาทสัมผัสช่วย...บอกว่าช่องนี้คืออะไร กดตรงไหน" — the owner explicitly
  // does NOT want a hardcoded/scripted automation ("เขียนโค้ดล็อกไว้ตายตัว")
  // that breaks the moment a website changes its UI, and does NOT want
  // synthetic clicking either (same declined risk as Accessibility API,
  // #25) — what he wants is live, adaptive narration: he clicks himself,
  // guided by what the vision model actually sees on screen right now,
  // toward a goal he states once. This carries that stated goal through to
  // the vision prompt so each read is actionable ("กดปุ่มสีฟ้ามุมขวาบน
  // เขียนว่า Get API Key") instead of a generic description.
  screen_vision_goal?: string;
  open_app?: string;
  // Chain Action / "line.copilot" (owner, 2026-07-31): "มันก็เป็นอีกโมเดล
  // ความสามารถหนึ่งที่ระบบเราต้องมี" — the real workflow shape already sat
  // unused in registry/commands/workflows.json (OPEN_APP → CAPTURE_WINDOW →
  // OCR_WINDOW → SEARCH_DATABASE → CALCULATE → GENERATE → PREVIEW → APPROVE
  // → EXECUTE) with zero trigger wired to it. Built from pieces that already
  // exist and were already verified working this session: open_app (real
  // native launch), Screen Vision (real OCR/translate, read-only), and the
  // normal cognitive reasoning pipeline (material.quote etc, already gated
  // by Rule 72's confirm-before-write). This directive only triggers the
  // CLIENT-side chain (open LINE, wait, screenshot, OCR) — the OCR'd text is
  // then fed back through the SAME /api/chat pipeline as an ordinary
  // message, so quoting/document-drafting reuses the real engine instead of
  // a second parallel one. EXECUTE (creating a real document) still always
  // requires the owner's explicit confirm click — same as every other
  // document.create flow — never happens automatically.
  line_copilot?: boolean;
  pulse_node?: string;
  /** OWNER WORKSPACE AI TOOL INTEGRATION (2026-10-11): structured result ที่
   * Cline คืนมาจาก business readers (sanitized แล้ว) — route ส่งต่อให้
   * Workspace result renderer เดิม ไม่ใช่ข้อความเปล่า */
  cline_result?: unknown;
};

const BACK_PATTERN = /^(กลับ|ย้อนกลับ|ปิดหน้านี้|back)[\s!.]*$/i;
const HOME_PATTERN = /^(กลับหน้าหลัก|หน้าหลัก|home)[\s!.]*$/i;
const MINIMIZE_PATTERN = /^(ย่อหน้าต่าง|ย่อแอป|ย่อ|minimize)[\s!.]*$/i;
const MAXIMIZE_PATTERN = /^(ขยายหน้าต่าง|ขยายแอป|ขยาย|เต็มจอ|maximize)[\s!.]*$/i;
const CLOSE_APP_PATTERN = /^(ปิดแอป|ปิดโปรแกรม|ปิดแอปพลิเคชัน|close app|quit)[\s!.]*$/i;
const EXTERNAL_APP_MAP: [RegExp, string][] = [
  [/tiktok/i, "https://www.tiktok.com"],
  [/facebook|เฟซบุ๊ก|เฟสบุ๊ก/i, "https://www.facebook.com"],
];
const GOOGLE_SEARCH_PATTERN = /(ค้น(หา)?|search).*(google|กูเกิล)|google.*(ค้น(หา)?|search)/i;
const OPEN_VERB_PATTERN = /^(เปิด|ไป(ที่)?)\s/;
// Loosened from an exact-phrase match to also capture an optional trailing
// goal (owner, 2026-07-30 — see screen_vision_goal above): "อ่านหน้าจอ หา
// API key ให้หน่อย" now carries "หา API key ให้หน่อย" through as the goal,
// while a bare "อ่านหน้าจอ" still works exactly as before (goal undefined).
const SCREEN_VISION_PATTERN = /^(อ่านหน้าจอ|อ่านจอ|ดูหน้าจอให้หน่อย|screen vision)\s*(.*)$/i;

// Native App Launch (owner, 2026-07-30): "เปิดแอปพลิเคชัน...open_app
// (app_name)" — real capability, scoped to "launch a named macOS app" (see
// src-tauri/src/lib.rs's open_app command + its comment for why the
// broader "AI controls the whole Mac" framing wasn't adopted). Checked only
// when the text does NOT match a real internal admin screen keyword
// (NAV_KEYWORDS, above) — otherwise "เปิดหน้าแอดมิน" would get misread as an
// attempt to launch an app literally named "หน้าแอดมิน". A small alias map
// covers common Thai spellings for apps the owner actually uses; anything
// else is passed through to macOS's own `open -a` as-is (safe: it's an argv
// element, never shell-interpreted — worst case macOS replies "app not
// found", never runs an arbitrary command).
const APP_NAME_ALIASES: [RegExp, string][] = [
  [/ไลน์|line/i, "LINE"],
  [/โครม|chrome/i, "Google Chrome"],
  [/เซฟารี|safari/i, "Safari"],
  [/ไฟน์เดอร์|finder/i, "Finder"],
  [/เทอร์มินอล|terminal/i, "Terminal"],
  [/เมล(์)?|mail/i, "Mail"],
  [/ปฏิทิน|calendar/i, "Calendar"],
  [/โน้ต|notes/i, "Notes"],
  [/แคลคูเลเตอร์|เครื่องคิดเลข|calculator/i, "Calculator"],
  [/พรีวิว|preview/i, "Preview"],
];
const OPEN_APP_PATTERN = /^(เปิด(แอป)?|เปิดโปรแกรม)\s+(.+)$/;

// Chain Action / "line.copilot" (owner, 2026-07-31) — see ClientDirective's
// own comment. Requires BOTH a LINE mention AND a real intent word (อ่าน/
// แชท/เสนอราคา/ราคา) so a plain "เปิดไลน์" (just launch the app) keeps going
// through the ordinary open_app path below, not this heavier chain.
const LINE_COPILOT_PATTERN = /(ไลน์|line).*(อ่าน|แชท|เสนอราคา|ราคา)|(อ่าน|แชท|เสนอราคา).*(ไลน์|line)/i;

function classifyClientCommand(text: string): ClientDirective {
  const directive: ClientDirective = {};
  if (LINE_COPILOT_PATTERN.test(text)) {
    directive.line_copilot = true;
    directive.pulse_node = "module:app/api/admin/screen-vision/route.ts";
    return directive;
  }
  if (BACK_PATTERN.test(text) || HOME_PATTERN.test(text)) {
    directive.back = HOME_PATTERN.test(text) ? undefined : true;
    directive.pulse_node = "module:components/admin/SecretaryChat.tsx";
  }
  if (MINIMIZE_PATTERN.test(text)) directive.window_action = "minimize";
  else if (MAXIMIZE_PATTERN.test(text)) directive.window_action = "maximize";
  else if (CLOSE_APP_PATTERN.test(text)) directive.window_action = "close";
  if (directive.window_action) directive.pulse_node = "module:src-tauri/src/lib.rs";
  if (GOOGLE_SEARCH_PATTERN.test(text)) {
    const query = text.replace(/ค้น(หา)?|search|google|กูเกิล/gi, "").trim();
    directive.external_url = `https://www.google.com/search?q=${encodeURIComponent(query || text)}`;
  } else if (OPEN_VERB_PATTERN.test(text)) {
    for (const [pattern, url] of EXTERNAL_APP_MAP) {
      if (pattern.test(text)) { directive.external_url = url; break; }
    }
  }
  const visionMatch = text.match(SCREEN_VISION_PATTERN);
  if (visionMatch) {
    directive.screen_vision = true;
    directive.screen_vision_goal = visionMatch[2]?.trim() || undefined;
    directive.pulse_node = "module:app/api/admin/screen-vision/route.ts";
  }
  if (!directive.external_url && !directive.window_action && !directive.screen_vision) {
    const isInternalNavCommand = NAV_VERB_PATTERN.test(text) && NAV_KEYWORDS.some(([pattern]) => pattern.test(text));
    const openMatch = text.match(OPEN_APP_PATTERN);
    if (openMatch && !isInternalNavCommand) {
      const raw = openMatch[3].trim();
      const alias = APP_NAME_ALIASES.find(([pattern]) => pattern.test(raw));
      directive.open_app = alias ? alias[1] : raw;
      directive.pulse_node = "module:src-tauri/src/lib.rs";
    }
  }
  return directive;
}

type PipelineResult = BoardResponse | ({ sender: "ai"; type: "command" | "text"; text?: string; command?: string; navigate_url?: string } & ClientDirective);

// ── Deterministic company-info routing (owner business routing fix, 2026-10-11) ──
// คำสั่งอย่าง "เปิดข้อมูลบริษัท ช.ธวัชชัยการช่าง" / "ดูบริษัท X" / "แสดงข้อมูลบริษัท X"
// เคยไม่มี matcher ตัวไหนใน INTENT_CATALOG/NAV_KEYWORDS จึงตกหลุม AI conversation
// fallback (answerWithAi → resolver เลือก openai ที่มี key ค้าง → AI_GATEWAY_OPENAI_HTTP_429
// บน production) — ทั้งที่ข้อมูลจริงอยู่ใน business readers เดิมครบแล้ว
// (partner.find / partner.profile / partner.timeline ผ่าน canonical dispatcher)
// ฟังก์ชันนี้: deterministic · READ-ONLY · ไม่เรียก AI Gateway ใด ๆ · ไม่ invent ข้อมูล —
// เรียกก่อน classifyIntentViaAi/answerWithAi จุดเดียวกับที่ answerDocumentQuestion วางไว้
// (owner mission 2026-10-10 deterministic document Q&A ก่อน AI — pattern เดิมเป๊ะ)
// deps.dispatch = test seam (fixture) — ค่าเริ่มต้นคือ dispatcher ตัวจริงตัวเดิม
// Cline with failover (DNA-000218): local binary ก่อน (Mac host) — ไม่มี
// (Railway Business Core) → task queue ไป Railway cline-worker (ai_tasks เดิม)
async function runOwnerClineWithFallback(
  message: string,
  opts: { sessionKey?: string | null; transport: ClineWorkerTransport; who?: string | null; whoId?: string | null },
) {
  // LOCAL AGENT BRIDGE KILL SWITCH (default OFF): both helpers reach the owner's
  // machine (local binary / ai_tasks queue). Neither can answer on Railway.
  if (process.env.LOCAL_AGENT_BRIDGE_ENABLED !== "true") return null
  const CLINE_QUEUE_ENABLED = process.env.CLINE_QUEUE_ENABLED === "true"
  const local = await runOwnerRequestViaCline(message, opts);
  const reply = local ?? (CLINE_QUEUE_ENABLED ? await runOwnerRequestViaRailwayTaskQueue(message, opts).catch(() => null) : null);
  // DNA-000221: ตารางเอกสารจาก cline ใช้ title เทมเพลต "เอกสารล่าสุดของ <ชื่อ>" —
  // เก็บ identity ลง memory (สัญญาเดิม newSession) เพื่อให้คำสั่งต่อเนื่อง
  // ("แสดงเอกสารต้นฉบับของบริษัทนี้") มีบริบท ไม่ต้องถามซ้ำ
  if (reply?.result?.type === "table" && !opts.who && opts.sessionKey) {
    const m = /^(?:เอกสารล่าสุดของ|เอกสารของ)\s*(.+)$/.exec(reply.result.title ?? "");
    if (m && m[1].trim().length > 1) newSession(m[1].trim(), opts.sessionKey, null);
  }
  return reply;
}
export async function answerCompanyInfoQuestion(
  message: string,
  deps: { dispatch?: typeof dispatchCommand; sessionKey?: string | null } = {},
): Promise<{ sender: "ai"; type: "text"; text: string; pulse_node: string } | null> {
  const dispatch = deps.dispatch ?? dispatchCommand;
  // จับรูปแบบภาษาไทยของเจ้าของ: (verb ได้)? (ข้อมูล|โปรไฟล์)? (บริษัท|คู่ค้า|พาร์ทเนอร์) <ชื่อ>
  const match = message
    .trim()
    .match(/^(?:(?:เปิด|ดู|ขอดู|แสดง|ขอ|ค้นหา|หา)\s*)?(?:(?:ข้อมูล|โปรไฟล์)\s*)?(?:บริษัท|คู่ค้า|พาร์ทเนอร์)\s*(?:ชื่อ)?[:：]?\s*(.+)$/);
  // ── DNA-000229: bare company name (คำสั่งต่อเนื่องล้วนๆ เช่น "ช.ธวัชชัยการช่าง")
  // รู้จักผ่าน validated EXACT match กับ reader เดิม (partner.find + norm เท่ากัน)
  // เท่านั้น — ห้าม classify ข้อความทั่วไปเป็นบริษัทมั่ว · หลายผลที่ไม่มี exact
  // → แสดงรายการให้เลือก (คงพฤติกรรม ambiguous เดิม) · 0 ผล → ปล่อย path เดิม
  let bareName: string | null = null;
  if (!match) {
    const q = message.replace(/\s*(?:หน่อย|ด้วย|นะ|ครับ|ค่ะ|คะ|ให้หน่อย)\s*$/g, "").trim();
    if (!q || q.length < 2) return null;
    // ชื่อล้วนจริงเท่านั้น: ประโยคคำถาม (อะไร/คือ/ไหม/…) คำถามเกี่ยวกับตัวระบบ
    // และข้อความยาวเกินชื่อ entity ต้องไม่ถูกยิงเป็น keyword ของ partner.find
    if (q.length > 60 || hasQuestionPhrase(q) || looksLikeSystemQuestion(q)) return null;
    const findRes = await dispatch("partner.find", { keyword: q }).catch(() => null);
    const rows = findRes?.ok && Array.isArray(findRes.data) ? (findRes.data as { id?: string; name?: string }[]) : [];
    const norm = (x: string) => x.toLowerCase().replace(/\s+/g, "");
    const exact = rows.filter((r) => norm(String(r.name ?? "")) === norm(q));
    if (exact.length === 1) {
      bareName = String(exact[0].name);
    } else if (rows.length > 1) {
      const names = rows.slice(0, 10).map((r) => `• ${r.name}`).join("\n");
      return {
        sender: "ai",
        type: "text",
        pulse_node: "module:cognitive/pipeline.answerCompanyInfoQuestion",
        text: `พบ ${rows.length} รายที่คล้ายกับ "${q}" ครับ — ระบุชื่อเต็มเพื่อดูข้อมูล:\n${names}`,
      };
    } else {
      return null;
    }
  }
  const name = match
    ? match[1].replace(/\s*(?:หน่อย|ด้วย|นะ|ครับ|ค่ะ|คะ|ให้หน่อย|ด้วยครับ|ด้วยค่ะ)\s*$/g, "").trim()
    : String(bareName);
  // คำกลาง ๆ ที่ไม่ใช่ชื่อบริษัท → ไม่รับ (ปล่อยให้ path อื่นจัดการตามเดิม)
  if (!name || /^(?:ทั้งหมด|ทุกราย|ทุกบริษัท|ทั้งหลาย)$/i.test(name)) return null;

  const findResult = await dispatch("partner.find", { keyword: name }).catch(() => null);
  const rows =
    findResult?.ok && Array.isArray(findResult.data)
      ? (findResult.data as { id?: string; name?: string }[])
      : [];

  if (rows.length === 0) {
    // ไม่พบ = ตอบตรง ๆ ห้ามเดา ห้ามปล่อยไป AI (mission: explicit not-found)
    return {
      sender: "ai",
      type: "text",
      pulse_node: "module:cognitive/pipeline.answerCompanyInfoQuestion",
      text: `ไม่พบบริษัท/คู่ค้าชื่อ "${name}" ในระบบครับ — ลองพิมพ์ชื่อให้ตรงกับที่บันทึกไว้ หรือดูรายการทั้งหมดที่หน้าคู่ค้า (/admin/partners) ครับ`,
    };
  }

  const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");
  const exact = rows.filter((r) => norm(String(r.name ?? "")) === norm(name));
  const chosen = exact.length === 1 ? exact[0] : rows.length === 1 ? rows[0] : null;
  if (!chosen?.id) {
    // หลายราย = รายชื่อให้เลือก ห้ามเดารายแรก (owner rule: NEVER auto-pick)
    const names = rows.slice(0, 10).map((r) => `• ${r.name ?? "-"}`).join("\n");
    return {
      sender: "ai",
      type: "text",
      pulse_node: "module:cognitive/pipeline.answerCompanyInfoQuestion",
      text: `พบ ${rows.length} รายที่ตรงกับ "${name}" ครับ — ระบุชื่อเต็มเพื่อดูข้อมูล:\n${names}`,
    };
  }

  const [profileResult, timelineDispatch] = await Promise.all([
    dispatch("partner.profile", { partner_id: String(chosen.id) }).catch(() => null),
    dispatch("partner.timeline", { partner_id: String(chosen.id) }).catch(() => null),
  ]);
  const profile =
    profileResult?.ok && profileResult.data && typeof profileResult.data === "object"
      ? (profileResult.data as Record<string, unknown>)
      : {};
  const timelineItems =
    timelineDispatch?.ok && timelineDispatch.data && typeof timelineDispatch.data === "object"
      ? ((timelineDispatch.data as { timeline?: { date?: string; title?: string; amount?: number | null }[] }).timeline ?? [])
      : [];

  const label = String(profile.name ?? chosen.name);
  // OWNER WORKSPACE AI TOOL INTEGRATION: identity ที่ resolve แล้วเก็บลง
  // session memory (สัญญาเดิม cognitive/memory/newSession) เพื่อให้คำสั่ง
  // ต่อเนื่องของเจ้าของมีบริบท — ข้อมูลทุกชิ้นยังดึงจาก dispatcher เท่านั้น
  if (deps.sessionKey) newSession(label, deps.sessionKey, String(chosen.id));
  const lines: string[] = [`🏢 ${label}`];
  const phone = String(profile.phone ?? "").trim();
  const address = String(profile.address ?? "").trim();
  const taxId = String(profile.tax_id ?? "").trim();
  const typeLabel = String(profile.partner_type_label ?? "").trim();
  if (typeLabel) lines.push(`ประเภท: ${typeLabel}`);
  if (phone) lines.push(`📞 ${phone}`);
  if (address) lines.push(`📍 ${address}`);
  if (taxId) lines.push(`เลขประจำตัวผู้เสียภาษี: ${taxId}`);
  lines.push(`กิจกรรม/เอกสารในระบบ: ${timelineItems.length} รายการ`);
  for (const item of timelineItems.slice(0, 3)) {
    const amount = typeof item.amount === "number" ? ` ${item.amount.toLocaleString("th-TH")} บาท` : "";
    lines.push(`• ${item.date ?? "-"} — ${item.title ?? "-"}${amount}`);
  }
  lines.push("(อ่านจาก business readers เดิม: partner.find → partner.profile → partner.timeline — ไม่ผ่าน AI)");
  return { sender: "ai", type: "text", pulse_node: "module:cognitive/pipeline.answerCompanyInfoQuestion", text: lines.join("\n") };
}


// ── Self / account status (existing mechanisms only) ──
// Trigger เป็น objective.type จาก INTENT_CATALOG เดิมเท่านั้น (review_capabilities /
// review_account) — ไม่มี regex/classifier ใหม่ และไม่มี producer แยกประโยค:
// คำถามตัวตนของระบบตอบด้วยข้อความธุรกิจ (systemGuideResult) ส่วนข้อมูลบัญชี
// อ่านจาก GET /api/account/identity|settings เดิม ด้วย cookie ของผู้เรียกคนเดิม
// ผ่าน transport เดิม (requireAuth เดิมเป็นผู้ตรวจสิทธิ์)
export async function answerCapabilityQuestion(
  _deps: { dispatch?: typeof dispatchCommand } = {},
): Promise<{ sender: "ai"; type: "text"; text: string; pulse_node: string; cline_result?: unknown }> {
  // SYSTEM IDENTITY (owner directive 2026-12-11): คำถาม "DNA OS คือระบบอะไร /
  // ระบบทำอะไรได้บ้าง / มีฟีเจอร์อะไร" ตอบด้วยข้อความธุรกิจชุดเดียวกับ
  // systemGuideResult() — ไม่มีจำนวนโมดูล/ไดรเวอร์/อีเวนต์ ไม่มีรายการที่ยังไม่มี
  // และไม่ลิงก์ /api/v1/capabilities หรือ registry/existence.json
  return {
    sender: "ai",
    type: "text",
    pulse_node: "module:cognitive/pipeline.answerCapabilityQuestion",
    text: SYSTEM_GUIDE_TEXT,
    cline_result: systemGuideResult(),
  };
}
/**
 * คำตอบเมื่อระบบอ่านข้อมูลจริงแล้วตอบไม่ได้ และผู้เรียกปิด AI fallback
 * (Workspace core): บอกตรง ๆ ว่าอ่านอะไรไปแล้วและข้อมูลส่วนใดขาด
 * ไม่เดาคำตอบและไม่เรียกโมเดลใด ๆ
 */
function answerInsufficientEvidence(
  message: string,
  objective: { type?: string } | null,
): { sender: "ai"; type: "text"; text: string; pulse_node: string } {
  const lines = [
    "ยังตอบไม่ได้จากข้อมูลจริงในระบบ — และระบบไม่เรียก AI มาตอบแทน",
    `• ชนิดคำถามที่ resolve ได้: ${objective?.type ?? "general"} (ไม่ตรงความสามารถที่ลงทะเบียนใน registry/existence.json)`,
    "• ค้นคู่ค้า/งาน/บทสนทนาด้วยคำค้นจากประโยคแล้ว: ไม่มีรายการที่ตรง",
    "• เอกสาร/การเงิน/คำสั่งธุรกิจ: ไม่ใช่คำสั่งที่ reader เดิมในทะเบียนรับผิดชอบ",
    `ข้อมูลที่ขาด: reader หรือทะเบียนที่ผูกกับคำถามนี้ (คำถาม: "${message.slice(0, 80)}")`,
    "ระบุชื่อ entity / เลขเอกสาร / ช่วงเวลา หรือชื่อ capability ที่ต้องการ แล้วระบบจะอ่านจาก reader เดิมให้",
  ];
  return {
    sender: "ai",
    type: "text",
    text: lines.join("\n"),
    pulse_node: "module:cognitive/pipeline.answerInsufficientEvidence",
  };
}

export async function answerAccountQuestion(
  transport?: ClineWorkerTransport | null,
): Promise<{ sender: "ai"; type: "text"; text: string; pulse_node: string } | null> {
  if (!transport?.origin) return null;
  const headers = { cookie: transport.cookie ?? "" };
  const get = async <T,>(path: string): Promise<T | null> => {
    try {
      const res = await fetch(new URL(path, transport.origin), { headers, cache: "no-store" });
      if (!res.ok) return null;
      return (await res.json()) as T;
    } catch { return null; }
  };
  const [identity, settings] = await Promise.all([
    get<{ hasIdentity?: boolean }>("/api/account/identity"),
    get<{ ok?: boolean; identity?: { display_name?: string | null; email?: string | null } | null; companies?: { name?: string }[]; business_profiles?: { company_name?: string | null; verified_status?: string | null }[] }>("/api/account/settings"),
  ]);
  if (!settings?.ok) return null;
  const lines: string[] = ["สถานะบัญชีของคุณ (อ่านจาก /api/account/identity + /api/account/settings เดิมด้วยสิทธิ์ของบัญชีที่ล็อกอินอยู่):"];
  lines.push(settings.identity ? `• ผู้ใช้: ${settings.identity.display_name ?? "-"}${settings.identity.email ? ` (${settings.identity.email})` : ""}` : "• ยังไม่พบ identity ผูกกับบัญชีนี้");
  lines.push(`• มี identity ในระบบ: ${identity?.hasIdentity ? "มี" : "ไม่มี/ตรวจไม่ได้"}`);
  lines.push(`• บริษัทในขอบเขตบัญชีนี้: ${(settings.companies ?? []).length} แห่ง`);
  for (const p of settings.business_profiles ?? []) {
    lines.push(`• โปรไฟล์ธุรกิจ: ${p.company_name ?? "-"} — สถานะยืนยัน: ${p.verified_status ?? "-"}`);
  }
  lines.push("(ข้อมูลส่วนบุคคลของบัญชีนี้เท่านั้น — ไม่ผ่าน AI Gateway)");
  const accFields = [
    { kind: "field" as const, id: "account-user", label: "ผู้ใช้บัญชีนี้", value: settings.identity ? `${settings.identity.display_name ?? "-"}${settings.identity.email ? ` (${settings.identity.email})` : ""}` : "ยังไม่พบ identity ผูกกับบัญชีนี้" },
    { kind: "field" as const, id: "account-identity", label: "มี identity ในระบบ", value: identity?.hasIdentity ? "มี" : "ไม่มี/ตรวจไม่ได้" },
    { kind: "field" as const, id: "account-companies", label: "บริษัทในขอบเขตบัญชี", value: `${(settings.companies ?? []).length} แห่ง` },
    ...(settings.business_profiles ?? []).map((p, i) => ({ kind: "field" as const, id: `account-profile-${i}`, label: "โปรไฟล์ธุรกิจ", value: `${p.company_name ?? "-"} — สถานะยืนยัน: ${p.verified_status ?? "-"}` })),
  ];
  return {
    sender: "ai", type: "text", pulse_node: "module:cognitive/pipeline.answerAccountQuestion", text: lines.join("\n"),
    cline_result: { type: "sections", blocks: [{ kind: "fields", id: "account.summary", title: "สถานะบัญชีของคุณ", fields: accFields }] },
  } as { sender: "ai"; type: "text"; text: string; pulse_node: string; cline_result?: unknown };
}

/**
 * สถานะการเชื่อมต่อของบัญชีปัจจุบัน — อ่านด้วยกลไกชุดเดียวกับหน้า
 * /workspace/plugins (loadConnectors + platformAccounts ของเจ้าของบัญชี +
 * ตรวจ LINE verified) โดยใช้รหัสผู้ใช้ที่ route เดิมส่งมาใน workerTransport
 * (ผู้ใช้ที่ยืนยันตัวตนแล้วเท่านั้น) — ไม่ผ่าน AI, ไม่แตะข้อมูลลับ: แสดงเฉพาะ
 * ชื่อบริการ / บัญชีภายนอก / สถานะ normalized แบบเดียวกับที่หน้านั้นแสดง
 * fail-closed: อ่านไม่ได้ = คืน null เพื่อจบด้วยข้อความยืนยันตัวตนเดิม
 */
const CONNECTION_STATE_LABEL: Record<string, string> = {
  connected: "เชื่อมต่อแล้ว",
  partial: "เชื่อมต่อแล้ว · ยังไม่เปิดใช้งาน",
  error: "การเชื่อมต่อล้มเหลว",
  not_connected: "ยังไม่เชื่อมต่อ",
};
export async function answerAccountConnectionsQuestion(
  transport?: ClineWorkerTransport | null,
): Promise<{ sender: "ai"; type: "text"; text: string; pulse_node: string } | null> {
  const ownerUserId = transport?.userId;
  if (!ownerUserId) return null;
  const db = supabaseAdmin();
  const lines: string[] = ["บริการที่บัญชีของคุณเชื่อมต่อไว้ (อ่านจากกลไกเดียวกับหน้า /workspace/plugins):"];
  const rows: { displayName: string; state: string; familyLabel: string; accounts: { id: string; label: string | null }[] }[] = [];
  try {
    const connectors = await loadConnectors(db);
    const bySlug = new Map(connectors.map((c) => [c.slug, c]));
    const ownSlug = new Map<string, string | null>();
    const external = new Map<string, { id: string; label: string | null }[]>();
    const lineAccounts = await listOwnedPlatformAccounts(db, ownerUserId, "line");
    let lineVerified: boolean | null = false;
    if (lineAccounts.length > 0) {
      external.set("line", lineAccounts.map((a) => ({ id: a.externalAccountId, label: a.label })));
      const { data, error } = await db
        .from("line_channels")
        .select("channel_id")
        .in("channel_id", lineAccounts.map((a) => a.externalAccountId))
        .not("token_verified_at", "is", null)
        .limit(1);
      lineVerified = error ? null : Boolean(data?.length);
    }
    const kodchat = await getOwnedKodchatAccount(db, ownerUserId);
    if (kodchat) {
      ownSlug.set("kodchat", kodchat.connectorSlug);
      external.set("kodchat", [{ id: kodchat.externalAccountId, label: kodchat.label }]);
    }
    for (const provider of ["facebook", "tiktok"] as const) {
      const own = await getOwnedPlatformAccount(db, ownerUserId, provider);
      if (own) {
        ownSlug.set(provider, own.connectorSlug);
        external.set(provider, [{ id: own.externalAccountId, label: own.label }]);
      }
    }
    const stateOf = (connector: { status: string; enabled: boolean } | undefined | null, unavailable = false): string =>
      unavailable ? "ยังยืนยันสถานะไม่ได้"
      : !connector ? "not_connected"
      : connector.status === "error" ? "error"
      : connector.status === "connected" ? (connector.enabled ? "connected" : "partial")
      : "not_connected";
    let shown = 0;
    for (const tool of TOOLS) {
      if (["database", "cloud", "development", "automation"].includes(tool.capability)) continue;
      const isAccountScoped = ["kodchat", "facebook", "tiktok"].includes(tool.id);
      const connector = tool.id === "line"
        ? (lineVerified ? { status: "connected", enabled: true } : null)
        : isAccountScoped ? bySlug.get(ownSlug.get(tool.id) ?? "")
        : bySlug.get(tool.id);
      const unavailable = tool.id === "line" && lineVerified === null;
      const state = stateOf(connector, unavailable);
      const accounts = external.get(tool.id) ?? [];
      // คำถามถามเฉพาะที่เชื่อมต่อไว้แล้ว: บริการที่ไม่มีแถว connector และไม่มี
      // บัญชีของเจ้าของรายนี้ ไม่ใช่รายการเชื่อมต่อ จึงไม่แสดง (สถานะของบริการ
      // ที่เหลืออ่านจากแถวจริงชุดเดียวกับหน้า /workspace/plugins)
      if (!connector && accounts.length === 0 && !unavailable) continue;
      const displayName = tool.id === "line" ? "LINE Official Account" : tool.id === "facebook" ? "Facebook Page" : tool.name;
      const familyLabel = CAPABILITIES[tool.capability]?.label ?? tool.capability;
      rows.push({ displayName, state, familyLabel, accounts });
      lines.push(`• ${displayName} — ${CONNECTION_STATE_LABEL[state] ?? state} (${familyLabel})`);
      for (const acc of accounts) lines.push(`  บัญชีที่เชื่อมต่อ: ${acc.label ?? displayName}${acc.id ? ` (${acc.id})` : ""}`);
      shown += 1;
    }
    if (shown === 0) lines.push("• ยังไม่มีบริการเชื่อมต่อในบัญชีนี้");
  } catch {
    return null;
  }
  lines.push("(สถานะจริงชุดเดียวกับ /workspace/plugins ของบัญชีเดียวกัน — ไม่แสดงข้อมูลลับใด ๆ และไม่ผ่าน AI Gateway)");
  const connFields = rows.map((r, i) => ({ kind: "field" as const, id: `conn-${i}`, label: r.displayName, value: `${CONNECTION_STATE_LABEL[r.state] ?? r.state} (${r.familyLabel})${r.accounts.length ? ` · บัญชีที่เชื่อมต่อ: ${r.accounts.map((a) => a.label ?? r.displayName).join(", ")}` : ""}` }));
  return {
    sender: "ai", type: "text", pulse_node: "module:cognitive/pipeline.answerAccountConnectionsQuestion", text: lines.join("\n"),
    cline_result: {
      type: "sections",
      blocks: [
        { kind: "fields", id: "account.connections.owned", title: "บริการที่บัญชีนี้เชื่อมต่อไว้", fields: connFields },
        { kind: "lines", id: "account.connections.how", title: "ช่องทางตั้งค่าเดิม", items: [
          { kind: "text" as const, id: "conn-setup", text: "จัดการการเชื่อมต่อที่หน้า /workspace/plugins เดิม (ชื่อบริการ + สถานะชุดเดียวกัน ไม่แสดงข้อมูลลับ)" },
        ] },
      ],
    },
  } as { sender: "ai"; type: "text"; text: string; pulse_node: string; cline_result?: unknown };
}

export async function runCognitivePipeline(
  message: string,
  contactContext?: string | null,
  sessionKey?: string | null,
  knownCustomer?: { id: string; name: string } | null,
  gatewayContext?: GatewayContext,
  workerTransport?: ClineWorkerTransport,
  // Workspace selection contract: เมื่อ false ระบบจะไม่เรียก Cline/AI ใด ๆ
  // แทนคำตอบที่หาไม่พบ แต่จะรายงานว่าข้อมูลส่วนใดขาด (ค่าเริ่มต้น = พฤติกรรมเดิม
  // สำหรับผู้เรียกอื่น เช่น /ask)
  opts?: { allowAiFallback?: boolean; allowGroundedWeather?: boolean },
): Promise<PipelineResult> {
  // Central Intent Dispatcher, checked first — see classifyClientCommand()'s
  // header comment.
  const clientDirective = classifyClientCommand(message);
  if (clientDirective.back || clientDirective.window_action || clientDirective.external_url || clientDirective.screen_vision || clientDirective.open_app || clientDirective.line_copilot) {
    const label = clientDirective.back ? "ย้อนกลับให้แล้วครับ"
      : clientDirective.window_action === "minimize" ? "ย่อหน้าต่างให้แล้วครับ"
      : clientDirective.window_action === "maximize" ? "ขยายเต็มจอให้แล้วครับ"
      : clientDirective.window_action === "close" ? "ปิดแอปให้แล้วครับ"
      : clientDirective.external_url ? "เปิดให้แล้วครับ"
      : clientDirective.screen_vision ? "กำลังอ่านหน้าจอให้ครับ..."
      : clientDirective.open_app ? `กำลังเปิด ${clientDirective.open_app} ให้ครับ...`
      : clientDirective.line_copilot ? "กำลังเปิด LINE และอ่านแชทให้ครับ..."
      : "รับทราบครับ";
    return { sender: "ai", type: "text", text: label, ...clientDirective };
  }
  if (HOME_PATTERN.test(message)) {
    return { sender: "ai", type: "text", text: "กลับหน้าหลักให้แล้วครับ", navigate_url: "/admin/relationships", pulse_node: clientDirective.pulse_node };
  }

  const sessionReply = answerSessionStatus(message, sessionKey);
  if (sessionReply) return { sender: "ai", type: "text", text: sessionReply };

  return runCognitiveCore(message, contactContext, sessionKey, knownCustomer, gatewayContext, workerTransport, opts);
}

function answerSessionStatus(message: string, sessionKey?: string | null): string | null {
  const command = message.trim().replace(/[?？]+$/, "").trim();
  const requested = command.match(/^ยกเลิกรายการค้าง\s+(.+)$/)?.[1];
  if (requested || /^(ยกเลิก|ไม่เอา|ไม่ต้อง|ไม่|ยกเลิกรายการค้าง)$/.test(command)) {
    const actions = sessionKey?.trim() ? [...new Set(whatIsPending(sessionKey))] : [];
    if (!actions.length) return "ไม่มีรายการค้างในเซสชันนี้";
    const action = requested ?? (actions.length === 1 ? actions[0] : undefined);
    if (!action) return "ระบุชื่อรายการที่จะยกเลิก\n" + actions.join("\n");
    if (!actions.includes(action)) return "ไม่พบรายการค้างชื่อนี้ในเซสชัน";
    cancelPending(action, sessionKey);
    return "ยกเลิกรายการค้างแล้ว · " + action;
  }
  if (!sessionKey?.trim()) return null;

  switch (command) {
    case "มีอะไรค้างอยู่":
    case "ดูรายการค้าง":
      return whatIsPending(sessionKey).join("\n") || "ไม่มีรายการค้างในเซสชันนี้";
    case "ยกเลิกอะไรไปแล้ว":
    case "ดูรายการที่ยกเลิก":
      return whatWasCancelled(sessionKey).join("\n") || "ยังไม่มีรายการที่ยกเลิกในเซสชันนี้";
    case "ตอนนี้กำลังทำอะไร":
    case "เป้าหมายปัจจุบัน":
      return whatIsCurrentGoal(sessionKey) ?? "ยังไม่มีเป้าหมายในเซสชันนี้";
    case "อะไรเปลี่ยนไป":
    case "ดูสถานะที่เปลี่ยน":
      return whatChanged(sessionKey).map(({ field, from, to }) =>
        (field === "debt_status" ? "สถานะหนี้" : field === "document_status" ? "สถานะเอกสาร" : field)
          + " · " + from + " → " + to,
      ).join("\n") || "ยังไม่มีสถานะที่เปลี่ยนในเซสชันนี้";
    default:
      return null;
  }
}

async function runCognitiveCore(
  message: string,
  contactContext?: string | null,
  sessionKey?: string | null,
  knownCustomer?: { id: string; name: string } | null,
  gatewayContext?: GatewayContext,
  workerTransport?: ClineWorkerTransport,
  opts?: { allowAiFallback?: boolean; allowGroundedWeather?: boolean },
): Promise<PipelineResult> {
  const allowAiFallback = opts?.allowAiFallback !== false;
  // Owner directive (2026-08-01): "เกี่ยวกับเรื่องการเงินเอกสารไม่ต้องให้ ai
  // เข้ามาอยู่...มันเป็นตรรกะการบวกเลขเฉยๆ" — when the caller already knows
  // exactly which customer this is (e.g. an Action Bar button clicked from
  // inside that customer's own relationship view), seed the session with
  // that id BEFORE the AI ever sees the message. cognitive/planner/engine.ts
  // already skips identity.resolve entirely whenever objective.who_id is
  // set (`skipResolve = !!objective.who_id`) — this was already the
  // deterministic override path, it just never received a real id from any
  // UI button, so every document.create still went through AI name-matching
  // even when the identity was 100% known in code already (the real cause
  // of the 2026-07-31 wrong-company invoice/receipt incident).
  if (knownCustomer?.id) {
    // The context tracks the current subject — only re-seed the session
    // when the provided customer is the same subject.
    if (!hasWho(sessionKey) || isSameSubject(knownCustomer.name, sessionKey)) {
      newSession(knownCustomer.name, sessionKey, knownCustomer.id);
    }
  }

  // Real bug, owner-reported 2026-07-30: "เปิดไปหน้าแอดมินหน่อย" fell through
  // to the LLM fallback entirely (no deterministic check recognized it as a
  // navigation command at all — the previous navigate_url logic only fired
  // AFTER the full cognitive pipeline resolved a business entity, e.g.
  // asking about a job/material), which then wrongly told the OWNER to
  // "contact the system owner." Real, deterministic intercept for ANY
  // "เปิดหน้า X / ไปหน้า X" phrasing across every real admin route, checked
  // before anything else — never let a screen-navigation request reach the
  // AI at all.
  const navIntercept = tryNavigationIntercept(message);
  if (navIntercept) return navIntercept;

  // DNA OS controlled external interpretation.
  // Independent of unrestricted AI fallback.
  // Connect the existing weather capability to the internal Workspace
  // processing path: Workspace mode (allowAiFallback === false) enables
  // grounded weather unless it is explicitly disabled.
  const allowGroundedWeather =
    opts?.allowGroundedWeather === true ||
    (opts?.allowAiFallback === false && opts?.allowGroundedWeather !== false);
  if (
    allowGroundedWeather &&
    gatewayContext?.ownerId &&
    gatewayContext?.sessionId &&
    !knownCustomer &&
    !contactContext &&
    !/^DELETE:/i.test(message.trim()) &&
    WEATHER_PATTERN.test(normalizeThaiColloquial(message)) &&
    !FUEL_PRICE_PATTERN.test(message) &&
    !EXCHANGE_RATE_PATTERN.test(message)
  ) {
    try {
      const { answerGroundedWeather } =
        await import("@/cognitive/weather-grounded-answer");

      const grounded = await answerGroundedWeather(
        message,
        gatewayContext
      );

      if (grounded.ok) {
        return {
          sender: "ai",
          type: "text",
          text: grounded.text
        };
      }

      if (
        grounded.error === "CLARIFICATION_REQUIRED" ||
        grounded.error === "AMBIGUOUS_LOCATION" ||
        grounded.error === "LOCATION_NOT_FOUND"
      ) {
        return {
          sender: "ai",
          type: "text",
          text: "ต้องการตรวจสอบสภาพอากาศที่จังหวัดหรือเมืองไหน และวันไหนครับ"
        };
      }

      return {
        sender: "ai",
        type: "text",
        text: "ยังตรวจสอบข้อมูลพยากรณ์อากาศให้ครบถ้วนไม่ได้ครับ กรุณาลองอีกครั้ง"
      };
    } catch (err) {
      console.error("[weather] grounded weather failed:", err);
      return {
        sender: "ai",
        type: "text",
        text: "ขณะนี้ยังตรวจสอบข้อมูลสภาพอากาศไม่ได้ครับ กรุณาลองอีกครั้ง"
      };
    }
  }

  const factReply = await answerExternalFact(message, knownCustomer);
  if (factReply) return factReply;

  if (/^DELETE:/.test(message)) {
    const [, table, id] = message.match(/^DELETE:(\w+):(.+)$/) ?? [];
    if (table && id) {
      return {
        sender: "ai",
        type: "text",
        text: `คำสั่งลบ ${table}:${id} ต้องผ่าน confirmation flow ก่อน execute`,
      };
    }
  }

  const enriched = enrichWithTranslator(operatingIntent(message, sessionKey), message);
  const memory = getMemory(sessionKey);

  if (enriched.intent_type === "navigation") {
    resetMemory(sessionKey);
    // CONTEXT ENGINE — navigation resets the world context too.
    clear(sessionKey);
    return { sender: "ai", type: "command", command: "CLEAR_SCREEN" };
  }

  const session = toSession(memory);
  // CONTEXT ENGINE — a context that has not been updated for 5 minutes is
  // stale: reset it before it is read again. Otherwise adopt the context's
  // tracked identity into the session seed when the session has none.
  if (isStale(sessionKey)) clear(sessionKey);
  const ctx = get(sessionKey);
  if (!session.who && ctx.who) session.who = ctx.who;
  if (!session.who_id && ctx.who_id) session.who_id = ctx.who_id;
  const objective = resolveObjective(enriched, session);
  const dbResults = await fetchForSituation(objective.who, objective.who_id, enriched.what, enriched.intent_id ?? null);
  const situationInput: SituationInput = {
    objective_id: objective.id,
    intent_type: enriched.intent_type,
    who: objective.who,
    who_id: objective.who_id,
    what: enriched.what,
    action: enriched.action,
    raw_input: enriched.raw_input,
    session_history: memory.previous_goals,
    db_results: dbResults,
  };

  const rawWorldState = buildSituation(situationInput);
  const worldState = enrichWithMemory(rawWorldState, sessionKey);
  const hypotheses = generateHypotheses(worldState);
  const goal = toGoal(enriched);
  const reasoning = reason(goal, session);
  // CONTEXT ENGINE — connect the Goal Engine's goal output into the context
  updateFromGoal(toContextGoalOutput(goal), sessionKey);
  const decision: Decision = {
    decision: reasoning.decision,
    tools_needed: reasoning.plan.map((s) => s.tool),
    execution_mode: reasoning.plan.length > 1 ? "parallel" : "sequential",
    ask_user: reasoning.need_more_info,
    workspace_action: reasoning.workspace_action,
    next_actions: reasoning.next_actions,
  };
  const executionPlan = plan(decision, objective, WORKFLOWS);
  const executionResults = await executePlan(executionPlan, worldState, sessionKey);
  // CONTEXT ENGINE — connect the Executor's results into the context
  updateFromExecutor(toExecutorResultList(executionResults), sessionKey);
  const evaluation = evaluate(executionResults, worldState, executionPlan.expected_result, objective.success_criteria);
  const reflection = reflect(executionResults as ExecutionResult[], worldState, decision.decision);
  const learned = learn(reflection, evaluation);

  applyReflection(reflection, sessionKey);

  // SELF / ACCOUNT STATUS — gate on objective.type (INTENT_CATALOG เดิม) ก่อน
  // ask_user/Cline/board/Gateway ทุกชั้น: planner/reasoning อาจสร้าง ask_user
  // หรือ workflow plan ให้ objective กลุ่มนี้โดยไม่ตั้งใจ จึงจบตรงนี้ด้วย
  // registry/account routes เดิมเท่านั้น (public vs personal แยกตามสิทธิ์เดิม)
  if (objective.type === "review_capabilities") {
    const capAnswer = await answerCapabilityQuestion();
    if (capAnswer) return capAnswer;
  }
  if (objective.type === "review_account") {
    // คำถามเฉพาะ "บัญชีของฉันเชื่อมต่อกับอะไรไว้แล้วบ้าง" = วลีที่ลงทะเบียนใน
    // INTENT_CATALOG เดิมแล้ว — ตอบด้วยสถานะการเชื่อมต่อจริงชุดเดียวกับหน้า
    // /workspace/plugins แทนสถานะบัญชีทั่วไป · วลีอื่นคงพฤติกรรมเดิม
    if (message.includes("เชื่อมต่อกับอะไรไว้แล้วบ้าง")) {
      const connAnswer = await answerAccountConnectionsQuestion(workerTransport);
      if (connAnswer) return connAnswer;
    }
    const accAnswer = await answerAccountQuestion(workerTransport);
    if (accAnswer) return accAnswer;
    return { sender: "ai" as const, type: "text" as const, text: "อ่านสถานะบัญชีไม่สำเร็จครับ — ระบบยืนยันตัวตนจากบัญชีที่ล็อกอินอยู่ก่อน จึงยังไม่แสดงข้อมูลบัญชีใด ๆ (ไม่ผ่าน AI Gateway)", pulse_node: "module:cognitive/pipeline.answerAccountQuestion" };
  }

  if (executionPlan.ask_user) {
    // OWNER WORKSPACE AI TOOL INTEGRATION: reasoning ติดปัญหา "ของใครครับ"
    // (identity ขาดจาก memory) → ถ้ามี Cline transport ให้ Cline ลองจัดการ
    // ก่อน (มี session context ต่อเนื่อง + ask-back เมื่อกำกวมจริง) —
    // fail-closed: Cline ไม่ตอบ → คำถามเดิมถูกส่งกลับเหมือนทุกพฤติกรรมก่อนหน้า
    if (workerTransport && allowAiFallback) {
      const clineMemory = getMemory(sessionKey);
      const clineReply = await runOwnerClineWithFallback(message, {
        sessionKey,
        transport: workerTransport,
        who: clineMemory.who,
        whoId: clineMemory.who_id ?? null,
      });
      if (clineReply) {
        return {
          sender: "ai" as const,
          type: "text" as const,
          text: clineReply.text,
          pulse_node: "module:app/api/chat/_lib/clineWorker",
          cline_result: clineReply.result ?? null,
        };
      }
    }
    return { sender: "ai", type: "text", text: executionPlan.ask_user };
  }

  if (executionPlan.workflow_id === "none") {
    // SELF / ACCOUNT STATUS (existing objectives from INTENT_CATALOG):
    // คำถามความสามารถระบบ + สถานะบัญชีตอบจาก registry/account routes เดิม
    // โดยตรง — ไม่ผ่าน Cline/AI Gateway (objective.type คือ gate เดิม
    // ไม่ใช่ตัวจำแนกประโยคใหม่)
    if (objective.type === "review_capabilities") {
      const capAnswer = await answerCapabilityQuestion();
      if (capAnswer) return capAnswer;
    }
    if (objective.type === "review_account") {
      if (message.includes("เชื่อมต่อกับอะไรไว้แล้วบ้าง")) {
        const connAnswer = await answerAccountConnectionsQuestion(workerTransport);
        if (connAnswer) return connAnswer;
      }
      const accAnswer = await answerAccountQuestion(workerTransport);
      if (accAnswer) return accAnswer;
    }

    // DETERMINISTIC DOCUMENT Q&A FIRST (owner mission 2026-10-10): คำถามธุรกิจ
    // เรื่องเอกสารที่มีข้อมูลจริงอยู่แล้วต้องตอบจาก Business Engine ก่อน — ไม่ต้อง
    // ใช้ AI ไม่สร้างข้อมูลเอง ไม่แตะยอด (engines/documents/qa.ts อ่าน canonical
    // record อย่างเดียว และ null ทันทีถ้าไม่ใช่คำถามแนวนี้)
    const docAnswer = await answerDocumentQuestion(message);
    if (docAnswer) return { sender: "ai" as const, type: "text" as const, text: docAnswer };

    // OWNER BUSINESS ROUTING FIX (2026-10-11): คำสั่งดูข้อมูลบริษัท/คู่ค้าแบบ
    // ภาษาคน ("เปิดข้อมูลบริษัท ช.ธวัชชัยการช่าง") → business readers เดิม
    // (partner.find/profile/timeline ผ่าน dispatcher) — deterministic, READ-ONLY,
    // ไม่ผ่าน AI Gateway: เคยตกหลุม answerWithAi → openai 429 บน production
    const companyAnswer = await answerCompanyInfoQuestion(message, { sessionKey });
    if (companyAnswer) return companyAnswer;

    // CONNECTION PANEL (existing /workspace/plugins elements) ใน branch นี้เอง:
    // คำถามเชื่อมต่อ/ตั้งค่าบริการไม่ว่าจะ objective แบบไหน ถ้า pipeline เดิม
    // ตอบไม่ได้ต้องจบตรงนี้ด้วยองค์ประกอบหน้าจอเดิม ไม่หลุดไป Cline/Gateway
    const connBlocks = connectionPanelBlocks(message);
    if (connBlocks.length > 0) {
      return {
        sender: "ai" as const,
        type: "text" as const,
        text: "วิธีเชื่อมต่อ/ตั้งค่าบริการ — ดูรายละเอียดและเปิดหน้าต่างเชื่อมต่อจริงจากบล็อกด้านล่างครับ",
        pulse_node: "module:app/api/chat/_lib/connectionPanelResult",
        cline_result: { type: "sections", blocks: connBlocks },
      } as any;
    }

    // OWNER WORKSPACE AI TOOL INTEGRATION (2026-10-11): คำสั่งที่ deterministic
    // paths ตอบไม่ได้ (บริบทหลายขั้น/ต้องค้นหลายคำสั่ง) → ส่งต่อให้ **Cline**
    // (AI ที่ owner ติดตั้งจริง) คิดและเรียก business.dispatch ผ่าน owner
    // session — ไม่มี AI runtime ใหม่ ไม่มี reader/writer ใหม่ · fail-closed:
    // ไม่มี cline binary (เช่นบน Railway) / timeout / ตอบไม่เป็น JSON → null
    // → เส้นทางเดิม (classifyIntentViaAi/answerWithAi/bridge/owner-runtime) ต่อตามเดิม
    if (workerTransport && allowAiFallback) {
      const clineMemory = getMemory(sessionKey);
      const clineReply = await runOwnerClineWithFallback(message, {
        sessionKey,
        transport: workerTransport,
        who: clineMemory.who,
        whoId: clineMemory.who_id ?? null,
      });
      if (clineReply) {
        return {
          sender: "ai" as const,
          type: "text" as const,
          text: clineReply.text,
          pulse_node: "module:app/api/chat/_lib/clineWorker",
          cline_result: clineReply.result ?? null,
        };
      }
    }

    // Workspace selection contract: เมื่อผู้เรียกปิด AI fallback (Workspace)
    // ระบบต้องไม่ถาม LLM แทน reader/registry ที่ตอบไม่ได้ — จบด้วยรายงาน
    // หลักฐานว่าได้อ่านอะไรไปแล้วและข้อมูลใดยังขาด
    if (!allowAiFallback) return answerInsufficientEvidence(message, objective);

    // Real gap, owner-reported 2026-07-30 — see classifyIntentViaAi()'s own
    // comment: before just talking about the message, check whether it
    // actually intends one of the real, already-built client actions
    // (open_app/external_url/window_action/screen_vision) that the exact-
    // regex Central Intent Dispatcher (classifyClientCommand) might have
    // missed due to looser phrasing. Only ever executes real capabilities —
    // never invents new ones.
    const aiAction = await classifyIntentViaAi(message, gatewayContext);
    if (aiAction?.action === "open_app" && aiAction.app_name) {
      return { sender: "ai", type: "text", text: `กำลังเปิด ${aiAction.app_name} ให้ครับ...`, open_app: aiAction.app_name, pulse_node: "module:src-tauri/src/lib.rs" };
    }
    if (aiAction?.action === "external_url" && aiAction.url) {
      return { sender: "ai", type: "text", text: "เปิดให้แล้วครับ", external_url: aiAction.url };
    }
    if (aiAction?.action === "window_action" && aiAction.window_action) {
      const label = aiAction.window_action === "minimize" ? "ย่อหน้าต่างให้แล้วครับ"
        : aiAction.window_action === "maximize" ? "ขยายเต็มจอให้แล้วครับ"
        : "ปิดแอปให้แล้วครับ";
      return { sender: "ai", type: "text", text: label, window_action: aiAction.window_action, pulse_node: "module:src-tauri/src/lib.rs" };
    }
    if (aiAction?.action === "screen_vision") {
      return { sender: "ai", type: "text", text: "กำลังอ่านหน้าจอให้ครับ...", screen_vision: true, screen_vision_goal: aiAction.goal, pulse_node: "module:app/api/admin/screen-vision/route.ts" };
    }
    return answerWithAi(message, contactContext, gatewayContext);
  }

  const board = composeBoard(worldState, hypotheses, executionResults, reflection, memory.turn_count + 1);
  board.debug = { ...board.debug, objective: objective.type, workflow: executionPlan.workflow_id, learning: learned };
  if (executionResults.some(({ tool }) =>
    tool === "debt.query" || isDocumentLookup(tool) || tool === "partner.list" || tool === "customer.list",
  )) {
    return board;
  }
  // OWNER WORKSPACE AI TOOL INTEGRATION: จุดนี้คือจุดทุก deterministic path
  // (client directive, navigation, board Q&A, workflow, capability dispatcher,
  // reasoning) "ตอบไม่ได้จริง" และกำลังจะ fallback เป็น board overview ชุด
  // เดิม — ถ้ามี Cline transport ให้ Cline ลองคิด/ค้นก่อน (สั่งอ่านอย่างเดียว
  // ผ่าน business.dispatch) แล้วค่อยตกกลับเป็น board เมื่อ Cline ไม่ตอบ
  // (fail-closed เหมือนเดิม) · objective "workspace" = ถามสถานะหน้าเวิร์กสเปซ
  // ตรง ๆ  board คือคำตอบที่ถูกต้องอยู่แล้ว ไม่ต้องส่งให้ Cline
  if (workerTransport && allowAiFallback && objective.type !== "workspace") {
    const clineMemory = getMemory(sessionKey);
    const clineReply = await runOwnerClineWithFallback(message, {
      sessionKey,
      transport: workerTransport,
      who: clineMemory.who,
      whoId: clineMemory.who_id ?? null,
    });
    if (clineReply) {
      return {
        sender: "ai" as const,
        type: "text" as const,
        text: clineReply.text,
        pulse_node: "module:app/api/chat/_lib/clineWorker",
        cline_result: clineReply.result ?? null,
      };
    }
  }
  return board;
}

// Real bug, owner-reported 2026-07-30: asking "ถาม AI" a free-text question
// ("พี่หนุ่มมีหน้าที่อะไร เป็นใครในระบบบริษัท DNA OS") crashed outright
// ("เชื่อมต่อไม่สำเร็จ ลองใหม่อีกครั้งครับ") — this called the Anthropic SDK
// directly and synchronously with no try/catch, and ANTHROPIC_API_KEY was
// never actually set (confirmed: zero occurrences in .env.local). The
// LINE-webhook side of this exact problem was already fixed 2026-07-25 by
// moving to local Ollama via an async ai_tasks queue (owner: "ย้ายทุกอย่างมา
// ประมวลผลในเครื่อง Mac") — but that queue pattern doesn't fit here: this is
// an admin sitting in front of the screen waiting for an answer right now,
// not a customer who can wait for a 20-second poll cycle. Since this Next.js
// server itself now runs AS the desktop app on the owner's own Mac (Tauri
// wrap, 2026-07-30), it can reach http://localhost:11434 (Ollama) directly
// and synchronously — something a Supabase Edge Function never could.
// Real fallback chain: try cloud Claude only if a key is actually configured,
// otherwise (or on any failure) call the same local "thawatchai" model the
// LINE conversational-fallback already uses — never let this throw
// unhandled up to the frontend again.
// Real bug, owner-reported 2026-07-30: asked "วันนี้วันที่เท่าไหร่" and the
// LLM hallucinated a completely wrong date ("30 ตุลาคม 2566" — Oct 2023) —
// an LLM has no real clock, it only guesses from training data unless told.
// A narrow regex-matched "what's today's date" check (app/api/chat/route.ts)
// only catches ONE specific phrasing; this is the real, general fix — the
// actual current Thai date/time (real system clock, Buddhist Era via
// th-TH locale) is now injected into EVERY LLM system prompt here, so any
// question that touches date/time context (however it's phrased) is
// grounded in the real calendar instead of the model's own guess.
function currentThaiDateTimeContext(): string {
  const now = new Date();
  const dateStr = now.toLocaleDateString("th-TH", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  const timeStr = now.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" });
  return `วันที่/เวลาปัจจุบันจริง (ใช้ปีพ.ศ.): ${dateStr} เวลา ${timeStr} น. — ห้ามเดาหรือใช้วันที่อื่นเด็ดขาด`;
}

// Real bug, owner-reported 2026-07-30: asked "มีบริการให้เช่าเครื่องจักรไหม"
// and "ขอเบอร์โทรหน่อย" — the AI confidently answered BOTH (one flat "no,
// we don't do that," one invented "LINE only" policy) with zero real data
// behind either claim — this reached answerWithAi with nothing in
// answerExternalFact/operatingIntent to ground it, so the LLM just
// fabricated a definitive-sounding business fact. Same class of problem as
// the earlier date-hallucination bug, but for business capability/policy
// facts instead of dates — and this one is more dangerous since a wrong
// "we don't offer that" or a fake contact policy could actually mislead a
// real customer. Same fix pattern already proven safe on the LINE side
// (supabase/functions/line-webhook-v2/engines/thoughtful-fallback.ts's own
// "ห้ามบอกราคา/จำนวน/ข้อมูลธุรกิจใดๆ ที่ไม่ได้อยู่ในบริบทที่ให้มา" rule):
// forbid asserting ANY business fact not in the given context, explicitly.
// Note: unlike the LINE customer-facing side (where "check with the owner"
// is correct — a real customer isn't the owner), this admin-side prompt
// must never tell the person to check with "the owner," since they ARE the
// owner (see OWNER_IDENTITY_RULE below) — phrased as "say plainly you don't
// have real data for that" instead.
const NO_UNGROUNDED_FACTS_RULE = "ห้ามเด็ดขาด: ห้ามยืนยันหรือปฏิเสธข้อเท็จจริงทางธุรกิจใดๆ (บริการที่มี/ไม่มี, นโยบายติดต่อ, เบอร์โทร, ราคา) ที่ไม่ได้อยู่ในข้อมูลที่ให้มาจริงด้านบนนี้ — ถ้าไม่รู้ ให้บอกตรงๆ ว่าไม่มีข้อมูลจริงเรื่องนี้ในระบบตอนนี้ ห้ามเดาหรือมั่นใจไปเองเด็ดขาด";

// Real bug, owner-reported 2026-07-30: the local model's own baked persona
// (~/dna-os-ollama/Modelfile) introduces itself as "ธวัชชัย" — and it turns
// out the owner's OWN real name is also ธวัชชัย มูลลาด (a genuine
// coincidence, only revealed live in this conversation) — the model got
// confused between "ธวัชชัย = my own assistant name" and "ธวัชชัย = the
// real person I'm talking to," producing a nonsensical reply that addressed
// the owner using its own persona framing. Separately, replies mixed ครับ
// (male) and ค่ะ (female) sentence-ending particles inconsistently across
// turns — never explicitly pinned down. Both fixed as explicit rules here.
// Real bug, owner-reported 2026-07-30: told the assistant to open the admin
// screen and got "ต้องติดต่อเจ้าของระบบเพื่อขอความช่วยเหลือครับ" (please
// contact the system owner for help) — said to the OWNER HIMSELF. This chat
// (the admin secretary chat) is used exclusively by the owner — there is no
// "someone else" to redirect to here, unlike the LINE customer-facing side
// where that phrasing is correct (a real customer isn't the owner). Locked
// explicitly so the LLM fallback never parrots that line back at him again.
const OWNER_IDENTITY_RULE = "กฎสำคัญที่สุด: ผู้ที่คุยกับคุณในแชทนี้คือ \"เฮีย\" เจ้าของระบบ DNA OS ตัวจริง เป็น Owner สิทธิ์สูงสุดเสมอ — ห้ามบอกให้เขา \"ติดต่อเจ้าของระบบ\" หรือ \"ถามเจ้าของระบบ\" เด็ดขาด เพราะเขาคือเจ้าของระบบอยู่แล้ว ถ้าทำอะไรไม่ได้จริงๆ (เช่น เปิดหน้าจอที่ไม่มีอยู่จริง) ให้บอกตรงๆ ว่าทำไม่ได้เพราะอะไร ไม่ใช่ส่งต่อให้คนอื่น";

// Owner request 2026-07-30: "บอก AI ว่าเปิดแอปพลิเคชันได้ ห้ามตอบปฏิเสธว่า
// เปิดไม่ได้อีก" — but a blanket "you may control the entire Mac" framing
// was deliberately NOT adopted here (see src-tauri/src/lib.rs's open_app
// comment for the full reasoning): it would make the model promise things
// nothing in this codebase actually does (clicking inside other apps,
// reading their contents, running arbitrary commands) and risk it claiming
// success on requests that silently do nothing. What's real and deterministic:
// classifyClientCommand() in this file already intercepts "เปิด <ชื่อแอป>"
// BEFORE this LLM fallback ever runs, and actually launches the named macOS
// app via Tauri's real open_app command. This rule only tells the LLM that
// fact accurately, so if it's ever asked "เปิดแอปได้ไหม" in conversation, it
// answers correctly instead of denying a capability that does exist.
const APP_LAUNCH_CAPABILITY_RULE = "ความสามารถจริงที่มีอยู่แล้ว: ระบบนี้เปิดแอปพลิเคชันจริงบนเครื่อง Mac ได้จริง (เช่น เปิด LINE, เปิด Google Chrome) ผ่านคำสั่ง \"เปิด [ชื่อแอป]\" — ถูกดักจับและรันจริงก่อนถึงคุณเสมอ ห้ามตอบปฏิเสธว่าเปิดแอปไม่ได้ แต่ห้ามอ้างว่าทำสิ่งอื่นนอกเหนือจากนี้ได้ (เช่น กดปุ่มในแอปอื่น อ่านเนื้อหาในแอปอื่น สั่งงานทั่วทั้งเครื่อง) เพราะสิ่งเหล่านั้นยังไม่มีจริงในระบบ";

const IDENTITY_RULES = "กฎเรื่องตัวตน: คุณเป็นผู้ช่วย AI เพศชาย ใช้คำลงท้าย \"ครับ\" เท่านั้นเสมอ ห้ามใช้ \"ค่ะ\"/\"คะ\" เด็ดขาด — ถ้าผู้ใช้บอกว่าตัวเองชื่อธวัชชัย (หรือชื่ออื่นใดที่ตรงกับชื่อ AI) นั่นคือชื่อจริงของมนุษย์ที่คุยด้วย ไม่ใช่การอ้างถึงตัวคุณเอง ห้ามสับสน ห้ามพูดราวกับว่าผู้ใช้คือ AI\n\n" + OWNER_IDENTITY_RULE + "\n\n" + APP_LAUNCH_CAPABILITY_RULE;

// Real gap, owner-reported 2026-07-30: "ai ก็ตอบว่าทำไม่ได้ แต่ระบบกูเสือก
// เปิดหน้าเว็บได้อยู่" — the Central Intent Dispatcher (classifyClientCommand,
// above) only catches EXACT regex phrasing ("เปิด LINE"). Looser phrasing
// ("ช่วยเปิดไลน์ให้หน่อยค้าบ") misses every regex, finds no business
// workflow either, and fell all the way to answerWithAi() — a pure
// conversational LLM with zero ability to actually run anything — so it
// replied in prose (often "ทำไม่ได้") while the real open_app/external_url/
// window_action/screen_vision capabilities sat right there, unused, because
// nothing ever asked them to run. This closes that gap WITHOUT inventing new
// capabilities: it asks the SAME local model to classify (not converse)
// whether the message intends one of the real, already-built actions, and
// if so, this function executes that real action for real — the model
// never gets to just talk about doing something the system doesn't
// actually do; it can only select from actions this codebase can actually
// carry out.
type AiActionDirective =
  | { action: "open_app"; app_name: string }
  | { action: "external_url"; url: string }
  | { action: "window_action"; window_action: "minimize" | "maximize" | "close" }
  | { action: "screen_vision"; goal?: string }
  | { action: "none" };

async function classifyIntentViaAi(message: string, gatewayContext?: GatewayContext): Promise<AiActionDirective | null> {
  // Model choice verified live, 2026-07-30: "thawatchai" (the persona/chat
  // model used by answerWithAi() above) reliably answered {"action":"none"}
  // even for a clear "เปิดไลน์" request when asked to classify — its baked
  // persona apparently interferes with a plain structured-classification
  // task. The base "qwen3:8b" model (no persona, already installed for
  // other local-AI work) correctly classified all 4 real test phrasings
  // (open_app/external_url/window_action/none) in live curl tests. Also:
  // `format: "json"` made qwen3:8b return an empty object — omitted here,
  // relying on the prompt's own instruction instead (verified: it does not
  // emit <think> preamble via /api/generate the way its chat mode can).
  const prompt = `ข้อความจากผู้ใช้: "${message}"\n\nระบบนี้มีความสามารถจริงต่อไปนี้เท่านั้น (ไม่มีความสามารถอื่นนอกจากนี้):\n1. เปิดแอปพลิเคชันบนเครื่อง Mac — {"action":"open_app","app_name":"<ชื่อแอปภาษาอังกฤษ เช่น LINE, Google Chrome, Finder>"}\n2. เปิดเว็บไซต์/ค้นหาเว็บ — {"action":"external_url","url":"<URL เต็ม>"}\n3. ย่อ/ขยาย/ปิดหน้าต่างแอปนี้เอง — {"action":"window_action","window_action":"minimize"|"maximize"|"close"}\n4. อ่านหน้าจอปัจจุบันเพื่อช่วยแปล/อธิบาย/ชี้ทางว่าต้องกดตรงไหน — {"action":"screen_vision","goal":"<สิ่งที่ผู้ใช้ต้องการทำบนหน้าจอนี้ ถ้าบอกมา เช่น หา API key, สมัครสมาชิก — ถ้าไม่ได้บอกเป้าหมายชัดเจน ไม่ต้องใส่ goal>"}\n\nถ้าข้อความนี้ตั้งใจสั่งอย่างใดอย่างหนึ่งข้างต้นจริงๆ ตอบ JSON ตามรูปแบบนั้นเท่านั้น ห้ามมีข้อความอื่นปนเลย ถ้าไม่ตรงกับความสามารถใดเลย ตอบ {"action":"none"} เท่านั้น`;
  if (!gatewayContext) return null;
  try {
    const result = await invokeAiGateway({
      ...gatewayContext,
      origin: "cognitive/pipeline.classifyIntentViaAi",
      capability: "intent.classify",
      effect: "classification",
      systemPrompt: "ตอบ JSON เท่านั้น ห้ามสั่ง execute หรือแก้ไขข้อมูล",
      prompt,
    });
    if (!result.ok || !result.output) return null;
    const jsonMatch = result.output.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;
    const parsed = JSON.parse(jsonMatch[0]);
    if (parsed && typeof parsed.action === "string") return parsed as AiActionDirective;
  } catch (err) {
    console.error("[cognitive/pipeline] classifyIntentViaAi failed:", err);
  }
  return null;
}

async function answerWithAi(message: string, contactContext?: string | null, gatewayContext?: GatewayContext) {
  const dateTimeContext = currentThaiDateTimeContext();
  const systemPrompt = contactContext
    ? `คุณคือ DNA OS ผู้ช่วยเจ้าของธุรกิจวัสดุก่อสร้าง จ.ขอนแก่น ตอบสั้นกระชับ ภาษาไทย\n\n${dateTimeContext}\n\n${IDENTITY_RULES}\n\n${NO_UNGROUNDED_FACTS_RULE}\n\nข้อมูลจริงเกี่ยวกับผู้ติดต่อที่กำลังถามถึง (ใช้ตอบ ห้ามเดานอกเหนือจากนี้):\n${contactContext}`
    : `คุณคือ DNA OS ผู้ช่วยเจ้าของธุรกิจวัสดุก่อสร้าง จ.ขอนแก่น ตอบสั้นกระชับ ภาษาไทย\n\n${dateTimeContext}\n\n${IDENTITY_RULES}\n\n${NO_UNGROUNDED_FACTS_RULE}`;

  if (!gatewayContext) {
    return { sender: "ai" as const, type: "text" as const, text: "ตอบไม่ได้ตอนนี้ครับ (ไม่มี AI session context)" };
  }
  const result = await invokeAiGateway({
    ...gatewayContext,
    origin: "cognitive/pipeline.answerWithAi",
    capability: "conversation.answer",
    effect: "draft",
    systemPrompt,
    prompt: `คำถาม: ${message}`,
  });
  if (result.ok && result.output) {
    return { sender: "ai" as const, type: "text" as const, text: result.output };
  }
  // แยกเหตุผลให้ชัด (owner mission 2026-10-10 — ห้ามตอบเหมารวมว่า "ไม่มี AI"):
  // - resolver ไม่มี adapter ที่ตั้งค่าแล้ว → แจ้งว่า provider ยังไม่พร้อม (คนละเรื่องกับระบบไม่มี AI)
  // - provider ตอบกลับมาแต่ล้มเหลว/ว่าง → แจ้งให้ลองใหม่
  const reason = result.error ?? "AI_GATEWAY_UNKNOWN";
  const providerDown = reason.includes("NO_COMPATIBLE_ADAPTER") || reason.includes("NOT_CONFIGURED");
  const text = providerDown
    ? "AI Provider ยังไม่พร้อมใช้งานครับ (ยังไม่มี provider ที่ตั้งค่า key ไว้ในระบบ) — ลองใหม่หลังตั้งค่าคีย์ใน Environment ครับ"
    : /401|authentication_error|invalid x-api-key|API key/i.test(String(reason))
      ? `ผู้ให้บริการ AI ยังไม่ยืนยันตัวตน (provider authentication ไม่ผ่าน — ไม่ใช่ปัญหาจากคำสั่งของคุณ) ลองใหม่ภายหลังครับ`
      : `ตอบจาก AI ไม่สำเร็จตอนนี้ครับ (${reason}) ลองใหม่อีกครั้งครับ`;
  return { sender: "ai" as const, type: "text" as const, text };
}

/**
 * จับชื่อที่ผู้ใช้เรียกด้วย "คุณ …" — หยุดที่คำกริยาคำสั่งแรก ไม่ใช่กินทั้งประโยค
 * (แก้เคสที่ "ออกบิลให้คุณบจก. เคแพค … 2004 (สำราญ)" ถูกกัดทั้งประโยค)
 */
const MENTION_STOP =
  /(ครับ|ค่ะ|นะครับ|นะคะ|หน่อยครับ|หน่อยค่ะ|หน่อย|ด้วยครับ|ด้วยค่ะ|ด้วย|ให้|ช่วย|ออกบิล|ออกใบ|สร้าง|ทำ|ส่ง|ดู|เปิด|ทวง|เก็บ|สรุป|ต้องการ|ขอ)$/;

function captureMentionedName(input: string): string | null {
  const nameMatch = input.match(/คุณ\s*(.+)/);
  if (!nameMatch) return null;
  const tokens = nameMatch[1].trim().split(/\s+/);
  const kept: string[] = [];
  for (const token of tokens) {
    if (MENTION_STOP.test(token)) break;
    kept.push(token);
  }
  const name = kept.join(" ").trim();
  return name || null;
}

function operatingIntent(input: string, sessionKey?: string | null): EnrichedInput {
  const memory = getMemory(sessionKey);
  // Real incident (owner, 2026-07-31): \S+ stops at the first whitespace, so
  // "ออกบิลให้คุณบจก. เคแพค คอนกรีต 2004 (สำราญ)" only ever captured "บจก."
  // — a prefix shared by every company name, which then resolved ambiguously
  // and (via resolveCustomer's fallback below) produced an invoice for a
  // completely different, previously-active company. Capture the rest of
  // the phrase instead, trimming trailing politeness particles a Thai name
  // never ends with.
  const who = captureMentionedName(input);
  const isNewSession = !!who && who !== memory.who;
  const clean = (who ? input.replace(`คุณ${who}`, "") : input.replace(/คุณ\s*\S+/, "")).replace(/กลับไป/, "").trim();
  let matched: string | null = null;
  let bestLen = 0;

  for (const [intent, phrases] of Object.entries(INTENT_CATALOG)) {
    for (const phrase of phrases) {
      if ((input.includes(phrase) || clean.includes(phrase)) && phrase.length > bestLen) {
        matched = intent;
        bestLen = phrase.length;
      }
    }
  }

  // ข้อความที่ไม่ตรงกับ intent ใดไม่ใช่คำสั่งธุรกิจโดยอัตโนมัติ — default "general"
  let intentType: EnrichedInput["intent_type"] = "general";
  let action: string | null = null;
  let what: string | null = null;

  if (/^(ล้าง|เคลียร์|clear)$/.test(input.trim())) intentType = "navigation";
  else if (/^(ใช่|ได้|ตกลง|โอเค|ไม่เอา|ยกเลิก|ไม่|ไม่ต้อง)$/.test(input.trim())) intentType = "feedback";
  else if (/กลับไป/.test(input) && who) intentType = "business";
  else if (matched && WORKFLOW_INTENTS.has(matched)) { intentType = "workflow"; what = matched; }
  else if (matched && TRANSPORT_INTENTS.has(matched)) { intentType = "transport"; what = matched === "send_line" ? "line" : null; }
  else if (matched === "navigation") intentType = "navigation";
  else if (matched?.startsWith("create_")) { action = "create"; what = matched.replace("create_", ""); }
  else if (matched?.startsWith("review_")) { action = "view"; what = matched.replace("review_", ""); }

  if (matched && !["navigation", "workflow", "transport"].includes(intentType)) {
    intentType = "business";
  }

  if (isNewSession && who) newSession(who, sessionKey);

  return {
    who: who ?? (!isNewSession ? memory.who : null),
    what: what ?? (clean || null),
    action,
    detail: null,
    intent_type: intentType,
    intent_id: matched,
    is_new_session: isNewSession,
    raw_input: input,
  };
}

// Real Entity-Enrichment Layer (owner, 2026-07-30): "ของมันมีอยู่ ไม่เอามาใช้
// อ่ะ...เอามาเพื่อกลั่นกรองวิเคราะห์ให้มันละเอียดขึ้น" — services/ai/
// translator.ts was written but never wired in (confirmed via grep: zero
// importers anywhere). It cannot sit as a hard first-pass GATE (its own
// CHECK_PRICE pattern — "ราคา"/"เท่าไหร่" — is the exact same trigger text
// as the fuel-price/exchange-rate checks in answerExternalFact() above, so
// forcing it in front would hijack those and misclassify "ราคาน้ำมัน" as a
// construction-material price lookup). Its real, safe value is the entity
// extraction operatingIntent() above doesn't do (product/quantity/customer
// name) — used here ONLY to fill in gaps operatingIntent left null, never to
// override or short-circuit anything it already determined.
function enrichWithTranslator(enriched: EnrichedInput, rawMessage: string): EnrichedInput {
  const translated = translateEntities(rawMessage);
  if (!translated.ok) return enriched; // nothing extra to add — leave as-is

  // Real bug, owner-reported 2026-07-30: the guard `enriched.action ? enriched.what : null`
  // treated "no action matched" (a perfectly normal state for a plain
  // question like "ราคาทรายหยาบกับทรายละเอียดคิวละเท่าไหร่") as "what is
  // empty," discarding the already-good full sentence and replacing it with
  // just the translator's single extracted noun ("ทราย") — losing
  // "ทรายละเอียด" entirely. Fixed: only ever fill `what` when it was
  // genuinely null, never override an existing value.
  const { entities } = translated;
  return {
    ...enriched,
    who: enriched.who ?? entities.customer ?? null,
    what: enriched.what ?? entities.product ?? null,
    detail: enriched.detail ?? (entities.quantity ? `${entities.quantity} ${entities.unit ?? ""}`.trim() : null),
  };
}

// Owner, 2026-07-17, Architecture Correction: AI must not import
// services/supabase/queries or engines directly — only call named DNA OS
// capabilities through the same registry-gated dispatcher every other AI
// path uses (see cognitive/executor/index.ts's dispatchToData). Swallows a
// failed/empty dispatch into [], matching the .catch(() => []) behavior of
// the raw calls this replaces.
async function dispatchList(command: string, payload: Record<string, unknown> = {}): Promise<Record<string, unknown>[]> {
  const dispatched = await dispatchCommand(command, payload).catch(() => null);
  if (!dispatched?.ok || !dispatched.data) return [];
  return Array.isArray(dispatched.data) ? dispatched.data as Record<string, unknown>[] : [dispatched.data as Record<string, unknown>];
}

type SituationTarget = "identity" | "debt" | "document" | "job" | "material";

/**
 * แผนข้อมูลประกอบจาก intent ที่ registry จับได้ (INTENT_CATALOG) — ไม่ดึงทุกกลุ่ม
 * เพียงเพราะมีชื่อบุคคล และไม่มีข้อมูลกลุ่มใดถูกยิงถ้า intent ไม่ต้องการ
 */
function situationTargets(intentId: string | null, what: string | null): Set<SituationTarget> {
  const targets = new Set<SituationTarget>();
  const id = intentId ?? "";

  if (id === "open_profile" || id === "review_customer" || id === "review_partner") {
    return new Set<SituationTarget>(["identity", "debt", "document"]);
  }
  if (id === "review_debt" || id === "collect_debt") {
    return new Set<SituationTarget>(["identity", "debt"]);
  }
  if (id === "review_job") return new Set<SituationTarget>(["identity", "job"]);
  if (id === "review_material") return new Set<SituationTarget>(["material"]);
  if (["review_document", "review_receipt", "review_quotation", "review_boq"].includes(id)) {
    return new Set<SituationTarget>(["document"]);
  }
  if (id.startsWith("create_")) return new Set<SituationTarget>(["identity"]);

  if (what) {
    if (/material|วัสดุ/i.test(what)) targets.add("material");
    else if (/job|งาน/i.test(what)) targets.add("job");
    else if (/debt|หนี้/i.test(what)) targets.add("debt");
    else if (/document|เอกสาร|invoice|receipt|quotation|boq/i.test(what)) targets.add("document");
  }
  return targets;
}

async function fetchForSituation(
  who: string | null,
  whoId: string | null,
  what: string | null,
  intentId: string | null = null,
): Promise<Record<string, unknown[]>> {
  const results: Record<string, unknown[]> = {};
  const targets = situationTargets(intentId, who ? null : what);

  if (who) {
    const partners = !whoId && (targets.has("identity") || targets.has("debt") || targets.has("document"))
      ? await dispatchList("partner.find", { keyword: who })
      : [];
    if (targets.has("identity") && partners.length > 0) results.partners = partners;

    const partnerId = whoId ?? (partners.length === 1 ? partners[0].id : null);
    if (partnerId && (targets.has("document") || targets.has("debt"))) {
      const docs = (await dispatchList(targets.has("document") ? "document.list" : "invoice.list"))
        .filter(doc => doc.partner_id === partnerId);
      if (targets.has("document") && docs.length > 0) results.documents = docs;

      if (targets.has("debt")) {
        const [trackings, debts] = await Promise.all([
          dispatchList("debt.trackings"),
          dispatchList("debt.list"),
        ]);
        const matchedTrackings = trackings.filter(tracking => tracking.partner_id === partnerId);
        if (matchedTrackings.length > 0) results.debt_trackings = matchedTrackings;
        const invoices = new Map(docs.filter(doc => doc.document_type === "invoice").map(doc => [doc.id, doc]));
        const matchedDebts = debts.flatMap(debt => {
          const invoice = invoices.get(debt.document_id);
          return invoice ? [{ ...debt, partner_id: partnerId, customer_name: invoice.party_name }] : [];
        });
        if (matchedDebts.length > 0) results.invoice_debts = matchedDebts;
      }
    }
    const needle = who.toLowerCase();
    if (targets.has("job")) {
      const jobs = (await dispatchList("job.list")).filter((job) =>
        String(job.project_name ?? "").toLowerCase().includes(needle) ||
        String(job.contact_name ?? "").toLowerCase().includes(needle),
      );
      if (jobs.length > 0) results.jobs = jobs;
    }
  } else if (what) {
    if (targets.has("debt")) results.invoice_debts = await dispatchList("debt.list");
    if (targets.has("job")) results.jobs = await dispatchList("job.list");
    if (targets.has("material")) results.material_types = await dispatchList("material.list");
    if (targets.has("document")) {
      const command =
        what === "invoice" ? "invoice.list"
        : what === "quotation" ? "document.boq"
        : what === "receipt" ? "document.receipt"
        : "document.list";
      results.documents = await dispatchList(command);
    }
  }

  return Object.fromEntries(Object.entries(results).filter(([, rows]) => rows.length > 0));
}

function toSession(memory: ReturnType<typeof getMemory>): Session {
  return {
    who: memory.who,
    who_id: memory.who_id,
    current_goal: memory.current_goal,
    current_workspace: null,
    current_business_object: null,
    current_task: null,
    pending_actions: memory.pending_actions,
    confidence: 0,
    open_questions: [],
    last_tool_results: Object.values(memory.last_results),
    history: memory.previous_goals,
  };
}

function toContextGoalOutput(goal: Goal): GoalOutput {
  return {
    goal: goal.raw_input || goal.what || "",
    entities: {
      who: goal.who ?? undefined,
      what: goal.what ?? undefined,
      action: goal.action ?? undefined,
      detail: goal.detail ?? undefined,
    },
    is_continuation: goal.is_continuation,
    is_general: goal.is_general,
  };
}

function toExecutorResultList(results: ExecutionOutput[]): ExecutorResult[] {
  return results.map((r) => ({ tool: r.tool, success: r.success, data: r.data }));
}

function toGoal(input: EnrichedInput): Goal {
  return {
    who: input.who,
    what: input.what,
    action: input.intent_type === "workflow" ? "workflow" : input.intent_type === "transport" ? "transport" : input.action,
    detail: input.detail,
    is_continuation: !input.is_new_session,
    is_general: input.intent_type === "general",
    raw_input: input.raw_input,
  };
}

function step(
  id: number,
  tool: string,
  args_template: Record<string, string>,
  depends_on: number | null = null,
  parallel_with: number[] = [],
  optional = false,
  retryable = true,
  on_fail: "abort" | "skip" | "retry" | "ask_user" = "abort",
): WorkflowDefinition["steps"][number] {
  return {
    id,
    tool,
    args_template,
    depends_on,
    parallel_with,
    optional,
    retryable,
    timeout: 10000,
    on_fail,
    on_no_result: "abort",
    condition: null,
  };
}

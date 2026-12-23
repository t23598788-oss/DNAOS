import { NextResponse } from "next/server";
import { requireAuth } from "@/core/auth/requireAuth";
import { resolveActorProfileId } from "@/core/auth/session";
import { NO_DATA_SCOPE } from "@/core/authority/data-scope";
import { runWithDataScope } from "@/core/authority/data-scope-context";
import { resolveSessionDataScope } from "@/engines/authority/session-scope";
import { runCognitivePipeline } from "@/cognitive/pipeline";
import { accountListCommand, accountListResult, buildChatResult, documentIntentType, documentNumberFromMessage, documentResult, financeResult, partnerDossierIntentName, timelineResult } from "./_lib/resultContract";
import { messageInboxResult } from "./_lib/resultContract";
import { capabilityCanAnswer, isFinanceFrame, parseQuestion, parseQuestionFrame } from "./_lib/questionFrame";
import { runQuestionPlan } from "./_lib/questionPlan";
import { accountFinanceResult } from "./_lib/accountFinance";
import { getShownRefs, rememberShownRefs } from "@/cognitive/memory";
import { entityLookupResult } from "./_lib/entityLookup";
import { connectionPanelBlocks } from "./_lib/connectionPanelResult";
import { businessCommandResult } from "./_lib/businessCommand";
import type { ChatResult } from "./_lib/chatResultTypes";
import {
  completeTrace,
  emitExecutionEvent,
  getTrace,
  startTrace,
  withExecutionContext,
  type ExecutionEvent,
} from "@/core/runtime/trace";
import { randomUUID } from "node:crypto";
import { systemInfoResult } from "./_lib/systemInfoResult";
import { emailContextResult, type EmailContextPayload } from "./_lib/emailContextResult";

// ── AI OUT OF THE WORKSPACE CORE (owner, 2026-12-11) ──────────────────────
// Selection/composition in this route is deterministic only: question frame →
// capability registry → canonical readers/dispatchers → result contract.
// When those find no answer, the pipeline reports which evidence is missing
// (pipeline.answerInsufficientEvidence) instead of asking an LLM to answer on
// the system's behalf; the owner-runtime and local-AI bridges that used to be
// called here on every unclassified text are no longer invoked by Workspace.

// Real Data Analysis Layer (owner, 2026-07-30): "ai ในเครื่องมันตัวเล็กมาก
// มันไม่สามารถประมวลผลด้วยตัวของมันเองและวิเคราะห์ได้รวดเร็ว...ก่อนที่จะให้
// ai คิด มันผ่านหลายชั้นมาก่อนจะได้คำตอบ ไม่ใช่ ai คิดแล้วตอบ" — the
// deterministic fuel/weather/exchange-rate/date checks that used to live
// here were moved into cognitive/pipeline.ts's answerExternalFact(), which
// runs at the very start of runCognitivePipeline() — so EVERY caller of the
// pipeline (this route, the /ask route, anything future) goes through the
// same one real analysis layer instead of each route re-implementing its
// own checks. This file is intentionally thin now.
type ChatPayload = {
  workspaceShortcut?: boolean;
  message?: unknown;
  sessionKey?: unknown;
  knownCustomerId?: unknown;
  knownCustomerName?: unknown;
  relationshipId?: unknown;
  documentContext?: {
    document_no?: string | null;
    document_id?: string | null;
    title?: string | null;
  } | null;
  /** บริบทอีเมลที่เปิดอยู่ใน Workspace (อ่านอย่างเดียว — ไม่ส่งกลับ Gmail) */
  emailContext?: EmailContextPayload | null;
}

interface ChatExecutionResult {
  body: Record<string, unknown>;
  status: number;
}

async function executeChat(
  request: Request,
  auth: Extract<Awaited<ReturnType<typeof requireAuth>>, { id: string }>,
  input: ChatPayload,
  onEvent?: (event: ExecutionEvent) => void,
): Promise<ChatExecutionResult> {
  const traceId = randomUUID();
  startTrace(traceId, "[Workspace command redacted]");
  // P0 IDENTITY: the account that owns this conversation is the canonical
  // profile, not the transient auth user and never the email. A human who
  // returns through a different provider resolves to the SAME profile id, so
  // memory/history continue instead of splitting into a second account.
  const actorProfileId = resolveActorProfileId(auth);
  let context: Parameters<typeof withExecutionContext>[0] = {
    traceId,
    actorId: actorProfileId,
    scopeMode: "none",
    organizationIds: [],
    onEvent,
  };

  try {
    const rawMessage = String(input.message ?? "");
    const accountCommand = accountListCommand(rawMessage);
    const scope = accountCommand ? NO_DATA_SCOPE : await resolveSessionDataScope(auth);
    context = {
      traceId,
      actorId: scope.profileId ?? actorProfileId,
      scopeMode: accountCommand ? "account" : scope.mode,
      organizationIds: scope.organizationIds,
      onEvent,
    };

    return await withExecutionContext(context, async () => {
      emitExecutionEvent({
        event: "command.received",
        toolId: "chat.workspace",
        sourceReference: "/api/chat",
        status: "received",
      });

      try {
        const sessionKey = input.sessionKey;
        const knownCustomerId = input.knownCustomerId;
        const knownCustomerName = input.knownCustomerName;
        const relationshipId = input.relationshipId;
        const documentContext = input.documentContext;
        const emailContext = input.emailContext ?? null;
        const memorySessionKey = `u:${actorProfileId}:${sessionKey ? String(sessionKey) : "chat"}`;
        const gatewayContext = {
          ownerId: actorProfileId,
          sessionId: request.headers.get("x-dna-session") ?? memorySessionKey,
        };

        const payload = await runWithDataScope(scope, async () => {
          const directResult = accountCommand ? await accountListResult(auth.id, accountCommand) : null;
          if (directResult) {
            return {
              text: "",
              result: directResult,
              trace_id: traceId,
            };
          }

          // EMAIL CONTEXT (กล่องคำสั่งในหน้าที่กำลังอ่านอีเมล): บริบทของอีเมลที่
          // เปิดอยู่ถูกประมวลผลด้วยมาตรฐานกลางเดียวกับทุกช่องทาง (จำแนก +
          // เชื่อมข้อมูลต้นทางภายใต้ DataScope ของบัญชี) — ไม่ตอบกลับอีเมล
          // และไม่ดำเนินการตามคำสั่งที่ฝังในเนื้อหา. คำถามที่ไม่เกี่ยวกับ
          // อีเมลยังวิ่งเส้นทางเดิมทั้งหมด
          const emailAnswer = await emailContextResult(rawMessage, emailContext, scope);
          if (emailAnswer) {
            return { text: "", result: emailAnswer, trace_id: traceId };
          }

          // QUESTION FRAME + FINANCE: อ่านความหมายทั้งประโยคก่อนเลือก capability
          // งบการเงิน/เงินสดคงเหลือ/สรุปการเงินจบที่เส้นทางอ่านการเงินของบัญชีนี้เอง
          // (accountFinance) ภายใต้ Canonical Profile ID + ขอบเขตบริษัทที่ได้รับสิทธิ์
          // จริงของผู้ใช้ที่ login อยู่ — ไม่ต้องเป็น Admin ไม่ใช้ Platform Scope แทน
          // และไม่ตกไป partner.list จากคำว่า "บริษัท" คำเดียว
          // เฉพาะ platform scope (super_admin operator) เท่านั้นที่ยังใช้
          // finance-summary เดิมผ่าน proxy ได้ เพราะ platform เห็นทั้งระบบโดยนิยาม;
          // บัญชีอื่นทุกชนิดอ่านเฉพาะของตัวเอง ถ้าไม่มีสิทธิ์/ไม่มีข้อมูลของตัวเอง
          // ให้หยุดที่ผล error นี้ทันที ไม่เรียก partner.find ไม่เรียก API เดิมซ้ำ
          // คู่ค้ารายที่ระบุชื่อชัดไม่เข้า gate นี้ (frame party=named-party
          // -> finance.summary inadequate โดยการออกแบบ ต้องประกอบจาก dossier)
          // MULTI-COMPONENT QUESTION (owner 2026-12-11): คำถามเดียวที่มีหลาย
          // องค์ประกอบ ("หนี้ของ X และเอกสารทั้งหมดของเขา") ไม่หยุดที่ตัวอ่านแรก —
          // วางแผนต่อองค์ประกอบ ประสานตัวอ่านเดิมหลายตัว แล้วตรวจความครบถ้วน
          // เทียบคำถามต้นฉบับก่อนแสดงผล (questionPlan: coverage report)
          const question = parseQuestion(rawMessage);
          if (question.components.length > 1) {
            const planned = await runQuestionPlan(question, { request, scope, actorProfileId, traceId });
            return { text: "", result: planned.result, trace_id: traceId };
          }

          const qFrame = parseQuestionFrame(rawMessage);

          // SYSTEM INFO (DNA OS เอง): "DNA OS คืออะไร / ระบบทำอะไรได้บ้าง" →
          // คำตอบเชิงธุรกิจ (systemGuideResult: narrative + ลิงก์หน้าตั้งค่าจริง)
          // ไม่ใช่ partner.find ไม่ใช่ AI และไม่อ่านทะเบียนหลังบ้านมาแสดง
          if (qFrame.topic === "system-info") {
            return {
              text: "",
              result: await systemInfoResult(),
              trace_id: traceId,
            };
          }

          if (qFrame.topic === "message-inbox") {
            return {
              text: "",
              result: await messageInboxResult(request),
              trace_id: traceId,
            };
          }
          if (isFinanceFrame(qFrame) && capabilityCanAnswer(qFrame, "finance.summary").adequate) {
            if (scope.mode === "platform") {
              const finResult = await financeResult(request).catch(() => null);
              if (finResult) return { text: "", result: finResult, trace_id: traceId };
              return {
                text: "",
                result: {
                  type: "error",
                  code: "ACCESS_DENIED",
                  message: "ไม่มีสิทธิ์อ่านข้อมูลการเงินนี้",
                  sourceReference: "app/api/chat/route.ts#finance-platform",
                } as ChatResult,
                trace_id: traceId,
              };
            }
            const acctFin = await accountFinanceResult(scope, actorProfileId);
            // ทั้งสำเร็จและถูกปฏิเสธให้จบที่นี่ — ห้ามตกไป partner.find/pipeline
            return { text: "", result: acctFin.result, trace_id: traceId };
          }

          // BUSINESS COMMAND (non-AI): list requests that used to leave
          // Workspace for an /admin business page answer here instead, from
          // the same registry command + dispatcher + result contract.
          const businessResult = await businessCommandResult(rawMessage, scope);
          if (businessResult) {
            return {
              text: "",
              result: businessResult,
              trace_id: traceId,
            };
          }

          // ── PARTNER DOSSIER (บุคคล/บริษัท/ข้อความ/แผนที่/เหตุการณ์รายเดียว) ──
          // คำถามข้อมูลคู่ค้ารายเดียวที่เดิม pipeline ตอบข้อความล้วน (company-info)
          // เปิด dossier เดิมของ timelineResult แทน (fields/conversation/media/
          // documents/debts/payments/map/timeline) ภายใต้ dispatcher scope เดิม —
          // ไม่พบ/หลายราย = ผล timelineResult เดิม (picker/ว่าง) ไม่เดารายแรก
          const dossierName = partnerDossierIntentName(rawMessage);
          if (dossierName) {
            const dossier = await timelineResult(request, dossierName).catch(() => null);
            if (dossier) {
              const serialized = JSON.stringify(dossier);
              const m = serialized.match(/(?:companies:|partner\.)([0-9a-f]{8}-[0-9a-f-]{27,})/i);
              if (m) rememberShownRefs(memorySessionKey, { partner_id: m[1] });
              return { text: "", result: dossier, trace_id: traceId };
            }
          }

          // ENTITY LOOKUP (non-AI): a short name/company/LINE/email/tax/bank
          // query answers from real owned rows through the existing dispatcher
          // before any cognitive step runs. No match for a conversational
          // message returns null and the previous path continues unchanged.
          const entityResult = await entityLookupResult(rawMessage, auth.id);
          if (entityResult) {
            return {
              text: "",
              result: entityResult,
              trace_id: traceId,
            };
          }


          // CONNECTION PANEL (existing /workspace/plugins elements): คำถามวิธี
          // เชื่อมต่อ/ตั้งค่าบริการตอบจาก connectionPanelBlocks เดิมหน้าจอเดิมก่อน
          // pipeline/Gateway — ไม่พบบริการ/ไม่ใช่คำถามนี้ = คืน [] แล้วไปเส้นทางเดิม
          // DOCUMENT VIEW (existing contract, non-AI): คำสั่งเปิด/ดูเอกสารรายใบ
          // (“เปิดใบแจ้งหนี้/ใบเสร็จ <เลขเอกสาร>”) จบตรงนี้ในพื้นที่สนทนาเดิมก่อน
          // pipeline/navigation/AI ทุกชั้น — ใช้ documentIntentType +
          // documentNumberFromMessage เดิม (ไม่มี Regex ใหม่) และ documentResult/
          // dispatcher document.list + getDocumentDetail เดิม: เอกสารจริงเรนเดอร์
          // ผ่าน Viewer เดิม ไม่เปลี่ยนเส้นทางไปหน้าจัดการเอกสาร. ไม่ใช่คำสั่งนี้ =
          // ไม่แตะเส้นทางเดิม (pipeline/Q&A เดิมยังทำงานเหมือนเดิม)
          // ── SHOWN-REFS FOLLOW-UP (รหัสต้นทางที่แสดงไว้) ──────────────────
          // คำถามสั้นที่อ้างถึงรายการที่เพิ่งแสดง ("เปิดฉบับนี้", "ข้อความของ
          // บริษัทนี้", "แผนที่ของรายนี้") อ่านจาก shown_refs ของเซสชันบัญชีนี้
          // (key แยกตามผู้ใช้เดิม) + documentContext เดิมของ payload — ไม่มีรหัสจริง
          // ในบริบท = ไม่เดา ปล่อยเส้นทางเดิมตัดสิน
          const shownRefs = getShownRefs(memorySessionKey);
          const shownDocNo = documentNumberFromMessage(rawMessage)
            ?? (typeof shownRefs.document_no === "string" ? shownRefs.document_no : null)
            ?? documentContext?.document_no ?? null;
          const isThisRef = /(ฉบับนี้|ใบนี้|รายการนี้|รายนี้|อันนี้|นี้)/.test(rawMessage);
          if (shownDocNo && isThisRef && /(เปิด|ดู|แสดง|โชว์)/.test(rawMessage)) {
            const followDocType = documentIntentType(rawMessage) ?? (["invoice","receipt","quotation","purchase_order","delivery_order","payment_voucher","debt_notice"] as const)[0];
            const followResult = await documentResult(request, followDocType, `${rawMessage} ${shownDocNo}`);
            if (followResult && followResult.type !== "error") {
              if (followResult.type === "document") rememberShownRefs(memorySessionKey, { document_no: shownDocNo });
              return { text: "", result: followResult, trace_id: traceId };
            }
          }
          const shownPartnerId = (typeof shownRefs.partner_id === "string" ? shownRefs.partner_id : null)
            ?? (relationshipId ? String(relationshipId) : null)
            ?? (knownCustomerId ? String(knownCustomerId) : null);
          if (shownPartnerId && isThisRef && /(ข้อความ|แผนที่|พิกัด|ประวัติ|ไทม์ไลน์|ข้อมูล|รายละเอียด)/.test(rawMessage)) {
            // timelineResult ค้นคู่ค้าด้วยชื่อ (partner.find เดิม, scope เดิม) —
            // ใช้ชื่อคู่ค้าจากบริบท payload เดิมเท่านั้น ไม่เดาชื่อจากรหัส
            const nameHint = String(knownCustomerName ?? "");
            if (nameHint) {
              const follow = await timelineResult(request, nameHint).catch(() => null);
              if (follow) return { text: "", result: follow, trace_id: traceId };
            }
          }

          const docType = documentIntentType(rawMessage);
          if (docType) {
            const docResult = await documentResult(request, docType, rawMessage);
            if (docResult) {
              const shownNo = documentNumberFromMessage(rawMessage);
              if (shownNo && docResult.type === "document") rememberShownRefs(memorySessionKey, { document_no: shownNo });
              return {
                text: "",
                result: docResult,
                trace_id: traceId,
              };
            }
          }

          const connectionBlocks = connectionPanelBlocks(rawMessage);
          if (connectionBlocks.length > 0) {
            return {
              text: "",
              result: { type: "sections", blocks: connectionBlocks } as ChatResult,
              trace_id: traceId,
            };
          }

          const response = await runCognitivePipeline(
            rawMessage,
            null,
            memorySessionKey,
            knownCustomerId ? { id: String(knownCustomerId), name: String(knownCustomerName ?? "") } : null,
            gatewayContext,
            { origin: new URL(request.url).origin, cookie: request.headers.get("cookie"), userId: auth.id },
            // Workspace ไม่เรียก AI/Cline แทนคำตอบที่ค้นไม่พบ
            {
              allowAiFallback: false,
              allowGroundedWeather:
                process.env.DNA_LLM_WEATHER_ENABLED === "true" &&
                !documentContext &&
                !emailContext &&
                !relationshipId &&
                !knownCustomerId,
            },
          );
          let result: ChatResult = (await buildChatResult(request, rawMessage, response)) ?? {
            type: "text",
            text: response.text ?? "",
          };

          const pipelineResponse = response as Record<string, unknown>;
          const clineStructured = pipelineResponse.cline_result;
          if (
            pipelineResponse.pulse_node === "module:app/api/chat/_lib/clineWorker" &&
            clineStructured &&
            typeof clineStructured === "object"
          ) {
            result = clineStructured as ChatResult;
          }
          const structured = ["finance_summary", "document", "timeline", "table", "error", "sections", "narrative"].includes(result.type);
          const { navigate_url: navigateUrl, ...rest } = response;
          return {
            ...rest,
            ...(structured ? {} : navigateUrl ? { navigate_url: navigateUrl } : {}),
            text: structured ? "" : response.text,
            result,
            trace_id: traceId,
          };
        });

        const readerOutcomes = new Map<string, ExecutionEvent>();
        for (const event of getTrace(traceId)?.events ?? []) {
          if (event.event === "reader.completed") readerOutcomes.set(event.toolId, event);
        }
        const failedReader = [...readerOutcomes.values()].find((event) => event.status === "failed");
        const deniedTool = [...(getTrace(traceId)?.events ?? [])]
          .reverse()
          .find((event) => event.event === "tool.selected" && event.status === "denied");
        const readerFailure = failedReader ?? deniedTool;
        let result = payload.result as ChatResult;
        if (result.type !== "error" && readerFailure) {
          result = {
            type: "error",
            code: deniedTool ? "ACCESS_DENIED" : "QUERY_FAILED",
            message: deniedTool
              ? "บัญชีนี้ไม่มีสิทธิ์อ่านข้อมูลที่ร้องขอ"
              : "อ่านข้อมูลจาก Canonical Reader ไม่สำเร็จ",
            sourceReference: readerFailure.sourceReference,
          };
          payload.result = result;
          payload.text = "";
        }
        emitExecutionEvent({
          event: "result.ready",
          toolId: `chat.result.${result.type}`,
          sourceReference:
            result.type === "error" && result.sourceReference
              ? result.sourceReference
              : "app/api/chat/_lib/resultContract.ts#buildChatResult",
          status: result.type === "error" ? "failed" : "ready",
        });
        if (result.type === "error") {
          emitExecutionEvent({
            event: "execution.failed",
            toolId: "chat.workspace",
            sourceReference: "/api/chat",
            status: "failed",
          });
          completeTrace(traceId, "failed");
          const status = result.code === "ACCESS_DENIED" ? 403 : result.code === "INVALID_REQUEST" ? 400 : 502;
          return { body: payload, status };
        }

        emitExecutionEvent({
          event: "execution.completed",
          toolId: "chat.workspace",
          sourceReference: "/api/chat",
          status: "completed",
        });
        completeTrace(traceId, "completed");
        return { body: payload, status: 200 };
      } catch (error) {
        console.error("[chat] pipeline execution failed", {
          traceId,
          errorName: error instanceof Error ? error.name : "UnknownError",
          // ข้อความ error ภายใน (ไม่มีเนื้อหาคำสั่ง/ความลับ) — ใช้หาสาเหตุบน worker
          errorMessage: error instanceof Error ? error.message.slice(0, 240) : "UnknownError",
        });
        emitExecutionEvent({
          event: "execution.failed",
          toolId: "chat.workspace",
          sourceReference: "/api/chat",
          status: "failed",
        });
        completeTrace(traceId, "failed");
        return {
          body: {
            sender: "ai",
            type: "text",
            text: "ประมวลผลคำสั่งไม่สำเร็จ โปรดลองอีกครั้ง",
            result: {
              type: "error",
              code: "QUERY_FAILED",
              message: "ประมวลผลคำสั่งไม่สำเร็จ โปรดลองอีกครั้ง",
              sourceReference: "/api/chat",
            },
            trace_id: traceId,
          },
          status: 500,
        };
      }
    });
  } catch (error) {
    console.error("[chat] request scope resolution failed", {
      traceId,
      errorName: error instanceof Error ? error.name : "UnknownError",
    });
    return withExecutionContext(context, () => {
      emitExecutionEvent({
        event: "execution.failed",
        toolId: "chat.workspace",
        sourceReference: "/api/chat",
        status: "failed",
      });
      completeTrace(traceId, "failed");
      return {
        body: {
          sender: "ai",
          type: "text",
          text: "ตรวจสอบสิทธิ์หรือขอบเขตข้อมูลไม่สำเร็จ",
          result: {
            type: "error",
            code: "QUERY_FAILED",
            message: "ตรวจสอบสิทธิ์หรือขอบเขตข้อมูลไม่สำเร็จ",
            sourceReference: "/api/chat",
          },
          trace_id: traceId,
        },
        status: 500,
      };
    });
  }
}

export async function POST(request: Request) {


  let input: ChatPayload;
  try {
    input = (await request.json()) as ChatPayload;
  } catch {
    return NextResponse.json({ error: "คำขอไม่ถูกต้อง" }, { status: 400 });
  }

  const directRead = accountListCommand(String(input?.message ?? ""));

  const auth = await requireAuth();

  if (auth instanceof NextResponse) return auth;

  if (input?.workspaceShortcut === true && !directRead) {
    return NextResponse.json({ error: "ACCOUNT_READ_COMMAND_REQUIRED" }, { status: 403 });
  }

  if (!request.headers.get("accept")?.includes("text/event-stream")) {
    const result = await executeChat(request, auth, input);
    return NextResponse.json(result.body, { status: result.status });
  }

  const encoder = new TextEncoder();
  let cancelled = false;
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const send = (event: string, data: unknown) => {
        if (cancelled) return;
        controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
      };
      void executeChat(request, auth, input, (event) => send("execution", event)).then((result) => {
        send("result", { ...result.body, http_status: result.status });
        if (!cancelled) controller.close();
      });
    },
    cancel() {
      cancelled = true;
    },
  });

  return new Response(stream, {
    headers: {
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "Content-Type": "text/event-stream; charset=utf-8",
      "X-Accel-Buffering": "no",
    },
  });
}

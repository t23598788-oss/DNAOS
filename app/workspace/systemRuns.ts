import type { InboxThread } from "./inbox";

/** One stored pipeline event, read back from the existing business_events log. */
export interface SystemRunEvent {
  seq: number;
  at: string;
  step: "request" | "resource" | "pricing" | "calculation" | "quotation" | "delivery" | "result";
  actor: string;
  to: string;
  text: string;
  status: "ok" | "blocked" | "failed" | "info";
  capability?: string | null;
  processor?: string | null;
}

export interface SystemRun {
  id: string;
  title: string;
  status: "completed" | "blocked" | "failed";
  startedAt: string;
  updatedAt: string;
  summary: string;
  reference: string | null;
  events: SystemRunEvent[];
}

export const SYSTEM_STEP_LABEL: Record<SystemRunEvent["step"], string> = {
  request: "รับคำขอ",
  resource: "ตรวจทรัพยากร",
  pricing: "เรียกราคา",
  calculation: "คำนวณ",
  quotation: "ใบเสนอราคา",
  delivery: "การส่งออก",
  result: "ผลลัพธ์",
};

const RUN_STATUS_LABEL: Record<SystemRun["status"], string> = {
  completed: "สำเร็จ",
  blocked: "ติดขัด",
  failed: "ล้มเหลว",
};

/**
 * Convert stored runs into the SAME InboxThread shape the left sidebar already
 * renders. This is a projection of stored events — no client-side invention,
 * no optimistic success.
 */
export function threadsFromSystemRuns(runs: SystemRun[]): InboxThread[] {
  return runs.map((run) => {
    const messages = run.events.map((event) => ({
      id: `${run.id}:${event.seq}`,
      at: event.at,
      text: event.text,
      system: {
        step: SYSTEM_STEP_LABEL[event.step] ?? event.step,
        actor: event.actor,
        to: event.to,
        status: event.status,
        capability: event.capability ?? null,
        processor: event.processor ?? null,
      },
    }));
    const last = messages[messages.length - 1];
    return {
      id: `system:${run.id}`,
      channel: "system" as const,
      contactName: run.title,
      subject: RUN_STATUS_LABEL[run.status] ?? run.status,
      preview: last?.text ?? run.summary,
      lastAt: run.updatedAt,
      messages,
      runStatus: run.status,
      runSummary: run.summary,
    };
  });
}

import type {
  ClineWorkerReply,
  ClineWorkerTransport
} from "./clineWorker"

export function __resetClineQueueFailuresForTest() {}

export async function runOwnerRequestViaRailwayTaskQueue(
  _message: string,
  _opts: {
    sessionKey?: string | null
    transport: ClineWorkerTransport & { userId?: string | null }
    who?: string | null
    whoId?: string | null
  },
): Promise<ClineWorkerReply | null> {
  return null
}

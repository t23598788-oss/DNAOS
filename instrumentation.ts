// Next.js instrumentation hook.
//
// Safety policy (DNA OS — Safety Remediation):
//   - Automatic Recovery is DISABLED by default.
//   - It requires an explicit opt-in via DNA_OS_AUTOMATIC_RECOVERY_ENABLED=1 (or "true").
//   - It requires a verified service-role key (identity).
//   - It requires the database endpoint to be on the mission allow-list
//     (local Supabase only: http://127.0.0.1:55421). Any other endpoint is
//     rejected BEFORE any connection or processing begins.
//   - NODE_ENV is NOT used as a safety criterion on its own.

const ALLOWED_RECOVERY_DB_HOSTS = new Set(["127.0.0.1:55421", "localhost:55421"])

export function isAutomaticRecoveryExplicitlyEnabled(): boolean {
  const v = (process.env.DNA_OS_AUTOMATIC_RECOVERY_ENABLED ?? "").trim().toLowerCase()
  return v === "1" || v === "true" || v === "yes"
}

export function isRecoveryDatabaseEndpointAllowed(url: string | undefined | null): boolean {
  if (!url) return false
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return false
  }
  // Only plain HTTP to the confirmed local mission database is permitted.
  if (parsed.protocol !== "http:") return false
  return ALLOWED_RECOVERY_DB_HOSTS.has(parsed.host)
}

export function recoverySafetyGate(): { allowed: boolean; reason: string } {
  if (!isAutomaticRecoveryExplicitlyEnabled()) {
    return { allowed: false, reason: "RECOVERY_DISABLED_BY_DEFAULT" }
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  if (!isRecoveryDatabaseEndpointAllowed(url)) {
    return { allowed: false, reason: "RECOVERY_DB_ENDPOINT_NOT_ALLOWED" }
  }
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!key) {
    return { allowed: false, reason: "RECOVERY_IDENTITY_MISSING" }
  }
  return { allowed: true, reason: "OK" }
}

// Read-only identity verification: confirms the connected database is the
// expected mission database by checking the presence of a known table that
// only exists in the dnaos-clean-v2 schema. Returns false on any error.
export async function verifyRecoveryDatabaseIdentity(db: { from: (t: string) => any }): Promise<boolean> {
  try {
    const { error } = await db.from("business_intelligence_entities").select("id").limit(1)
    if (error) return false
    return true
  } catch {
    return false
  }
}

export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {

  const gate = recoverySafetyGate()
  if (!gate.allowed) {
    // Fail closed: do not connect, do not process, do not retry silently.
    return
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL as string
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY as string

  const { createClient } = await import("@supabase/supabase-js")
  const { runBusinessChangeRecovery } = await import("@/engines/business-intelligence/ingestion")
  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
  // Verify real DB identity (read-only) before scheduling any processing.
  const identityOk = await verifyRecoveryDatabaseIdentity(db as any)
  if (!identityOk) return
  const run = async () => {
    try {
      await runBusinessChangeRecovery(db as any)
    } catch {
      // Recovery must never crash the runtime; next cycle retries.
    }
  }
  setTimeout(() => { void run() }, 5000)
  setInterval(() => { void run() }, 5 * 60 * 1000)
  }
}

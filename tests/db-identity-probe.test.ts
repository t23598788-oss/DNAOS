import { describe, expect, it } from "vitest"
import { createClient } from "@supabase/supabase-js"
import { execSync } from "node:child_process"
import { verifyRecoveryDatabaseIdentity, isRecoveryDatabaseEndpointAllowed, recoverySafetyGate } from "@/instrumentation"

function dockerEnvVal(key: string): string {
  const env = execSync(`docker inspect supabase_storage_dnaos-clean-v2 --format '{{range .Config.Env}}{{println .}}{{end}}'`, { encoding: "utf8" })
  const line = env.split("\n").find((e) => e.startsWith(`${key}=`))
  return line ? line.slice(key.length + 1).trim() : ""
}

describe("DB identity", () => {
  it("local endpoint passes allow-list and identity probe", async () => {
    const url = "http://127.0.0.1:55421"
    expect(isRecoveryDatabaseEndpointAllowed(url)).toBe(true)
    const key = dockerEnvVal("SERVICE_KEY")
    const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
    expect(await verifyRecoveryDatabaseIdentity(db as any)).toBe(true)
  })
  it("remote endpoint rejected by gate", () => {
    const prev = process.env.DNA_OS_AUTOMATIC_RECOVERY_ENABLED
    process.env.DNA_OS_AUTOMATIC_RECOVERY_ENABLED = "1"
    const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://xeytcavxejhyzxwevgto.supabase.co"
    const gate = recoverySafetyGate()
    expect(gate.allowed).toBe(false)
    expect(gate.reason).toBe("RECOVERY_DB_ENDPOINT_NOT_ALLOWED")
    if (prev === undefined) { delete process.env.DNA_OS_AUTOMATIC_RECOVERY_ENABLED } else { process.env.DNA_OS_AUTOMATIC_RECOVERY_ENABLED = prev }
    if (prevUrl === undefined) { delete process.env.NEXT_PUBLIC_SUPABASE_URL } else { process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl }
  })
})

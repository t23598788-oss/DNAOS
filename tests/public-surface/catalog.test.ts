/**
 * PUBLIC SURFACE CATALOG — invariant tests
 *
 * ตรวจว่าชั้นข้อมูลสามระดับที่ส่งออกสาธารณะ "อ้างทะเบียนจริง" และ "ไม่รั่ว private"
 * ไม่ใช่การทดสอบ UI — ทดสอบ projector ที่ route สาธารณะใช้โดยตรง
 */

import { describe, expect, it } from "vitest"
import { buildPublicCatalog, buildRouteMap } from "@/core/public-surface/catalog"
import commandRegistry from "@/registry/command-registry.json"
import providerDirectory from "@/registry/PROVIDER_DIRECTORY.json"

const commands = (commandRegistry as { commands: Record<string, Record<string, unknown>> }).commands
const writeCommandNames = Object.entries(commands)
  .filter(([, def]) => def.requires_confirmation === true)
  .map(([name]) => name)

describe("public catalog — ทะเบียนจริง", () => {
  const catalog = buildPublicCatalog()

  it("นับคำสั่งตรงกับทะเบียน (total เดิม / public ไม่รวม computer.* / private)", () => {
    expect(catalog.counts.commands_total).toBe(Object.keys(commands).length)
    const expectedPublic = Object.entries(commands).filter(
      ([name, def]) => !name.startsWith("computer.") && def.requires_confirmation !== true && def.status !== "deprecated"
    ).length
    expect(catalog.counts.public_read_commands).toBe(expectedPublic)
    expect(catalog.public_discovery.commands.length).toBe(expectedPublic)
  })

  it("ทุกคำสั่งสาธารณะเป็น read command จริง และต้องยืนยันตัวก่อนเรียกใช้", () => {
    for (const entry of catalog.public_discovery.commands) {
      expect(commands[entry.name]).toBeTruthy()
      expect(commands[entry.name].requires_confirmation).not.toBe(true)
      expect(entry.execution_tier).toBe("authenticated_service")
    }
    expect(catalog.authenticated_service.write_commands_callable).toBe(0)
  })

  it("ไม่ประกาศ driver และ computer.* ในชั้นสาธารณะ", () => {
    expect((catalog.public_discovery as Record<string, unknown>).drivers).toBeUndefined()
    expect(catalog.counts).not.toHaveProperty("active_drivers")
    for (const entry of catalog.public_discovery.commands) {
      expect(entry.name.startsWith("computer.")).toBe(false)
    }
  })

  it("provider และสถานะมาจาก PROVIDER_DIRECTORY.json ตรงตัว", () => {
    const declared = (providerDirectory as { providers: { name: string; status: string }[] }).providers
    expect(catalog.public_discovery.providers.map((p) => `${p.name}=${p.status}`).sort()).toEqual(
      declared.map((p) => `${p.name}=${p.status}`).sort()
    )
  })
})

describe("public catalog — ไม่รั่ว private", () => {
  const catalog = buildPublicCatalog()
  const serialized = JSON.stringify(catalog)

  it("ไม่มีชื่อ write command ใดหลุดออก payload สาธารณะ", () => {
    for (const name of writeCommandNames) {
      expect(serialized.includes(`"${name}"`)).toBe(false)
    }
  })

  it("ชั้น private ส่งออกแค่จำนวน ไม่มีรายชื่อและไม่เปิดเส้นทาง", () => {
    expect(catalog.private_infrastructure.exposed).toBe(false)
    expect(Object.keys(catalog.private_infrastructure)).toEqual(["exposed", "counts"])
  })

  it("ไม่มี credential, ชื่อตาราง หรือเส้นทาง admin ใน payload", () => {
    for (const forbidden of ["service_role", "SUPABASE_SERVICE", "api_tokens", "/api/admin", "integration_gateway_events"]) {
      expect(serialized).not.toContain(forbidden)
    }
  })
})

describe("route map", () => {
  const map = buildRouteMap()

  it("เส้นทางไม่ซ้ำ และทุกเส้นทางมีชั้นที่ถูกต้อง", () => {
    const paths = map.routes.map((route) => route.path)
    expect(new Set(paths).size).toBe(paths.length)
    for (const route of map.routes) {
      expect(["public_discovery", "authenticated_service", "private_infrastructure"]).toContain(route.tier)
    }
  })

  it("มีเส้นทางต้องยืนยันตัวเส้นเดียวคือ /api/v1/query และเส้นทางที่ประกาศใน spec มีจริงในแผนที่", () => {
    expect(map.routes.filter((route) => route.auth === "x-dna-token").map((route) => route.path)).toEqual([
      "/api/v1/query",
    ])
    for (const path of ["/api/v1/discovery", "/api/v1/route-map"]) {
      expect(map.routes.some((route) => route.path === path)).toBe(true)
    }
  })
})

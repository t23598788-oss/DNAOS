/**
 * PUBLIC SURFACE CATALOG — ตัว projector เดียวที่แปลงทะเบียนจริงของระบบ
 * (command-registry / PROVIDER_DIRECTORY / connector-lifecycle)
 * เป็นคำตอบเดียวสำหรับ "อะไรเปิดได้ อะไรต้องยืนยันตัว อะไรห้ามเปิด"
 *
 * กติกาของไฟล์นี้:
 *  - อ่านทะเบียนเท่านั้น ไม่มีข้อมูลที่เขียนขึ้นเอง ไม่มี AI แปลความ
 *  - จำแนกด้วย Software Logic ล้วน (ธงในทะเบียน) และ fail-closed
 *  - PRIVATE INFRASTRUCTURE ไม่ถูกส่งออกเป็นรายชื่อ ส่งออกได้แค่จำนวน
 *  - ไม่มีข้อมูลธุรกิจ ไม่มี credential ไม่มี path ของซอร์สโค้ด
 *
 * ชั้นข้อมูล:
 *  1. PUBLIC DISCOVERY      — metadata ของคำสั่งอ่าน + provider ที่เผยแพร่ได้
 *  2. AUTHENTICATED SERVICE — *การเรียกใช้จริง* ผ่าน POST /api/v1/query + token + data scope
 *  3. PRIVATE INFRASTRUCTURE— write commands / admin API / DB / gateway observe (ห้ามเปิด)
 */

import commandRegistry from "@/registry/command-registry.json"
import providerDirectory from "@/registry/PROVIDER_DIRECTORY.json"
import connectorLifecycle from "@/registry/connector-lifecycle.json"

export type TierId = "public_discovery" | "authenticated_service" | "private_infrastructure"

interface CommandEntry {
  owner?: string
  layer?: string
  output?: string
  description?: string
  description_th?: string
  requires_confirmation?: boolean
  status?: string
}

interface ProviderEntry {
  name?: string
  status?: string
  source?: string
}

interface LifecycleDoc {
  status?: string
  standard?: string
  stages?: string[]
  enforced_programmatically_by?: string
}

const COMMANDS = (commandRegistry as { commands: Record<string, CommandEntry> }).commands
const PROVIDERS = (providerDirectory as { providers: ProviderEntry[] }).providers
const LIFECYCLE = connectorLifecycle as LifecycleDoc

/** คำสั่งที่รันได้โดยไม่ต้องยืนยันจากมนุษย์ = พื้นที่ของ PUBLIC DISCOVERY (metadata) */
function isReadCommand(entry: CommandEntry): boolean {
  return entry.requires_confirmation !== true && entry.status !== "deprecated"
}

/** คำสั่งควบคุมเครื่อง (computer.*) ไม่ประกาศในชั้นสาธารณะ — Registry/Dispatcher ภายในยังอยู่ */
function isPublicCommand(name: string): boolean {
  return !name.startsWith("computer.")
}

/** write command = ต้องยืนยันจากมนุษย์ = PRIVATE (Rule 72) — ห้ามปรากฏใน payload สาธารณะ */
function isWriteCommand(entry: CommandEntry): boolean {
  return entry.requires_confirmation === true
}

export interface PublicCommand {
  name: string
  layer: string
  output: string
  description: string
  /** การเรียกใช้จริงไม่ใช่ public — ต้องมี token และผ่าน data scope ของบัญชี */
  execution_tier: "authenticated_service"
}

export interface RouteMapEntry {
  tier: TierId
  method: string
  path: string
  auth: "none" | "x-dna-token"
  purpose: string
}

/**
 * แผนที่เส้นทางที่ "มีอยู่จริงในโค้ด" (route handlers ใต้ app/api/v1)
 * เป็นรายการของ route ไม่ใช่คำอธิบายความสามารถ — จึงอยู่ในซอร์ส ไม่ใช่ทะเบียน
 */
const ROUTES: RouteMapEntry[] = [
  { tier: "public_discovery", method: "GET", path: "/api/v1/spec", auth: "none", purpose: "tool catalog สำหรับ AI client" },
  { tier: "public_discovery", method: "GET", path: "/api/v1/discovery", auth: "none", purpose: "ทะเบียนความสามารถแยก 3 ระดับ" },
  { tier: "public_discovery", method: "GET", path: "/api/v1/route-map", auth: "none", purpose: "แผนที่เส้นทางพร้อมชั้นการเข้าถึง" },
  { tier: "public_discovery", method: "GET", path: "/api/v1/modules", auth: "none", purpose: "ทะเบียน module" },
  { tier: "public_discovery", method: "GET", path: "/api/v1/workflows", auth: "none", purpose: "ทะเบียน workflow" },
  { tier: "public_discovery", method: "GET", path: "/api/v1/capabilities", auth: "none", purpose: "ทะเบียน capability + composition" },
  { tier: "public_discovery", method: "GET", path: "/api/v1/constitution", auth: "none", purpose: "รัฐธรรมนูญระบบ" },
  { tier: "public_discovery", method: "GET", path: "/api/v1/mcp/manifest", auth: "none", purpose: "MCP manifest" },
  { tier: "public_discovery", method: "GET", path: "/api/v1/mcp/registry/commands", auth: "none", purpose: "ทะเบียนคำสั่งสำหรับ MCP" },
  { tier: "authenticated_service", method: "POST", path: "/api/v1/query", auth: "x-dna-token", purpose: "เรียกใช้ read command ตามสิทธิ์บัญชี" },
]

function commandCatalog(): PublicCommand[] {
  return Object.entries(COMMANDS)
    .filter(([name, entry]) => isPublicCommand(name) && isReadCommand(entry))
    .map(([name, entry]) => ({
      name,
      layer: entry.layer ?? "unknown",
      output: entry.output ?? "unknown",
      description: entry.description_th ?? entry.description ?? "",
      execution_tier: "authenticated_service" as const,
    }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

function providerCatalog() {
  return PROVIDERS.map((entry) => ({
    name: entry.name ?? "unknown",
    status: entry.status ?? "unknown",
    declared_in: entry.source ?? null,
  })).sort((a, b) => a.name.localeCompare(b.name))
}

export function buildPublicCatalog() {
  const commands = commandCatalog()
  const writeCount = Object.values(COMMANDS).filter((entry) => isWriteCommand(entry)).length
  const providers = providerCatalog()

  return {
    schema_version: "1.0",
    generated_by: "core/public-surface/catalog.ts",
    source_of_truth: {
      commands: "registry/command-registry.json",
      providers: "registry/PROVIDER_DIRECTORY.json",
      connector_lifecycle: "registry/connector-lifecycle.json",
    },
    classification: {
      public_discovery: "metadata ที่เผยแพร่ได้ (ชื่อ/ชั้น/คำอธิบาย/สถานะ) ไม่มีข้อมูลธุรกิจ",
      authenticated_service: "การเรียกใช้จริงต้องมี X-DNA-Token และถูกจำกัดด้วย data scope ของบัญชี",
      private_infrastructure: "write commands + admin API + DB + gateway observe — ห้ามส่งออก",
      fail_closed: true,
    },
    counts: {
      commands_total: Object.keys(COMMANDS).length,
      public_read_commands: commands.length,
      private_write_commands: writeCount,
      providers: providers.length,
    },
    public_discovery: {
      commands,
      providers,
      connector_lifecycle: {
        status: LIFECYCLE.status ?? null,
        stages: LIFECYCLE.stages ?? [],
        enforced_by: LIFECYCLE.enforced_programmatically_by ?? null,
      },
    },
    authenticated_service: {
      endpoint: "POST /api/v1/query",
      auth: "header X-DNA-Token",
      scope: "profile ของ token → resolveTokenDataScope → dispatcher",
      callable_commands: commands.length,
      write_commands_callable: 0,
    },
    private_infrastructure: {
      exposed: false,
      counts: { write_commands: writeCount },
    },
  }
}

export type PublicCatalog = ReturnType<typeof buildPublicCatalog>

export function buildRouteMap() {
  const tiers: TierId[] = ["public_discovery", "authenticated_service", "private_infrastructure"]
  return {
    schema_version: "1.0",
    generated_by: "core/public-surface/catalog.ts",
    tiers,
    routes: ROUTES,
    private_infrastructure: {
      exposed: false,
      note: "admin API, DB และ gateway observe ไม่มีเส้นทางสาธารณะ และไม่ถูก list ที่นี่",
    },
    commands: {
      public_read_commands: commandCatalog().length,
      private_write_commands: Object.values(COMMANDS).filter(isWriteCommand).length,
    },
  }
}

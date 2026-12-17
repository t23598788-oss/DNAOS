import { describe, expect, it } from "vitest"
import { getEvent } from "@/registry"
import { dispatchEvent, getRecentEvents } from "@/core/runtime/engine"

describe("DNA OS event wiring — business.data.changed", () => {
  it("is registered through the existing event registry", () => {
    const event = getEvent("business.data.changed")
    expect(event).not.toBeNull()
    expect((event as { source?: string }).source).toBe("engines/business-intelligence")
  })

  it("dispatches through the existing runtime engine without being swallowed", () => {
    const event = dispatchEvent("business.data.changed", "business-intelligence", {
      registration_number: "0405569002851",
      changes: [{ field_name: "registration_status_code", change_type: "STATUS_CHANGED", severity: "HIGH" }],
    })
    expect(event.type).toBe("business.data.changed")
    expect(event.source).toBe("business-intelligence")
    const recent = getRecentEvents(5)
    expect(recent.some((e) => e.id === event.id)).toBe(true)
  })
})
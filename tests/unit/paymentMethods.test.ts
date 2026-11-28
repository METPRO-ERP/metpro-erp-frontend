import { describe, it, expect } from "vitest"
import { PAYMENT_METHODS } from "@/lib/paymentMethods"

describe("PAYMENT_METHODS", () => {
  it("is the agreed list, in order", () => {
    expect([...PAYMENT_METHODS]).toEqual(["Transferencia", "Efectivo", "Cheque", "Tarjeta", "Otro"])
  })
  it("every value passes the backend rule (non-empty string, trimmed)", () => {
    for (const m of PAYMENT_METHODS) expect(m.trim().length).toBeGreaterThan(0)
    expect(new Set(PAYMENT_METHODS).size).toBe(PAYMENT_METHODS.length)
  })
})

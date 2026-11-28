import { describe, it, expect } from "vitest"
import { clientIdsWithDocuments, filterClientsByDocuments, clientCountLabel } from "@/lib/clientDocFilter"

const clients = [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }]
const quotes = [{ client_id: 1 }, { client_id: 1 }, { client_id: null }, {}]
const invoices = [{ client_id: 3 }, { client_id: "3" }]

describe("clientIdsWithDocuments", () => {
  it("collects client ids from quotes and invoices, ignoring missing ones", () => {
    expect([...clientIdsWithDocuments(quotes, invoices)].sort()).toEqual(["1", "3"])
  })
  it("is empty with no documents", () => expect(clientIdsWithDocuments([], []).size).toBe(0))
})

describe("filterClientsByDocuments", () => {
  const ids = clientIdsWithDocuments(quotes, invoices)
  it("Todos keeps every client", () => expect(filterClientsByDocuments(clients, ids, "all")).toHaveLength(4))
  it("Con documentos keeps clients that have a quote or an invoice", () => {
    expect(filterClientsByDocuments(clients, ids, "with").map((c) => c.id)).toEqual([1, 3])
  })
  it("Sin documentos keeps the rest", () => {
    expect(filterClientsByDocuments(clients, ids, "without").map((c) => c.id)).toEqual([2, 4])
  })
  it("with + without always equals the total", () => {
    const w = filterClientsByDocuments(clients, ids, "with").length
    const wo = filterClientsByDocuments(clients, ids, "without").length
    expect(w + wo).toBe(clients.length)
  })
})

describe("clientCountLabel", () => {
  it("shows the plain total for Todos", () => expect(clientCountLabel(4, 4, "all")).toBe("(4)"))
  it("shows shown of total when filtered", () => expect(clientCountLabel(2, 4, "with")).toBe("(2 de 4)"))
})

import { describe, it, expect } from "vitest"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { readFileSync } from "node:fs"
import path from "node:path"
import { BackLink } from "@/components/ui/back-link"

const read = (rel: string) => readFileSync(path.join(process.cwd(), rel), "utf8")

describe("BackLink component", () => {
  it("renders a route link to the parent list, with the arrow and the 44px hit zone", () => {
    const html = renderToStaticMarkup(createElement(BackLink, { href: "/invoices", label: "Facturas" }))
    expect(html).toContain('href="/invoices"')
    expect(html).toContain("← Facturas")
    expect(html).toContain("hit-44")
    expect(html).not.toContain("onclick")
  })

  it("passes extra classes through (quote view hides it in print)", () => {
    const html = renderToStaticMarkup(createElement(BackLink, { href: "/quotes", label: "Cotizaciones", className: "print:hidden" }))
    expect(html).toContain("print:hidden")
  })
})

// Each covered detail page renders the back link above its title, pointing at its parent list.
describe("detail pages render the back link", () => {
  it("invoice detail -> /invoices", () => {
    expect(read("app/invoices/[id]/page.tsx")).toContain('<BackLink href="/invoices" label="Facturas" />')
  })
  it("quote view -> /quotes (hidden in print)", () => {
    const src = read("app/quotes/[quote_id]/view/page.tsx")
    expect(src).toContain('<BackLink href="/quotes" label="Cotizaciones" className="print:hidden" />')
  })
  it("inventory item edit -> /inventario", () => {
    expect(read("app/inventario/[id]/editar/page.tsx")).toContain('<BackLink href="/inventario" label="Inventario" />')
  })
})

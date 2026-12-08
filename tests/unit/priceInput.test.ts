import { describe, it, expect } from "vitest"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { PriceInput, priceDraftFor, priceFromDraft } from "@/components/quotes/PriceInput"

const render = (value: number) =>
  renderToStaticMarkup(createElement(PriceInput, { value, onChange: () => {}, className: "x" }))

describe("unpriced product: field starts empty", () => {
  it("a stored 0 shows an empty draft", () => {
    expect(priceDraftFor(0)).toBe("")
  })
  it("the rendered input has no value and shows the 0.00 placeholder", () => {
    const html = render(0)
    expect(html).toContain('value=""')
    expect(html).toContain('placeholder="0.00"')
    expect(html).not.toContain('value="0"')
  })
})

describe("priced product: field prefills", () => {
  it("a stored price shows as typed text", () => {
    expect(priceDraftFor(12.5)).toBe("12.5")
    expect(render(12.5)).toContain('value="12.5"')
  })
})

describe("typed value and empty value save", () => {
  it("a typed amount saves as that amount", () => {
    expect(priceFromDraft("125.5")).toBe(125.5)
    expect(priceFromDraft("0.5")).toBe(0.5)
  })
  it("an empty field saves as 0, never NaN", () => {
    expect(priceFromDraft("")).toBe(0)
    expect(Number.isNaN(priceFromDraft(""))).toBe(false)
  })
  it("non-numeric text saves as 0, never NaN", () => {
    expect(priceFromDraft("abc")).toBe(0)
  })
})

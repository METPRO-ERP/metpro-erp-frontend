import { describe, it, expect } from "vitest"
import { readFileSync } from "node:fs"
import path from "node:path"
import { menuPosition } from "@/lib/menuPosition"

const base = {
  menuWidth: 224,
  menuHeight: 200,
  viewportWidth: 1280,
  viewportHeight: 800,
}
const trig = (top: number) => ({ top, bottom: top + 36, left: 1100, right: 1136 })

describe("menuPosition", () => {
  it("opens below the trigger, right-aligned to it, when there is room", () => {
    const p = menuPosition({ ...base, trigger: trig(200) })
    expect(p.placement).toBe("below")
    expect(p.top).toBe(200 + 36 + 8)
    expect(p.left).toBe(1136 - 224)
  })

  it("flips above the trigger near the bottom of the viewport", () => {
    const p = menuPosition({ ...base, trigger: trig(700) })
    expect(p.placement).toBe("above")
    expect(p.top).toBe(700 - 8 - 200)
  })

  it("stays below when there is no room above either", () => {
    const p = menuPosition({ ...base, viewportHeight: 240, trigger: trig(60) })
    expect(p.placement).toBe("below")
  })

  it("clamps to the viewport on a narrow screen", () => {
    const p = menuPosition({ ...base, viewportWidth: 300, trigger: { top: 100, bottom: 136, left: 10, right: 46 } })
    expect(p.left).toBeGreaterThanOrEqual(8)
    expect(p.left + 224).toBeLessThanOrEqual(300 - 8 + 0.0001)
  })
})

// The panel is portaled to <body> and clicks inside it count as inside.
describe("OverflowMenu wiring", () => {
  const src = readFileSync(path.join(process.cwd(), "components/quotes/OverflowMenu.jsx"), "utf8")
  it("renders the panel through a portal to document.body", () => {
    expect(src).toContain("createPortal(")
    expect(src).toContain("document.body")
  })
  it("treats the portaled panel as inside for click-outside", () => {
    expect(src).toContain("panelRef.current.contains(t)")
  })
})

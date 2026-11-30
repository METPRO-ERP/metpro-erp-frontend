import { describe, it, expect, vi } from "vitest"
import { revealEditForm } from "@/lib/productEditFocus"

function stubs() {
  const form = { scrollIntoView: vi.fn() }
  const nameField = { focus: vi.fn() }
  return { form, nameField }
}

describe("product edit mode reveal", () => {
  it("edit mode scrolls the form into view and focuses Nombre", () => {
    const { form, nameField } = stubs()
    revealEditForm({ request: 1, form, nameField })
    expect(form.scrollIntoView).toHaveBeenCalledTimes(1)
    expect(form.scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth", block: "start" })
    expect(nameField.focus).toHaveBeenCalledTimes(1)
    expect(nameField.focus).toHaveBeenCalledWith({ preventScroll: true })
  })

  it("a later edit request runs the reveal again", () => {
    const { form, nameField } = stubs()
    revealEditForm({ request: 1, form, nameField })
    revealEditForm({ request: 2, form, nameField })
    expect(form.scrollIntoView).toHaveBeenCalledTimes(2)
    expect(nameField.focus).toHaveBeenCalledTimes(2)
  })

  it("create mode (request 0, page load, save, Cancelar) does neither", () => {
    const { form, nameField } = stubs()
    revealEditForm({ request: 0, form, nameField })
    expect(form.scrollIntoView).not.toHaveBeenCalled()
    expect(nameField.focus).not.toHaveBeenCalled()
  })

  it("missing elements do not throw", () => {
    expect(() => revealEditForm({ request: 1, form: null, nameField: null })).not.toThrow()
  })
})

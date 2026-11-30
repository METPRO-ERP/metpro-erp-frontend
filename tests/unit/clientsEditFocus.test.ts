import { describe, it, expect, vi } from "vitest"
import { revealEditForm } from "@/lib/productEditFocus"

// The clients list page uses the same shared helper as products.
// These tests pin the clients wiring: Editar reveals and focuses; create mode does not.
function stubs() {
  const form = { scrollIntoView: vi.fn() }
  const nameField = { focus: vi.fn() }
  return { form, nameField }
}

describe("clients edit mode reveal", () => {
  it("Editar scrolls the client form into view and focuses Nombre de la empresa", () => {
    const { form, nameField } = stubs()
    revealEditForm({ request: 1, form, nameField })
    expect(form.scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth", block: "start" })
    expect(nameField.focus).toHaveBeenCalledWith({ preventScroll: true })
  })

  it("a later Editar click runs the reveal again", () => {
    const { form, nameField } = stubs()
    revealEditForm({ request: 1, form, nameField })
    revealEditForm({ request: 2, form, nameField })
    expect(form.scrollIntoView).toHaveBeenCalledTimes(2)
    expect(nameField.focus).toHaveBeenCalledTimes(2)
  })

  it("create mode (request 0: page load, save, Cancelar) does neither", () => {
    const { form, nameField } = stubs()
    revealEditForm({ request: 0, form, nameField })
    expect(form.scrollIntoView).not.toHaveBeenCalled()
    expect(nameField.focus).not.toHaveBeenCalled()
  })
})

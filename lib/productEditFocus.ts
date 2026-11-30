// Presentation only. When the product form switches to edit mode from a list row,
// bring the form into view and move focus to the first field.
// Create mode never calls this: the caller passes request 0 (no edit has been started).

export type ScrollableEl = { scrollIntoView: (opts: ScrollIntoViewOptions) => void }
export type FocusableEl = { focus: (opts?: FocusOptions) => void }

export function revealEditForm(args: {
  request: number
  form: ScrollableEl | null
  nameField: FocusableEl | null
}): void {
  if (args.request <= 0) return
  args.form?.scrollIntoView({ behavior: "smooth", block: "start" })
  // preventScroll keeps the smooth scroll from being cut short by focus.
  args.nameField?.focus({ preventScroll: true })
}

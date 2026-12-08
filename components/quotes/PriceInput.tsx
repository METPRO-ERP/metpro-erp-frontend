"use client"
import * as React from "react"

// Presentation only. A stored 0 shows an EMPTY field (placeholder 0.00), ready for typing.
// The draft is kept as typed, so decimals work. Empty stores 0. Priced values prefill.

/** What the field shows for a stored price. 0 (no pricing info) is empty. */
export function priceDraftFor(value: number | null | undefined): string {
  if (value === null || value === undefined || value === 0) return ""
  return String(value)
}

/** What a typed draft stores. Empty or not a number stores 0. */
export function priceFromDraft(text: string): number {
  const n = parseFloat(text)
  return Number.isFinite(n) ? n : 0
}

type Props = Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> & {
  value: number
  onChange: (price: number) => void
}

export function PriceInput({ value, onChange, ...rest }: Props) {
  const [draft, setDraft] = React.useState(() => priceDraftFor(value))
  const [lastValue, setLastValue] = React.useState(value)

  // The parent changed the price from outside (product pick, load). Re-sync the draft.
  if (value !== lastValue) {
    setLastValue(value)
    if (priceFromDraft(draft) !== value) setDraft(priceDraftFor(value))
  }

  return (
    <input
      {...rest}
      type="number"
      placeholder="0.00"
      value={draft}
      onChange={(e) => {
        const text = e.target.value
        setDraft(text)
        onChange(priceFromDraft(text))
      }}
    />
  )
}

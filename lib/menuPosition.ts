// Presentation only. Places a floating menu under its trigger (right-aligned),
// or above it when there is no room below. Used by OverflowMenu, rendered via a portal.

export type Rect = { top: number; bottom: number; left: number; right: number }

export function menuPosition(args: {
  trigger: Rect
  menuWidth: number
  menuHeight: number
  viewportWidth: number
  viewportHeight: number
  gap?: number
  margin?: number
}): { top: number; left: number; placement: "below" | "above" } {
  const gap = args.gap ?? 8
  const margin = args.margin ?? 8
  const { trigger, menuWidth, menuHeight, viewportWidth, viewportHeight } = args

  let left = trigger.right - menuWidth
  left = Math.min(left, viewportWidth - menuWidth - margin)
  left = Math.max(left, margin)

  const below = trigger.bottom + gap
  const above = trigger.top - gap - menuHeight
  const fitsBelow = below + menuHeight <= viewportHeight - margin
  const fitsAbove = above >= margin

  if (!fitsBelow && fitsAbove) return { top: above, left, placement: "above" }
  return { top: below, left, placement: "below" }
}

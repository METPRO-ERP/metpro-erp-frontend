import * as React from "react"
import Link from "next/link"
import type { Route } from "next"

import { cn } from "@/lib/utils"

/**
 * Back link to a page's parent list, shown top-left above the title.
 * Same pattern as the existing "Volver al inventario" text links: hit-44 gives the
 * invisible 44px tap zone below 768px and on touch only. Nothing changes on desktop.
 * Always a route link, never history.back(), so the user lands on the list from any entry point.
 */
export interface BackLinkProps {
  href: string
  label: string
  className?: string
}

export function BackLink({ href, label, className }: BackLinkProps) {
  return (
    <Link
      href={href as Route}
      className={cn("hit-44 relative mb-2 inline-flex items-center text-sm underline", className)}
    >
      ← {label}
    </Link>
  )
}

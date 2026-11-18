import type { ReactNode } from "react"

/**
 * Soft page-enter transition on every route change.
 * Pure CSS so content is never stuck invisible before hydration.
 */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="page-enter">{children}</div>
}

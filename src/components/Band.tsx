import type { ReactNode } from 'react'

interface BandProps {
  readonly look: 'tint' | 'deep'
  readonly children: ReactNode
}

/** A rounded stretch of colour, nearly as wide as the window. */
export function Band({ look, children }: BandProps) {
  return <div className={`band pixels band-${look} mx-2 sm:mx-3`}>{children}</div>
}

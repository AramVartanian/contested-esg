import type { ReactNode } from 'react'

interface SectionIntroProps {
  readonly title: string
  readonly children: ReactNode
}

/** Section opener: a claim on one line where it fits, and one or two short sentences right below it. */
export function SectionIntro({ title, children }: SectionIntroProps) {
  return (
    <div>
      <h2 className="text-[clamp(1.75rem,3.2vw,2.5rem)] leading-[1.1] tracking-[-0.025em]">{title}</h2>
      <p className="mt-3 max-w-[84ch] text-lg leading-relaxed text-muted">{children}</p>
    </div>
  )
}

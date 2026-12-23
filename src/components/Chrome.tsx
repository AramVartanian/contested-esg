import { ArrowTopRightIcon, ArrowUpIcon, LinkedInLogoIcon } from '@radix-ui/react-icons'

import { LINKS } from '@/lib/site'
import { Logo } from './Logo'

const SECTIONS = [
  { label: 'The problem', href: '#problem' },
  { label: 'Method', href: '#method' },
  { label: 'Try it', href: '#try' },
  { label: 'Findings', href: '#findings' },
] as const

/** The one link that stays on phones. */
const PHONE_SECTION = '#try'

export function TopBar() {
  return (
    <header className="sticky top-0 z-50 bg-ground/90 backdrop-blur-md">
      <nav aria-label="Contested" className="flex h-16 items-center justify-between gap-4 px-5 sm:px-6">
        <a href="#top" className="flex min-h-11 items-center gap-2.5 font-display text-xl font-medium tracking-[-0.02em]">
          <Logo className="size-7" />
          Contested
        </a>
        <div className="flex items-center gap-1 sm:gap-3">
          {SECTIONS.map((section) => (
            <a
              key={section.href}
              href={section.href}
              className={`min-h-11 items-center px-2.5 text-[0.9375rem] font-medium text-muted transition-colors hover:text-ink ${
                section.href === PHONE_SECTION ? 'flex' : 'hidden sm:flex'
              }`}
            >
              {section.label}
            </a>
          ))}
        </div>
      </nav>
    </header>
  )
}

export function Closing() {
  return (
    <footer className="p-2 sm:p-3">
      <div className="panel pixels">
        <div className="shell py-16 text-center sm:py-24">
          <h2 className="text-[clamp(2.25rem,5vw,4rem)] leading-[1.03] tracking-[-0.03em]">Ask for the range, not the rank.</h2>
          <p className="mx-auto mt-5 max-w-[56ch] text-lg leading-relaxed text-white/80">
            Our team built Contested in 24 hours at ETHack 2026 at ETH Zürich, for a challenge set by Citadel. This version runs on public
            data and is by Aram Vartanian.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href="#try" className="btn btn-light">
              <ArrowUpIcon aria-hidden="true" />
              <span>Pick a formula</span>
            </a>
            <a href={LINKS.personalSite} target="_blank" rel="noopener noreferrer" className="btn btn-glass">
              <span>Aram Vartanian</span>
              <ArrowTopRightIcon aria-hidden="true" />
            </a>
            <a href={LINKS.linkedin} target="_blank" rel="noopener noreferrer" className="btn btn-glass">
              <LinkedInLogoIcon aria-hidden="true" />
              <span>LinkedIn</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}

import { ArrowDownIcon } from '@radix-ui/react-icons'
import type { CSSProperties } from 'react'

import { Band } from '@/components/Band'
import { Closing, TopBar } from '@/components/Chrome'
import { ExampleSection } from '@/components/ExampleSection'
import { Findings } from '@/components/Findings'
import { FormulaTool } from '@/components/FormulaTool'
import { GrowthStory } from '@/components/GrowthStory'
import { LimitsSection } from '@/components/LimitsSection'
import { MeasureSection } from '@/components/MeasureSection'
import { ProblemStory } from '@/components/ProblemStory'
import { RankingField } from '@/components/RankingField'
import { ScrollReveals } from '@/components/ScrollReveals'
import { SectionIntro } from '@/components/SectionIntro'
import { WhySection } from '@/components/WhySection'

const delay = (seconds: number): CSSProperties => ({ '--arrive-delay': `${seconds}s` }) as CSSProperties

function Hero() {
  return (
    <section id="top" className="panel mx-2 scroll-mt-20 sm:mx-3">
      <RankingField className="absolute inset-x-0 bottom-0 -z-1 h-40 sm:h-52" />
      <div className="px-5 pt-14 pb-32 text-center sm:pt-20 sm:pb-36">
        <h1 className="arrive text-[clamp(2.75rem,7.4vw,6.5rem)] leading-[0.98] tracking-[-0.04em]">Ranked first. Ranked last.</h1>
        <p style={delay(0.08)} className="arrive mx-auto mt-6 max-w-[40ch] text-lg leading-relaxed text-white/85 sm:text-xl">
          Every ESG rating hides a formula. Change it, and the same company can go from best to worst.
        </p>
        <div style={delay(0.16)} className="arrive mt-8">
          <a href="#try" className="btn btn-light">
            <span>Pick a formula</span>
            <ArrowDownIcon aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <>
      <TopBar />
      <main className="relative">
        <Hero />
        <ProblemStory />
        <Band look="tint">
          <MeasureSection />
        </Band>
        <WhySection />
        <Band look="deep">
          <GrowthStory />
          <ExampleSection />
        </Band>
        <section id="try" className="shell pt-12 sm:pt-16">
          <SectionIntro title="Pick a formula. Get the ranking you want.">
            A serious analyst could defend every option here. Switch one and watch who climbs.
          </SectionIntro>
          <div className="mt-8">
            <FormulaTool />
          </div>
        </section>
        <Findings />
        <Band look="tint">
          <LimitsSection />
        </Band>
      </main>
      <Closing />
      <ScrollReveals />
    </>
  )
}

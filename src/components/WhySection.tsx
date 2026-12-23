/** Greenhouse gas emissions of US sites in 2023, divided by revenue and by cash flow from operations of the same year. */
const DIVISIONS = [
  {
    title: 'Tonnes per million dollars of revenue',
    rows: [
      { name: 'Marathon Petroleum', value: 226, isAhead: false },
      { name: 'Valero', value: 162, isAhead: true },
    ],
  },
  {
    title: 'Tonnes per million dollars of cash flow',
    rows: [
      { name: 'Marathon Petroleum', value: 2376, isAhead: true },
      { name: 'Valero', value: 2548, isAhead: false },
    ],
  },
] as const

/** Text on the left, the small chart it talks about on the right. */
export function WhySection() {
  return (
    <section id="why" className="shell py-12 sm:py-16">
      <h2 className="text-[clamp(1.75rem,3.2vw,2.5rem)] leading-[1.1] tracking-[-0.025em]">Same emissions, opposite winners.</h2>
      <div className="mt-4 grid gap-8 lg:grid-cols-2 lg:items-start lg:gap-14">
        <div>
          <p className="max-w-[48ch] text-lg leading-relaxed text-muted">
            Marathon Petroleum emits more than Valero, but it is also the bigger company. So you divide by size. Divide by revenue, and
            Valero is cleaner. Divide by cash flow, and Marathon is.
          </p>
          <p className="mt-5 max-w-[60ch] text-sm leading-relaxed text-muted">
            US sites in 2023: 33.5 and 23.5 million tonnes of CO2 equivalents, from the EPA, weighted by ownership. Revenue and cash flow
            from SEC filings. Valero’s refineries abroad count in its revenue but not in its emissions.
          </p>
        </div>
        <div className="card divide-y divide-line">
          {DIVISIONS.map((division) => {
            const largest = Math.max(...division.rows.map((row) => row.value))
            return (
              <figure key={division.title} className="p-5 sm:p-6">
                <figcaption className="text-sm text-muted">{division.title}</figcaption>
                <ul className="mt-3 space-y-3">
                  {division.rows.map((row) => (
                    <li key={row.name} className={row.isAhead ? 'font-medium' : ''}>
                      <div className="flex items-baseline justify-between gap-4">
                        <span>{row.name}</span>
                        <span className="nums">{row.value.toLocaleString('en-US')}</span>
                      </div>
                      <div aria-hidden="true" className="mt-1.5 h-2 rounded-[3px] bg-tint">
                        <div
                          data-grow
                          className={`h-full rounded-[3px] ${row.isAhead ? 'bg-stands' : 'bg-stands/35'}`}
                          style={{ width: `${(row.value / largest) * 100}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              </figure>
            )
          })}
        </div>
      </div>
    </section>
  )
}

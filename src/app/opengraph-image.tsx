import { ImageResponse } from 'next/og'

import { COMPANY_COUNT, FORMULA_COUNT, IMPROVED, companyByTicker, formulaAt } from '@/lib/formulas'

export const alt = 'Contested: ranked first, ranked last. Halliburton under 144 sustainability formulas.'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const SQUARE = 13
const ACROSS = 3
const COLUMN_WIDTH = 1080 / COMPANY_COUNT

/** Share card: the headline over Halliburton's squares, one per distinct formula. */
export default function OpengraphImage() {
  const { places } = companyByTicker('HAL')
  const formulas = Array.from({ length: FORMULA_COUNT }, (_, index) => index)
  const columns = Array.from({ length: COMPANY_COUNT }, (_, column) =>
    formulas.filter((index) => Math.floor(places[index]) === column + 1).map((index) => formulaAt(index).direction === IMPROVED),
  )

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 60,
        background: 'linear-gradient(180deg, #235640 0%, #0E2A20 100%)',
        color: '#FFFFFF',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={{ fontSize: 34, color: '#CDF3DF' }}>Contested</div>
        <div style={{ fontSize: 84, letterSpacing: -3, lineHeight: 1 }}>Ranked first. Ranked last.</div>
        <div style={{ fontSize: 31, color: 'rgba(255,255,255,0.8)' }}>Halliburton under 144 fair sustainability formulas.</div>
      </div>
      <div style={{ display: 'flex', alignItems: 'flex-end' }}>
        {columns.map((squares, column) => (
          <div key={column} style={{ display: 'flex', flexWrap: 'wrap-reverse', width: COLUMN_WIDTH }}>
            {squares.map((isImproved, index) => (
              <div
                key={index}
                style={{
                  width: SQUARE,
                  height: SQUARE,
                  marginRight: COLUMN_WIDTH / ACROSS - SQUARE - 2,
                  marginTop: 4,
                  borderRadius: 2,
                  background: isImproved ? '#F9964A' : '#CDF3DF',
                }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>,
    size,
  )
}

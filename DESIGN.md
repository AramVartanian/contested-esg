# Contested: design

## Brand core
- **Idea:** a score is only one of many possible answers, so show all of them.
- **Personality:** clear, curious, fair. Not accusing, not corporate, not academic.
- **Signature move:** one square is one formula. The pixel squares from WatchBear and MensaMatch become the data here.
- **Type voice:** Funnel Display for claims, Funnel Sans for everything else. Friendly but exact.
- **Colour meaning:** green is where a company stands, orange is how it improved. In the range chart orange marks ranks that are no better than chance.
- **Motion:** things glide to a new place, because the whole point is that ranks move.
- **Copy voice:** short claims, plain words. "Ranked first. Ranked last." and "Ask for the range, not the rank."
- **Wordmark:** Contested in Funnel Display 500, tracking -0.02em, next to two uneven piles of squares.

## Family
Shares the claim headings with one short paragraph and the light cool ground with WatchBear and MensaMatch. It also shares the rounded look: round buttons, rounded cards and panels. Its own part is the deep green, the coloured bands and the squares.

## Tokens
All in `src/app/globals.css`. Panels and bands use `--radius-panel`, cards and frames `--radius-card`, buttons are fully round, data marks 1.5 to 3px. No one-off colours in components. The logo, icon and share image use hex copies because they render outside the page.

## Ground
- **Open, close and 404:** green gradient plus a static noise tile at 0.22 (`.panel`), rounded, with a small margin to the window.
- **Hero picture:** `RankingField`, 18 faint columns behind the lower part of the hero. Real first and last rankings from `lib/hero-ranking.ts`. Orange is Halliburton. It only moves with the scroll, never by itself.
- **Bands** (`Band`, `.band-tint`, `.band-deep`): rounded stretches of colour, nearly as wide as the window. `.band-deep` swaps the colour tokens, so components inside need no changes. Pictures on it sit in a `.frame`. Order: light, tint, light, deep, light, tint, closing green.

## Layout
- **Hero:** claim, one sentence, one button, about 500px high so the next section shows below it. No switches, no legends. The page then runs top down: why ratings disagree, how you measure, one formula becomes 144, what that does to Halliburton, try it, findings.
- **Nothing floats.** Every picture sits in a card, band or frame together with its text. 
- **One reading order, everywhere:** headline on one line, one or two short sentences right below it, then the picture (`SectionIntro`). Never put the paragraph beside the headline. Where a chart is small, its text stands left of it and starts at the same height.
- **Less text:** if the picture already says it, leave the sentence out. Details belong in the fold-out list at the end.
- **Texture:** `.pixels` scatters loose squares along both sides of coloured areas and fades out before the text.
- **Spacing:** sections use `py-12 sm:py-16`, opener to content `mt-8`. Content is at most 70rem wide.
- **The disagreement story** is two boxes side by side, text on top and picture below in each.
- **No rows of three cards.** The ways to measure are a table read row by row (what you count, could be fine, could be a warning), the papers are a list by year.
- **The 100 squares of disagreement** end as three bars, two squares high, on one left edge. Each number and label sits on top of its bar, so the lengths compare directly.

## Motion
- Squares 700ms with a 220ms spread, ranking rows 520ms, both on `--ease-glide`. Longer than the usual 300ms because the movement is the content.
- **Two scroll stories** (GSAP ScrollTrigger, scrubbed): the 100 squares sort within 160px of scrolling, starting only when the whole picture is on screen, and are never held in place. One square growing into 144 is held with CSS `position: sticky`. Its full scene needs 64rem of width and 40rem of height. Below that (`compact`), only the 144 field is held. Every size follows the scroll.
- Cards and bars reveal once on entering (`data-reveal`, `data-grow`, handled by `ScrollReveals`). Never hide content in CSS for a reveal, so the page stays readable without JavaScript.
- `scene` in `globals.css` and `SCENE_QUERY` in `lib/story.ts` are the same query. Change both.
- Hover: rows in charts and lists get the tint.
- Everything else 160ms. Reduced motion turns all of it off.

## Bans on top of the master list
- No red and green as good and bad. The site does not judge companies.
- No single rank shown without a way to see its range.

# Contested

Why ESG ratings disagree, shown on 18 energy companies ranked under 144 sustainability formulas.

**Live:** https://contested-esg.vercel.app

Every ESG rating hides a formula. Contested runs all 144 combinations of five reasonable choices on the same public data and shows how far each company moves. Halliburton comes first under 12 of them and last under 16.

You can pick your own formula on the page, or find the one that makes a company look best.

Our team built Contested in 24 hours at ETHack 2026 at ETH Zürich, for a challenge set by Citadel. This version runs on public data and is by [Aram Vartanian](https://github.com/AramVartanian).

## The 144 formulas

| Choice | Options |
|---|---|
| What do you grade? | where it stands, how it improved |
| Which years? | latest year, three-year average |
| Divide by what? | revenue, assets, cash flow |
| How does it become a grade? | by rank, plain scale, log scale |
| What counts most? | all equal, environment, social, governance |

2 × 2 × 3 × 3 × 4 = 144. The method is called specification curve analysis: run every defensible version, then show all the results.

## What came out

- For six of the 18 companies, the middle half of the ranks is at least as wide as pure chance would give.
- The choice that matters most is whether you grade where a company stands or how it improved. Switching it moves a company by 6 places on average.
- What you divide by matters least: 1.2 places on average.

## The data

14 measures for 2019 to 2023, all from US government sources:

| Source | Measures |
|---|---|
| [EPA Greenhouse Gas Reporting Program](https://www.epa.gov/ghgreporting) | greenhouse gases, methane |
| [EPA Toxics Release Inventory](https://www.epa.gov/toxics-release-inventory-tri-program) | toxic releases to air, to water and in total, production waste |
| [EPA enforcement cases](https://echo.epa.gov/tools/data-downloads) | penalties |
| [OSHA injury records](https://www.osha.gov/Establishment-Specific-Injury-and-Illness-Data) | injuries, serious injuries, lost or restricted days |
| [SEC filings](https://www.sec.gov/edgar/search/) | median pay, CEO pay ratio, votes on executive pay and on directors, company size |

The prepared numbers are in [`data/public`](data/public). The pay and vote figures in `governance.json` were read out of the filings and checked by hand.

## What it does not show

- The 144 formulas are the ones on our list. "First under 12" describes our choices and is no probability.
- The exact counts are fragile. With measures dropped or random errors added, the number of companies as wide as chance went from six to anywhere between two and nine.
- Emissions, toxic releases, penalties and injuries only cover sites in the US.
- Some companies miss some measures. Halliburton, Baker Hughes and SLB have no greenhouse gas grade, for example. A missing measure is skipped and the others count more.
- It says nothing about sectors other than energy, and it is no investment advice.

The page lists the remaining gaps under "What is missing in the data".

## Run it

```bash
npm install
npm run dev
```

The site runs on http://localhost:4840. It needs no keys, no database and no settings.

```bash
npm test
npm run typecheck
npm run lint
```

To compute all ranks again from `data/public` (needs Python with numpy):

```bash
python3 scripts/data/rank.py
python3 -m unittest discover scripts/data
```

The `collect_*.py` scripts rebuild the other files in `data/public` from the original downloads, which are too large for this repository. They also need pandas, openpyxl and pyxlsb.

Built with Next.js, React, TypeScript, Tailwind and GSAP. The design rules are in [DESIGN.md](DESIGN.md).

## Licence

All rights reserved, see [LICENSE](LICENSE). You may read the code; you may not copy, modify, redistribute or run your own copy of it for anything but trying it out without written permission. The underlying figures come from US government sources. The Funnel fonts are under the [SIL Open Font License](src/app/fonts/OFL.txt).

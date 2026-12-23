"""Read SEC company facts in data/raw/facts into data/public/size.json (US dollars)."""

import json
import pathlib
from datetime import date

from companies import ALIASES, YEARS

ROOT = pathlib.Path(__file__).resolve().parents[2]
RAW = ROOT / "data" / "raw" / "facts"
FULL_YEAR_DAYS = 350
TAGS = {
    "revenue": (
        "Revenues",
        "RevenueFromContractWithCustomerExcludingAssessedTax",
        "RevenueFromContractWithCustomerIncludingAssessedTax",
    ),
    "assets": ("Assets",),
    "cash_flow": (
        "NetCashProvidedByUsedInOperatingActivities",
        "NetCashProvidedByUsedInOperatingActivitiesContinuingOperations",
    ),
}


def annual(facts: dict, tag: str) -> dict[int, float]:
    """Value per calendar year as first reported, so that revenue, assets and cash
    flow cover the same businesses. Split years are added up."""
    rows = [
        r
        for r in facts.get(tag, {}).get("units", {}).get("USD", [])
        if r["form"].startswith("10-K") and r["end"].endswith("12-31")
    ]
    result: dict[int, float] = {}
    for year in YEARS:
        ending = sorted((r for r in rows if r["end"].startswith(str(year))), key=lambda r: r["filed"])
        full = [r for r in ending if "start" not in r or days(r) >= FULL_YEAR_DAYS]
        if full:
            result[year] = full[0]["val"]
            continue
        # Chesapeake left bankruptcy in February 2021 and reported that year in two parts.
        rest = [r for r in ending if r["start"] != f"{year}-10-01" and days(r) > 300]
        if rest:
            head = [
                r for r in facts[tag]["units"]["USD"]
                if r.get("start") == f"{year}-01-01" and r["form"].startswith("10-K")
                and (date.fromisoformat(rest[-1]["start"]) - date.fromisoformat(r["end"])).days == 1
            ]
            if head:
                result[year] = rest[-1]["val"] + head[-1]["val"]
    return result


def days(row: dict) -> int:
    return (date.fromisoformat(row["end"]) - date.fromisoformat(row["start"])).days


def main() -> None:
    table = {}
    for ticker in ALIASES:
        facts = json.loads((RAW / f"{ticker}.json").read_text())["facts"]["us-gaap"]
        table[ticker] = {}
        for measure, tags in TAGS.items():
            found: dict[int, float] = {}
            for tag in tags:
                found = {**annual(facts, tag), **found}
            missing = [y for y in YEARS if found.get(y, 0) <= 0]
            if missing:
                raise SystemExit(f"{ticker} {measure}: nothing usable for {missing}")
            table[ticker][measure] = [found[y] for y in YEARS]
    (ROOT / "data" / "public" / "size.json").write_text(json.dumps(table, indent=1) + "\n")


if __name__ == "__main__":
    main()

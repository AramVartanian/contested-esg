"""Read OSHA Form 300A files in data/raw/osha into data/public/osha.json.

Rates are cases per 100 full-time workers a year: cases x 200,000 / hours.
"""

import json
import pathlib

import pandas as pd
from companies import ALIASES, YEARS, pattern

ROOT = pathlib.Path(__file__).resolve().parents[2]
RAW = ROOT / "data" / "raw" / "osha"
HOURS_PER_100_WORKERS = 200_000
# Hours per worker outside this range are typing errors, such as 23 million hours for 996 people.
PLAUSIBLE_HOURS = (400, 4500)
# Williams reported 2 offices for 2021 and 87 sites for 2023, so its years cannot be compared.
NOT_COMPARABLE = ("WMB",)
# Filed under "Williams Companies" by mistake.
NOT_THEIRS = "PLUMBING"
NUMBERS = {
    "hours": "total_hours_worked",
    "workers": "annual_average_employees",
    "deaths": "total_deaths",
    "away": "total_dafw_cases",
    "restricted": "total_djtr_cases",
    "other": "total_other_cases",
    "days_away": "total_dafw_days",
    "days_restricted": "total_djtr_days",
}


def load(year: int) -> pd.DataFrame:
    frame = pd.read_csv(RAW / f"{year}.csv", encoding="utf-8-sig", encoding_errors="replace", low_memory=False)
    company = frame["company_name"].fillna("").astype(str).str.upper().str.strip()
    site = frame["establishment_name"].fillna("").astype(str).str.upper().str.strip()
    numbers = {k: pd.to_numeric(frame[c], errors="coerce").fillna(0) for k, c in NUMBERS.items()}
    table = pd.DataFrame({"name": company.where(company.str.len() > 1, site), "site": site,
                          "street": frame["street_address"], **numbers})
    table = table.drop_duplicates(["name", "site", "street", "hours"], keep="last")
    per_worker = table["hours"] / table["workers"].where(table["workers"] > 0)
    return table[per_worker.between(*PLAUSIBLE_HOURS) & ~table["site"].str.contains(NOT_THEIRS)]


def rates(rows: pd.DataFrame) -> dict[str, float | None]:
    hours = float(rows["hours"].sum())
    if hours <= 0:
        return {"injuries": None, "serious": None, "days": None}
    serious = rows["away"].sum() + rows["restricted"].sum()
    every = serious + rows["other"].sum() + rows["deaths"].sum()
    days = rows["days_away"].sum() + rows["days_restricted"].sum()
    scale = HOURS_PER_100_WORKERS / hours
    return {k: round(float(v * scale), 3) for k, v in (("injuries", every), ("serious", serious), ("days", days))}


def main() -> None:
    years = {year: load(year) for year in YEARS}
    table = {}
    for ticker in ALIASES:
        if ticker in NOT_COMPARABLE:
            table[ticker] = {k: [None] * len(YEARS) for k in ("injuries", "serious", "days", "hours", "sites")}
            continue
        mine = [rows[rows["name"].str.contains(pattern(ticker, y))] for y, rows in years.items()]
        # The same site is sometimes filed twice under two spellings.
        found = [rows.drop_duplicates(["street", "hours", "workers"]) for rows in mine]
        yearly = [rates(rows) for rows in found]
        table[ticker] = {k: [row[k] for row in yearly] for k in ("injuries", "serious", "days")}
        table[ticker]["hours"] = [round(float(rows["hours"].sum())) for rows in found]
        table[ticker]["sites"] = [len(rows) for rows in found]
    (ROOT / "data" / "public" / "osha.json").write_text(json.dumps(table, indent=1) + "\n")


if __name__ == "__main__":
    main()

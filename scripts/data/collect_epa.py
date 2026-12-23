"""Read EPA files in data/raw/epa into data/public/epa.json.

Greenhouse gases: GHGRP, weighted by ownership share, metric tons CO2e.
Toxic releases: TRI, pounds. Penalties: ICIS-FE&C, dollars by settlement year.
"""

import json
import pathlib
import warnings

import pandas as pd
from companies import ALIASES, YEARS, bought_in, pattern

ROOT = pathlib.Path(__file__).resolve().parents[2]
RAW = ROOT / "data" / "raw" / "epa"
NOT_EMITTERS = ("Suppliers", "CO2 Injection", "Geologic Sequestration of CO2", "Industry Type")
# Most emissions of oilfield service firms happen at customers' sites, under the customer's name.
NO_GHG = ("BKR", "HAL", "SLB")
# Only these report every year under unchanged rules. Gas processing joined TRI in 2022.
TRI_COMPANIES = ("BKR", "CVX", "HAL", "MPC", "OXY", "PSX", "SLB", "VLO", "XOM")
GRAMS_PER_POUND = 453.592

Table = dict[str, dict[str, list[float | None]]]


def names(column: pd.Series) -> pd.Series:
    return column.fillna("").astype(str).str.upper().str.strip()


def facility_emissions(year: int) -> pd.DataFrame:
    book = pd.ExcelFile(RAW / f"ghgp_data_{year}.xlsx")
    parts = []
    for sheet in book.sheet_names:
        if sheet in NOT_EMITTERS or sheet.startswith("FAQ"):
            continue
        frame = pd.read_excel(book, sheet_name=sheet, header=3)
        total = [c for c in frame if str(c).startswith("Total reported")]
        methane = [c for c in frame if "CH4" in str(c)]
        if not total:
            raise SystemExit(f"{year} {sheet}: no total column")
        parts.append(
            pd.DataFrame(
                {
                    "id": frame["Facility Id"],
                    "ghg": pd.to_numeric(frame[total[0]], errors="coerce"),
                    "methane": pd.to_numeric(frame[methane[0]], errors="coerce") if methane else 0,
                }
            )
        )
    return pd.concat(parts).groupby("id")[["ghg", "methane"]].sum()


def owners_in(year: int, book: pd.ExcelFile) -> pd.DataFrame:
    parents = pd.read_excel(book, sheet_name=str(year))
    return parents.rename(columns=lambda c: str(c).upper())


def facilities_of(name: str, parents: pd.DataFrame) -> set[int]:
    return set(parents.loc[names(parents["PARENT COMPANY NAME"]).str.contains(name), "GHGRP FACILITY ID"])


def greenhouse(year: int, book: pd.ExcelFile) -> dict[str, dict[str, float | None]]:
    emissions = facility_emissions(year)
    parents, before = owners_in(year, book), owners_in(year - 1, book)
    share = pd.to_numeric(parents["PARENT CO. PERCENT OWNERSHIP"], errors="coerce") / 100
    parent = names(parents["PARENT COMPANY NAME"])
    result: dict[str, dict[str, float | None]] = {}
    for ticker in ALIASES:
        if ticker in NO_GHG:
            result[ticker] = {"ghg": None, "methane": None}
            continue
        owned = parents.assign(share=share)[parent.str.contains(pattern(ticker, year))]
        weight = owned.groupby("GHGRP FACILITY ID")["share"].sum().clip(upper=1)
        for deal in bought_in(ticker, year):
            # Most buyers report a bought site under their own name for the whole year.
            bought = facilities_of(deal.pattern, before) | facilities_of(deal.pattern, parents)
            weight = weight.where(~weight.index.isin(bought), weight * deal.share_of(year))
        found = emissions.reindex(weight.index).fillna(0)
        result[ticker] = {k: round(float((found[k] * weight).sum())) for k in ("ghg", "methane")}
    return result


def toxic(year: int) -> dict[str, dict[str, float | None]]:
    frame = pd.read_csv(RAW / f"tri_{year}.csv", low_memory=False)
    frame.columns = [c.split(". ", 1)[-1] if c[:1].isdigit() and ". " in c else c for c in frame]
    parent = names(frame["STANDARD PARENT CO NAME"].fillna(frame["PARENT CO NAME"]))
    pounds = frame["UNIT OF MEASURE"].map({"Pounds": 1.0, "Grams": 1 / GRAMS_PER_POUND})
    columns = {
        "air": ["5.1 - FUGITIVE AIR", "5.2 - STACK AIR"],
        "water": ["5.3 - WATER"],
        "toxic": ["TOTAL RELEASES"],
        "waste": ["PRODUCTION WSTE (8.1-8.7)"],
    }
    result: dict[str, dict[str, float | None]] = {}
    for ticker in ALIASES:
        if ticker not in TRI_COMPANIES:
            result[ticker] = dict.fromkeys(columns)
            continue
        mine = parent.str.contains(pattern(ticker, year))
        owned = pounds.copy()
        for deal in bought_in(ticker, year):
            owned = owned.where(~parent.str.contains(deal.pattern), owned * deal.share_of(year))
        result[ticker] = {
            key: round(
                float(sum((pd.to_numeric(frame.loc[mine, c], errors="coerce").fillna(0) * owned[mine]).sum() for c in cols))
            )
            for key, cols in columns.items()
        }
    return result


def penalties() -> dict[str, list[float | None]]:
    who = pd.read_csv(RAW / "CASE_DEFENDANTS.csv", dtype=str, encoding="latin1")
    cases = pd.read_csv(RAW / "CASE_ENFORCEMENT_CONCLUSIONS.csv", dtype=str, encoding="latin1")
    defendant = names(who[[c for c in who if "NAME" in c][0]])
    money = [c for c in cases if "PENALTY" in c]
    settled = pd.to_numeric(cases["SETTLEMENT_FY"], errors="coerce")
    amount = cases[money].apply(pd.to_numeric, errors="coerce").fillna(0).sum(axis=1)
    result: dict[str, list[float | None]] = {}
    for ticker in ALIASES:
        row: list[float | None] = []
        for year in YEARS:
            ids = set(who.loc[defendant.str.contains(pattern(ticker, year)), "CASE_NUMBER"])
            row.append(round(float(amount[(settled == year) & cases["CASE_NUMBER"].isin(ids)].sum())))
        result[ticker] = row
    return result


def main() -> None:
    warnings.filterwarnings("ignore", message="The pyxlsb engine")
    owners = pd.ExcelFile(RAW / "ghgparent.xlsb")
    yearly = [(greenhouse(y, owners), toxic(y)) for y in YEARS]
    fines = penalties()
    table: Table = {}
    for ticker in ALIASES:
        gas = {k: [g[ticker][k] for g, _ in yearly] for k in ("ghg", "methane")}
        tri = {k: [t[ticker][k] for _, t in yearly] for k in ("air", "water", "toxic", "waste")}
        table[ticker] = {**gas, **tri, "penalties": fines[ticker]}
    (ROOT / "data" / "public" / "epa.json").write_text(json.dumps(table, indent=1) + "\n")


if __name__ == "__main__":
    main()

"""Download the proxy statements and shareholder vote reports of the 18 companies.

    python3 scripts/fetch_sec_filings.py

The SEC asks automated clients for a contact address. The script asks for it
when it starts downloading, sends it only to www.sec.gov and never stores it.
Files land in data/raw/sec, which git ignores. Running it again skips files
that are already there.
"""
import json
import pathlib
import sys
import time
import urllib.error
import urllib.request
from collections.abc import Iterator

GENERIC_CLIENT = "public-data-research/1.0"
PAUSE_SECONDS = 0.2  # the SEC allows 10 requests per second, this stays at 5
FIRST_DAY, LAST_DAY = "2020-01-01", "2024-12-31"
VOTE_RESULTS_ITEM = "5.07"
OUT = pathlib.Path(__file__).parent.parent / "data" / "raw" / "sec"
CIKS = {
    "BKR": 1701605, "COP": 1163165, "CTRA": 858470, "CVX": 93410, "DVN": 1090012,
    "EOG": 821189, "EXE": 895126, "FANG": 1539838, "HAL": 45012, "KMI": 1506307,
    "MPC": 1510295, "OXY": 797468, "PSX": 1534701, "SLB": 87347, "TRGP": 1389170,
    "VLO": 1035002, "WMB": 107263, "XOM": 34088,
}


def fetch(url: str, client: str) -> bytes:
    time.sleep(PAUSE_SECONDS)
    request = urllib.request.Request(url, headers={"User-Agent": client})
    with urllib.request.urlopen(request, timeout=60) as response:
        return response.read()


def filing_tables(cik: int) -> list[dict]:
    index = json.loads(fetch(f"https://data.sec.gov/submissions/CIK{cik:010d}.json", GENERIC_CLIENT))
    older = [part["name"] for part in index["filings"]["files"] if part["filingTo"] >= FIRST_DAY]
    return [
        index["filings"]["recent"],
        *(json.loads(fetch(f"https://data.sec.gov/submissions/{name}", GENERIC_CLIENT)) for name in older),
    ]


def wanted(ticker: str, cik: int) -> Iterator[tuple[str, str]]:
    columns = ("form", "filingDate", "accessionNumber", "primaryDocument", "items")
    for table in filing_tables(cik):
        for form, day, accession, document, items in zip(*(table[name] for name in columns)):
            is_vote = form == "8-K" and VOTE_RESULTS_ITEM in items
            if not FIRST_DAY <= day <= LAST_DAY or not (form == "DEF 14A" or is_vote):
                continue
            kind = "vote" if is_vote else "proxy"
            folder = accession.replace("-", "")
            yield f"{ticker}_{kind}_{day}.htm", f"https://www.sec.gov/Archives/edgar/data/{cik}/{folder}/{document}"


def main() -> None:
    print("Looking up the filings of 18 companies ...")
    filings = [filing for ticker, cik in CIKS.items() for filing in wanted(ticker, cik)]
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "sources.json").write_text(json.dumps(dict(filings), indent=1) + "\n")
    missing = [(name, url) for name, url in filings if not (OUT / name).exists()]
    print(f"{len(filings)} filings found, {len(missing)} still to download.")
    if not missing:
        return
    contact = input("Contact email for the SEC: ").strip()
    if "@" not in contact:
        raise SystemExit("That is not an email address. Nothing was downloaded.")
    failed = []
    for number, (name, url) in enumerate(missing, 1):
        try:
            (OUT / name).write_bytes(fetch(url, f"public-data-research {contact}"))
            print(f"{number}/{len(missing)} {name}")
        except urllib.error.URLError as error:
            failed.append(name)
            print(f"{number}/{len(missing)} {name} failed: {error}", file=sys.stderr)
    print(f"Done. {len(missing) - len(failed)} downloaded, {len(failed)} failed.")


if __name__ == "__main__":
    main()

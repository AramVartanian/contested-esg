"""The 18 companies and the names they appear under in public records.

A business that was bought counts from the day the deal closed. In that year
its emissions count only for the months after closing, because the buyer's
revenue and cash flow only include those months too.
"""

import re
from datetime import date
from typing import NamedTuple

YEARS: tuple[int, ...] = (2019, 2020, 2021, 2022, 2023)


class Alias(NamedTuple):
    pattern: str
    closed: date | None = None

    def share_of(self, year: int) -> float:
        """Part of the year in which the business belonged to the company."""
        if self.closed is None or year > self.closed.year:
            return 1.0
        if year < self.closed.year:
            return 0.0
        return ((date(year + 1, 1, 1) - self.closed).days) / 365


ALIASES: dict[str, tuple[Alias, ...]] = {
    "BKR": (Alias(r"^BAKER HUGHES"), Alias(r"^BAKER PETROLITE"), Alias(r"^BHGE\b")),
    "COP": (Alias(r"^CONOCO ?PHILLIPS|^CONOCOCPHILLIPS"), Alias(r"^CONCHO RES|^COG OPERATING", date(2021, 1, 15))),
    "CTRA": (Alias(r"^COTERRA"), Alias(r"^CABOT OIL"), Alias(r"^CIMAREX", date(2021, 10, 1))),
    "CVX": (
        Alias(r"^CHEVRON(?! PHILLIPS)"),
        Alias(r"^NOBLE ENERGY", date(2020, 10, 5)),
        Alias(r"^PDC ENERGY", date(2023, 8, 7)),
    ),
    "DVN": (Alias(r"^DEVON ENERGY"), Alias(r"^WPX ENERGY", date(2021, 1, 7))),
    "EOG": (Alias(r"^EOG RES"),),
    "EXE": (
        Alias(r"^CHESAPEAKE (?:ENERGY|OPERATING|APP?AL|APPLACHIA|EXPLORATION)|^EXPAND ENERGY"),
        Alias(r"^VINE OIL", date(2021, 11, 1)),
        Alias(r"^CHIEF OIL", date(2022, 3, 9)),
    ),
    "FANG": (Alias(r"^DIAMONDBACK (?:E&P|ENERGY)"), Alias(r"^QEP RES", date(2021, 3, 17))),
    "HAL": (Alias(r"^HALLIBURTON|^SUMMIT ESP|^MULTI-CHEM GROUP"),),
    "KMI": (Alias(r"^KINDER MORGAN"),),
    "MPC": (
        Alias(r"^MARATHON (?:PETROLEUM|REFINING|PIPE)"),
        Alias(r"^MPLX|^ANDEAVOR|^MARKWEST"),
    ),
    "OXY": (
        Alias(r"^OCCIDENTAL|^OXY(?:VINYLS| USA| VINYLS)|^OXY$|^OPC CORPORATE"),
        Alias(r"^ANADARKO(?:$| E&P| EXPL| GATH| PETRO| US OFF)", date(2019, 8, 8)),
    ),
    "PSX": (Alias(r"^PHILLIPS ?66|\(PHILLIPS 66 COMPANY\)"), Alias(r"^DCP (?:MID|OPER)", date(2022, 8, 17))),
    "SLB": (
        Alias(r"^SCHLUMBERGER|^SLB(?! FREIGHT)|^M-?I SWACO|^M-I L"),
        Alias(r"^CAMERON,? (?:A SCHLUM|INTERNATIONAL)|^SMITH INTERNATIONAL(?! TRUCK)"),
    ),
    "TRGP": (Alias(r"^TARGA"), Alias(r"^LUCID ENERGY", date(2022, 7, 29))),
    "VLO": (Alias(r"(?:^|, |- ?)VALERO\b|^DIAMOND SHAMROCK REF|^PREMCOR"),),
    "WMB": (Alias(r"^(?:THE )?WILLIAMS (?:COS|COMPANIES|PARTNERS|FIELD SERV)"),),
    "XOM": (Alias(r"^EXXON|^XTO"), Alias(r"^DENBURY", date(2023, 11, 2))),
}


def pattern(ticker: str, year: int) -> str:
    """One regular expression for every name the company used in that year."""
    names = [alias.pattern for alias in ALIASES[ticker] if alias.share_of(year) > 0]
    return "|".join(f"(?:{name})" for name in names)


def bought_in(ticker: str, year: int) -> list[Alias]:
    return [alias for alias in ALIASES[ticker] if alias.closed and alias.closed.year == year]

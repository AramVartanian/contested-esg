"""Checks of the ranking that need the measures. Run: python3 -m unittest discover scripts/data"""

import re
import unittest
from unittest import mock

import numpy as np
import rank
from companies import ALIASES, pattern


class RankTest(unittest.TestCase):
    def test_every_formula_hands_out_all_places(self) -> None:
        _, places = rank.rank()
        self.assertEqual(places.shape, (18, 144))
        self.assertTrue(np.allclose(places.sum(axis=0), 18 * 19 / 2))

    def test_halliburton_is_never_first_without_the_votes(self) -> None:
        kept = tuple(m for m in rank.MEASURES if m.key not in ("saypay", "directors"))
        with mock.patch.object(rank, "MEASURES", kept):
            companies, places = rank.rank()
        self.assertGreater(places[companies.index("HAL")].min(), 1)

    def test_coverage_named_on_the_page(self) -> None:
        companies, measures, _ = rank.load()

        def missing(key: str) -> set[str]:
            known = np.isfinite(measures[key]).any(axis=1)
            return {c for c, k in zip(companies, known, strict=True) if not k}

        self.assertEqual(missing("ghg"), {"BKR", "HAL", "SLB"})
        self.assertEqual(missing("injuries"), {"CTRA", "WMB"})
        self.assertEqual(len(missing("toxic")), 9)
        self.assertEqual(len(measures), 14)

    def test_grade_runs_from_best_to_worst(self) -> None:
        for scale in rank.SCALES:
            grades = rank.grade(np.array([1.0, 2.0, 3.0, np.nan]), scale)
            self.assertEqual((grades[0], grades[2]), (100.0, 0.0))
            self.assertTrue(np.isnan(grades[3]))

    def test_names_that_were_once_matched_wrongly(self) -> None:
        cases = (
            ("VLO", "VALERON STRENGTH FILMS", False),
            ("VLO", "ST. CHARLES REFINERY, VALERO REFINING - NEW ORLEANS, LLC", True),
            ("COP", "CONOCOCPHILLIPS ALASKA", True),
            ("OXY", "ANADARKO MINERALS INC", False),
            ("OXY", "ANADARKO PETROLEUM CORP", True),
            ("EXE", "CHESAPEAKE APPALACHIA, LLC", True),
            ("EXE", "CHESAPEAKE BAPTIST SCHOOL", False),
        )
        for ticker, name, expected in cases:
            with self.subTest(name=name):
                self.assertEqual(re.search(pattern(ticker, 2023), name) is not None, expected)

    def test_bought_company_counts_from_closing(self) -> None:
        cimarex = next(alias for alias in ALIASES["CTRA"] if "CIMAREX" in alias.pattern)
        self.assertEqual([cimarex.share_of(year) for year in (2020, 2022)], [0.0, 1.0])
        self.assertAlmostEqual(cimarex.share_of(2021), 92 / 365)


if __name__ == "__main__":
    unittest.main()

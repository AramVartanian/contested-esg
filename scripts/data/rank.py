"""Rank the 18 companies under every formula, from the files in data/public.

The formula is the one from ETHack 2026. Only the data is new.
"""

import itertools
import json
import pathlib
from typing import NamedTuple

import numpy as np

ROOT = pathlib.Path(__file__).resolve().parents[2]
PUBLIC = ROOT / "data" / "public"
OUT = ROOT / "src" / "lib" / "places.json"
MIN_YEARS = 3
MIN_COMPANIES = 6
LOWER_IS_BETTER, HIGHER_IS_BETTER = 1, -1

BASES = ("revenue", "assets", "cash_flow")
WINDOWS = ("latest", "mean3")
DIRECTIONS = ("level", "change")
SCALES = ("percentile", "winsor_minmax", "log_minmax")
WEIGHTINGS = {
    "equal": (1 / 3, 1 / 3, 1 / 3),
    "env_led": (0.6, 0.2, 0.2),
    "social_led": (0.2, 0.6, 0.2),
    "governance_led": (0.2, 0.2, 0.6),
}


class Measure(NamedTuple):
    key: str
    source: str
    pillar: int
    direction: int
    per_size: bool


MEASURES = (
    *(Measure(k, "epa", 0, LOWER_IS_BETTER, True)
      for k in ("ghg", "methane", "air", "water", "toxic", "waste", "penalties")),
    *(Measure(k, "osha", 1, LOWER_IS_BETTER, False) for k in ("injuries", "serious", "days")),
    Measure("median", "governance", 1, HIGHER_IS_BETTER, False),
    Measure("ratio", "governance", 2, LOWER_IS_BETTER, False),
    Measure("saypay", "governance", 2, HIGHER_IS_BETTER, False),
    Measure("directors", "governance", 2, HIGHER_IS_BETTER, False),
)


def average_rank(values: np.ndarray) -> np.ndarray:
    below = (values[:, None] > values[None, :]).sum(axis=1)
    equal = (values[:, None] == values[None, :]).sum(axis=1)
    return below + (equal + 1) / 2


def mean_of(values: np.ndarray, axis: int) -> np.ndarray:
    known = np.isfinite(values)
    count = known.sum(axis=axis)
    total = np.where(known, values, 0).sum(axis=axis)
    return np.where(count > 0, total / np.maximum(count, 1), np.nan)


def summarise(series: np.ndarray, window: str, direction: str) -> np.ndarray:
    """(companies, years) to one number per company."""
    latest = window == "latest"
    end = series[:, 4] if latest else mean_of(series[:, 2:5], 1)
    if direction == "level":
        return end
    start = series[:, 2] if latest else mean_of(series[:, 0:3], 1)
    known = np.isfinite(start) & (np.abs(start) > 1e-12)
    return np.where(known, (end - start) / np.where(known, np.abs(start), 1), np.nan)


def grade(values: np.ndarray, scale: str) -> np.ndarray:
    """Lower is better in, 0 to 100 out."""
    result = np.full(values.shape, np.nan)
    known = np.isfinite(values)
    v = values[known]
    if len(v) < 2 or v.min() == v.max():
        result[known] = 50.0
        return result
    if scale == "percentile":
        result[known] = 100 * (len(v) - average_rank(v)) / (len(v) - 1)
    elif scale == "winsor_minmax":
        low, high = np.percentile(v, [5, 95])
        spread = high - low
        result[known] = 100 * (high - np.clip(v, low, high)) / spread if spread > 0 else 50.0
    else:
        shifted = v if v.min() > 0 else v - v.min() + 0.01 * (v.max() - v.min())
        logs = np.log(shifted)
        result[known] = 100 * (logs.max() - logs) / (logs.max() - logs.min())
    return result


def load() -> tuple[list[str], dict[str, np.ndarray], dict[str, np.ndarray]]:
    files = {n: json.loads((PUBLIC / f"{n}.json").read_text()) for n in ("epa", "osha", "governance", "size")}
    companies = sorted(files["size"])

    def series(source: str, key: str) -> np.ndarray:
        return np.array([files[source][c][key] for c in companies], dtype=float)

    measures = {}
    for m in MEASURES:
        values = series(m.source, m.key)
        enough = np.isfinite(values).sum(axis=1) >= MIN_YEARS
        if enough.sum() < MIN_COMPANIES:
            raise SystemExit(f"{m.key}: only {enough.sum()} companies have enough years")
        measures[m.key] = np.where(enough[:, None], values, np.nan)
    return companies, measures, {b: series("size", b) for b in BASES}


def total(grades: np.ndarray, weights: tuple[float, ...]) -> np.ndarray:
    pillars = np.array([m.pillar for m in MEASURES])
    scores = np.stack([mean_of(grades[:, pillars == p], 1) for p in range(3)], axis=1)
    share = np.isfinite(scores) * np.array(weights)
    return (np.nan_to_num(scores) * share).sum(axis=1) / share.sum(axis=1)


def rank() -> tuple[list[str], np.ndarray]:
    """Places, 1 is best: (companies, 144 formulas)."""
    companies, measures, sizes = load()
    columns = []
    for base, window, direction, scale in itertools.product(BASES, WINDOWS, DIRECTIONS, SCALES):
        grades = []
        for m in MEASURES:
            values = measures[m.key] / sizes[base] if m.per_size else measures[m.key]
            grades.append(grade(m.direction * summarise(values, window, direction), scale))
        table = np.stack(grades, axis=1)
        columns += [average_rank(-np.round(total(table, w), 9)) for w in WEIGHTINGS.values()]
    return companies, np.stack(columns, axis=1)


def main() -> None:
    companies, places = rank()
    rows = {c: [int(p) if p == int(p) else p for p in row.tolist()] for c, row in zip(companies, places, strict=True)}
    OUT.write_text(json.dumps(rows, separators=(",", ":")).replace("],", "],\n") + "\n")


if __name__ == "__main__":
    main()

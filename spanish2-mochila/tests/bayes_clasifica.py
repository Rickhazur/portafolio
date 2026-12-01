#!/usr/bin/env python3
"""Exact optimal Bayesian counting accuracy for Clasifica.

The child sees the remaining cards and gets immediate right/wrong feedback,
so a theoretically optimal policy can keep a posterior over the number of
"una" cards and guess the more probable article at each step.

This script computes that accuracy by dynamic programming (same recurrence
as the R5 review). It is the source of the 57.9 % figure in the README.
Run it on its own:  python3 tests/bayes_clasifica.py
check.py imports the helpers and asserts the limit of 0.60.
"""
from __future__ import annotations

from functools import lru_cache
from math import comb


def exact_accuracy(n: int, dist: dict[int, float]) -> float:
    """Mean per-card accuracy of the optimal sequential policy on n cards.

    dist maps k = number of "una" cards in the deal to its probability.
    Probabilities need not be pre-normalized.
    """
    total = sum(dist.values())
    if total <= 0:
        raise ValueError("dist must have positive mass")
    norm = {k: p / total for k, p in dist.items() if p > 0}

    @lru_cache(None)
    def v(seen_un: int, seen_una: int) -> float:
        seen = seen_un + seen_una
        if seen == n:
            return 0.0
        weights = {}
        for k, p in norm.items():
            if seen_una <= k and seen_un <= (n - k):
                weights[k] = p * comb(k, seen_una) * comb(n - k, seen_un)
        z = sum(weights.values())
        if z == 0:
            return 0.0
        # P(next is una | history)
        q = sum(w * (k - seen_una) / (n - seen) for k, w in weights.items()) / z
        return max(q, 1 - q) + q * v(seen_un, seen_una + 1) + (1 - q) * v(seen_un + 1, seen_una)

    return v(0, 0) / n


def uniform_split_accuracy(n: int = 10, lo: int = 4, hi: int = 6) -> float:
    ks = list(range(lo, hi + 1))
    return exact_accuracy(n, {k: 1 / len(ks) for k in ks})


def min_symmetric_accuracy(n: int = 10, lo: int = 4, hi: int = 6, steps: int = 1000) -> tuple[float, float]:
    """Minimum exact accuracy over symmetric distributions on {lo..hi}.

    For the 4/5/6 case this is p, 1-2p, p with p in [0, 0.5].
    Returns (accuracy, p_for_the_low_and_high_ends).
    """
    ks = list(range(lo, hi + 1))
    if len(ks) != 3:
        # general symmetric grid would go here; this game uses 3 bins
        raise ValueError("min_symmetric_accuracy is defined for a 3-bin split")
    best_acc, best_p = 1.0, 0.0
    for i in range(steps + 1):
        p = i / (2 * steps)  # 0 .. 0.5
        acc = exact_accuracy(n, {lo: p, lo + 1: 1 - 2 * p, hi: p})
        if acc < best_acc:
            best_acc, best_p = acc, p
    return best_acc, best_p


# Figures published in the README (1 decimal place, in percent).
UNIFORM_N10 = uniform_split_accuracy(10, 4, 6)
MIN_N10, MIN_N10_P = min_symmetric_accuracy(10, 4, 6)
UNIFORM_N10_PCT = round(UNIFORM_N10 * 100, 1)   # 58.0
MIN_N10_PCT = round(MIN_N10 * 100, 1)           # 57.9
N20_UNIFORM = uniform_split_accuracy(20, 8, 12)


def self_check() -> None:
    assert abs(UNIFORM_N10 - 0.5802645502645503) < 1e-12, UNIFORM_N10
    assert UNIFORM_N10_PCT == 58.0
    assert MIN_N10_PCT == 57.9, MIN_N10_PCT
    assert 0.578 < MIN_N10 < 0.580
    assert UNIFORM_N10 <= 0.60
    assert MIN_N10 <= UNIFORM_N10
    # 55 % is reached only around N = 20, not at N = 10
    assert N20_UNIFORM < 0.55
    assert UNIFORM_N10 > 0.55
    print(f"N=10 uniform on {{4,5,6}}: {UNIFORM_N10:.10f}  ({UNIFORM_N10_PCT} %)")
    print(f"N=10 minimum symmetric:   {MIN_N10:.10f}  ({MIN_N10_PCT} %)  at p4=p6={MIN_N10_P:.4f}")
    print(f"N=20 uniform on {{8..12}}: {N20_UNIFORM:.10f}  ({round(N20_UNIFORM*100,1)} %)")
    print("bayes_clasifica self-check OK")


if __name__ == "__main__":
    self_check()

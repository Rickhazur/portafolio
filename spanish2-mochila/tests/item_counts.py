#!/usr/bin/env python3
"""Reproducible item counts for stars, ABCD success and Kirkpatrick N2.

Clasifica (10) + Empaca (5) + ¿Tienes...? (6) = 21 evaluated items.
Escucha (6) is a worked example and is not in the ABCD / N2 comparison.
Stars still count all 27 scored items (6 + 21).

Run:  python3 tests/item_counts.py
check.py imports these constants and asserts they match game.js.
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

ESCUCHA_N = 6
CLASIFICA_N = 10
EMPACA_N = 5
TIENES_N = 6
STAR_ITEMS = ESCUCHA_N + CLASIFICA_N + EMPACA_N + TIENES_N  # 27
EVALUATED_ITEMS = CLASIFICA_N + EMPACA_N + TIENES_N  # 21


def _const(src: str, name: str) -> int:
    m = re.search(rf"const {name} = (\d+)\s*;", src)
    if m:
        return int(m.group(1))
    # e.g. const SCORED_TOTAL = ESCUCHA_N + ...; // 27 (stars)
    m = re.search(rf"const {name} = [^;]+;\s*//\s*(\d+)", src)
    if m:
        return int(m.group(1))
    raise ValueError(f"game.js is missing const {name}")


def assert_against_game(game_js: Path) -> dict[str, int]:
    src = game_js.read_text(encoding="utf-8")
    got = {
        "ESCUCHA_N": _const(src, "ESCUCHA_N"),
        "CLASIFICA_N": _const(src, "CLASIFICA_N"),
        "EMPACA_N": _const(src, "EMPACA_N"),
        "TIENES_N": _const(src, "TIENES_N"),
        "SCORED_TOTAL": _const(src, "SCORED_TOTAL"),
        "EVALUATED_ITEMS": _const(src, "EVALUATED_ITEMS"),
    }
    expect = {
        "ESCUCHA_N": ESCUCHA_N,
        "CLASIFICA_N": CLASIFICA_N,
        "EMPACA_N": EMPACA_N,
        "TIENES_N": TIENES_N,
        "SCORED_TOTAL": STAR_ITEMS,
        "EVALUATED_ITEMS": EVALUATED_ITEMS,
    }
    for k, ev in expect.items():
        if got[k] != ev:
            raise AssertionError(f"{k}: game.js has {got[k]}, item_counts.py has {ev}")
    if EVALUATED_ITEMS != 21:
        raise AssertionError(f"EVALUATED_ITEMS must be 21, got {EVALUATED_ITEMS}")
    if STAR_ITEMS != 27:
        raise AssertionError(f"STAR_ITEMS must be 27, got {STAR_ITEMS}")
    if STAR_ITEMS != EVALUATED_ITEMS + ESCUCHA_N:
        raise AssertionError("STAR_ITEMS must equal EVALUATED_ITEMS + ESCUCHA_N")
    return got


def main() -> None:
    root = Path(__file__).resolve().parents[1]
    got = assert_against_game(root / "game.js")
    print(
        f"EVALUATED_ITEMS={EVALUATED_ITEMS} "
        f"(Clasifica {CLASIFICA_N} + Empaca {EMPACA_N} + Tienes {TIENES_N}); "
        f"STAR_ITEMS={STAR_ITEMS} (plus Escucha {ESCUCHA_N}). "
        f"Matches game.js: {got}"
    )


if __name__ == "__main__":
    try:
        main()
    except Exception as e:
        print(e, file=sys.stderr)
        sys.exit(1)

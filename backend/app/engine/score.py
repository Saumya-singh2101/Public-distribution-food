"""F3 + F5 — Composite score, reasoning trace, coverage. Stage 3.

STUB: no logic yet.

Will provide:
  score_case(...) -> display score (capped at 100), severity band, the full
                     trace of rule hits, and coverage_pct.

Invariants this module is answerable for:
  * Shop #4521 scores EXACTLY 87 (30 + 25 + 22 + 10). Not 86, not 88.
  * #4102 scores 55 with coverage_pct 83; #4788 scores 53.
  * Weights total 120 plus a 10-point bonus = 130 possible; display caps at
    100. Do not renormalise the weights to remove the cap.
  * Skipped rules contribute 0 and reduce coverage_pct. They are never passed.
  * The z-score is a badge only and contributes ZERO.
"""

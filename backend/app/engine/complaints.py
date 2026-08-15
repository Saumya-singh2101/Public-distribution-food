"""F4 — Complaint auto-linking and corroboration bonus. Stage 3.

STUB: no logic yet.

Will provide:
  complaints_in_window(...) -> complaints filed against the shop within
                               corroboration.complaint_bonus.window_days
                               (14) of the case opening.
  bonus(...)                -> +10 when the count meets min_complaints (3),
                               otherwise 0.

Both thresholds come from rules.yaml, not from constants here.

Fixture expectations: #4521 has 7 complaints -> +10; #4102 has 2 -> 0 (below
the minimum); #4788 has 6 -> +10.
"""

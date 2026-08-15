"""F6 — Append-only audit trail and reproducibility. Stage 4.

STUB: no logic yet.

Will provide:
  log(...)       -> INSERT one audit_log row. Insert is the only operation
                    this module may ever perform.
  recompute(...) -> re-derive a case from its stored inputs and return
                    {stored, recomputed, identical}, writing a new
                    SCORE_RECOMPUTED row. It never mutates an existing row.

Events: CASE_OPENED, RULE_FIRED (one per fired rule), COMPLAINT_LINKED,
NOTE_ADDED, SCORE_RECOMPUTED.

Before any commit touching this file, run the invariant check in CLAUDE.md
section 6 — the grep for mutation calls against audit code. It must return
nothing. (The pattern is not repeated here: this docstring would match it and
the check would never come back clean.) An audit trail that can be edited is
not an audit trail.
"""

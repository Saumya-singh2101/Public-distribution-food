"""Rulebook endpoint — F2 surface. Stage 2.

STUB: no routes yet. Registered in main.py once the engine lands.

Will serve:
  GET /api/rulebook    parsed rules.yaml plus version and updated_by,
                       rendered as-is on the Rulebook screen.

Reads through engine/rulebook.load() at request time so an edit to
rules.yaml shows up without a restart.
"""

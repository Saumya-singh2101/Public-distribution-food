"""Plain-language memo. Stage 3.

STUB: no logic yet.

Will provide:
  build_memo(case, rule_hits) -> one sentence an officer can act on and an
                                 auditor can re-derive, naming each fired rule
                                 with its raw value and its threshold.

This is an f-string template. It is NOT an LLM call and must never be
described as AI-generated — "template now, LLM later" is a declared scoping
decision, and the code should stay truthful about it.

Target output (docs/contract/case_detail.json):
  "Shop #4521 flagged HIGH (87/100): weighing shortfall of 8.2% against a 5%
   tolerance, a 61-hour delivery gap against a 48-hour limit, and a 3.4 km
   route deviation."
"""

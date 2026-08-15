"""F2 — Versioned YAML rulebook. Stage 2.

STUB: no logic yet.

Will provide:
  load()               -> parsed rules.yaml (version, updated_by,
                          severity_bands, rules, corroboration), read at
                          runtime from app/rules.yaml.
  evaluate(rule, facts)-> one rule hit: fired | passed | skipped.

Rules are loaded from the YAML file every time. They are never mirrored into
Python constants — an officer edits rules.yaml and the change takes effect
without a code change, which is the whole point of the feature.

Operators used by the current rulebook: lt, gt, gte.
A fact that is absent from `facts` (or None) is "skipped", not "passed".
"""

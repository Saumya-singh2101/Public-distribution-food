"""F1 — Four-hop reconciliation ladder. Stage 2.

STUB: no logic yet.

Will provide:
  reconcile(cycle)   -> the three variances across
                        allocated -> dispatched -> weighed -> dispensed,
                        with None for any hop whose reading is unavailable.
  locate_gap(...)    -> the worst hop, one of
                        "allocation_to_dispatch" | "dispatch_to_receipt" |
                        "receipt_to_counter".

Fixture expectations (docs/contract/fixtures.md), to be asserted before any
implementation is written:
  #4521 -> -8.21% / -0.32%, gap_hop "dispatch_to_receipt"
  #4102 -> -6.10% / -0.29%, gap_hop "dispatch_to_receipt"
  #4788 -> -0.33% / -8.70%, gap_hop "receipt_to_counter"

F5 note: a missing hop reading yields None here and a "skipped" rule further
down. It must never be coerced to 0.
"""

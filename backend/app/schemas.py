"""Pydantic v2 response shapes.

These mirror docs/contract/case_detail.json key for key. The frontend builds
against that static file until Stage 3, so the two move together or not at all:
renaming a key here without renaming it there breaks the UI silently. If a
change looks necessary, flag it — do not do it on one side only.

The trace list is deliberately a flat list of rule hits including the ones that
passed and the ones we could not evaluate. A rule we could not check is not a
rule that passed, and the response must be able to say so.
"""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict

Severity = Literal["HIGH", "MEDIUM", "LOW"]
RuleSeverity = Literal["high", "medium", "low"]
RuleStatus = Literal["fired", "passed", "skipped"]
GapHop = Literal["allocation_to_dispatch", "dispatch_to_receipt", "receipt_to_counter"]


class ShopRef(BaseModel):
    """Just enough shop to render the case header and drop a map pin."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    block: str
    lat: float
    lng: float


class CycleSummary(BaseModel):
    """The four-hop ladder and the two variances the officer reads off it.

    Variances are percentages against the previous hop, rounded to 2 dp for
    display. Null on either kg field means the reading was unavailable, which
    is what makes the corresponding rule "skipped".
    """

    model_config = ConfigDict(from_attributes=True)

    allocated_kg: float
    dispatched_kg: float
    weighed_kg: float | None = None
    dispensed_kg: float | None = None
    variance_dispatch_to_receipt: float | None = None
    variance_receipt_to_counter: float | None = None


class RuleHitOut(BaseModel):
    """One trace row. raw_value carries its unit so the row reads as evidence.

    raw_value is null only when status is "skipped" — there was no reading to
    quote.
    """

    model_config = ConfigDict(from_attributes=True)

    rule_id: str
    label: str
    raw_value: str | None = None
    threshold: str
    contribution: int
    severity: RuleSeverity
    status: RuleStatus


class ComplaintBonus(BaseModel):
    """F4 corroboration: complaints inside the window, and what they added."""

    model_config = ConfigDict(from_attributes=True)

    count: int
    window_days: int
    contribution: int


class Statistical(BaseModel):
    """Confirming badge only. `confirms` never moves the score."""

    model_config = ConfigDict(from_attributes=True)

    z_score: float | None = None
    confirms: bool


class CaseDetail(BaseModel):
    """GET /api/cases/{case_id} — the canonical response.

    Frozen shape: docs/contract/case_detail.json is the worked example for
    shop #4521 and is the authority on key names and ordering.
    """

    model_config = ConfigDict(from_attributes=True)

    case_id: str
    shop: ShopRef
    # Display score, capped at 100 even though 130 is arithmetically possible.
    score: int
    severity: Severity
    status: str
    opened_at: datetime
    cycle: CycleSummary
    gap_hop: GapHop | None = None
    # Share of rule weight actually evaluated; skipped rules pull it down.
    coverage_pct: int
    rulebook_version: str
    rule_hits: list[RuleHitOut]
    complaint_bonus: ComplaintBonus
    statistical: Statistical
    # engine/memo.py f-string template output. Not AI-generated.
    memo: str


class CaseListItem(BaseModel):
    """Row in the ranked list on the Officer and Inspector screens."""

    model_config = ConfigDict(from_attributes=True)

    case_id: str
    shop: ShopRef
    score: int
    severity: Severity
    status: str
    opened_at: datetime
    gap_hop: GapHop | None = None
    coverage_pct: int

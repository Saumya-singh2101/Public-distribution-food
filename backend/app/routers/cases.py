"""Case endpoints — F1/F3/F4/F5 surface. Stage 3.

STUB: no routes yet. Registered in main.py once the engine lands.

Will serve:
  GET  /api/cases?severity=&district=    ranked case list
  GET  /api/cases/{case_id}              case + trace + linked complaints
  GET  /api/shops/{shop_id}              shop profile + cycle history
  POST /api/cases/{case_id}/notes        inspector note, writes NOTE_ADDED
  POST /api/cases/{case_id}/recompute    re-derive from stored inputs

Responses must match schemas.CaseDetail / schemas.CaseListItem, which mirror
docs/contract/case_detail.json.
"""

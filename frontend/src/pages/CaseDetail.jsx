import { useParams } from 'react-router-dom'

import PagePlaceholder from '../components/PagePlaceholder.jsx'

export default function CaseDetail() {
  const { caseId } = useParams()

  return (
    <PagePlaceholder
      title="Case Detail"
      note={`Case ${caseId} — reconciliation ladder, trace table, coverage badge, linked complaints, memo.`}
    />
  )
}

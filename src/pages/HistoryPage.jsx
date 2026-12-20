import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Badge, Button, Card, EmptyState, PageHeader, SearchBar } from '@/components/ui'
import { TrashIcon, GridIcon } from '@/public/icons'
import { useAnalysis } from '@/context/AnalysisContext'
import { decisionTone, formatDate } from '@/utils/format'

export default function HistoryPage() {
  const { history, openHistory, deleteEntry, clearHistory } = useAnalysis()
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  const shown = history.filter((entry) => entry.fileName.toLowerCase().includes(query.toLowerCase()))
  const open = (entry) => {
    openHistory(entry)
    navigate('/app/dashboard')
  }

  if (!history.length) return <EmptyState title="No saved analyses" text="Every analysis is saved in this browser so you can open it again later." />

  return (
    <>
      <PageHeader title="Analysis History" description={`${history.length} saved in this browser. The 20 newest are kept.`} actions={<Button variant="secondary" icon={TrashIcon} onClick={clearHistory}>Delete all</Button>} />
      <div className="stack">
        <SearchBar value={query} onChange={setQuery} placeholder="Search by file name" />
        <Card>
          {shown.length === 0 && <p className="muted">No analysis matches your search.</p>}
          {shown.map((entry) => (
            <div key={entry.id} className="history-item">
              <div>
                <p className="check-label">{entry.fileName}</p>
                <div className="history-meta">
                  <span>{formatDate(entry.createdAt)}</span>
                  <span>Overall {entry.result.scores.overall}</span>
                  <span>ATS {entry.result.scores.ats}</span>
                  <span>Job match {entry.result.scores.job === null ? 'none' : `${entry.result.scores.job}%`}</span>
                </div>
              </div>
              <div className="report-actions">
                <Badge tone={decisionTone(entry.result.decision.decision)}>{entry.result.decision.decision}</Badge>
                <Button variant="secondary" icon={GridIcon} onClick={() => open(entry)}>Open</Button>
                <Button variant="ghost" icon={TrashIcon} onClick={() => deleteEntry(entry.id)} aria-label={`Delete ${entry.fileName}`} />
              </div>
            </div>
          ))}
        </Card>
      </div>
    </>
  )
}

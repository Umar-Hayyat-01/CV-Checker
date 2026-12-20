import { Badge, BulletList, Card, CheckTable, ChipList, EmptyState, PageHeader, ScoreRing } from '@/components/ui'
import { useAnalysis } from '@/context/AnalysisContext'
import { statusTone } from '@/utils/format'

export default function AtsPage() {
  const { result } = useAnalysis()
  if (!result) return <EmptyState title="No CV analyzed yet" text="Upload a CV to run the ATS compatibility check." />

  const { ats } = result
  const rows = ats.checks.map((c) => ({ label: c.label, note: c.note, value: `${c.earned} / ${c.max}`, tone: c.passed ? 'positive' : c.earned > 0 ? 'warning' : 'negative' }))

  return (
    <>
      <PageHeader title="ATS Checker" description="100 points across contact details, sections, readability and impact. 75 or more passes, 50 to 74 needs improvement." />
      <div className="stack">
        <Card>
          <div className="row">
            <ScoreRing value={ats.score} label="ATS score" />
            <Badge tone={statusTone(ats.status)}>{ats.status}</Badge>
          </div>
        </Card>
        <Card title="Score breakdown"><CheckTable rows={rows} /></Card>
        <div className="grid">
          <Card title="Detected problems"><BulletList items={ats.problems} empty="No problems found" /></Card>
          <Card title="Missing sections"><ChipList muted items={ats.missingSections} empty="All main sections found" /></Card>
        </div>
        <Card title="Recommendations"><BulletList items={ats.recommendations} empty="No recommendations. The CV passed every check." /></Card>
      </div>
    </>
  )
}

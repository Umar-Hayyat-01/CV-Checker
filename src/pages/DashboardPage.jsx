import { Alert, Badge, BulletList, Card, ChipList, EmptyState, PageHeader, ScoreRing } from '@/components/ui'
import ScoreBarChart from '@/components/charts/ScoreBarChart'
import ReportActions from '@/components/ReportActions'
import { useAnalysis } from '@/context/AnalysisContext'
import { decisionTone } from '@/utils/format'

export default function DashboardPage() {
  const { result, fileName, error } = useAnalysis()
  if (!result) return <EmptyState title="No CV analyzed yet" text="Upload a CV and the dashboard fills with your scores, skills and suggestions." />

  const { scores, decision, job, skills, keywords } = result
  const scoreData = [
    { name: 'Overall', value: scores.overall },
    { name: 'ATS', value: scores.ats },
    { name: 'Job match', value: scores.job ?? 0 },
    { name: 'Skills', value: scores.skills },
  ]

  return (
    <>
      <PageHeader title="Dashboard" description={`Results for ${fileName}`} actions={<ReportActions />} />
      {error && <Alert>{error}</Alert>}
      <div className="stack">
        <Card>
          <div className="rings">
            <ScoreRing value={scores.overall} label="Overall CV score" />
            <ScoreRing value={scores.ats} label="ATS compatibility" />
            <ScoreRing value={scores.job} label="Job match" />
            <ScoreRing value={scores.skills} label="Skill coverage" />
          </div>
        </Card>

        <Card title="Final recommendation" actions={<Badge tone={decisionTone(decision.decision)}>{decision.decision}</Badge>}>
          <BulletList items={decision.reasons.slice(0, 3).map((r) => `${r.title}. ${r.evidence}`)} />
        </Card>

        <div className="grid">
          <Card title="Score comparison">
            <ScoreBarChart data={scoreData} />
            {!job && <p className="muted">Job match shows 0 until a job description is added.</p>}
          </Card>
          <Card title="Keyword analysis">
            <ScoreBarChart data={keywords.slice(0, 8).map((k) => ({ name: k.term, value: k.count }))} horizontal max={Math.max(...keywords.map((k) => k.count), 1)} />
          </Card>
        </div>

        <div className="grid">
          <Card title={job ? 'Matched skills' : 'Detected skills'}>
            <ChipList items={(job ? job.matchingSkills : skills.detected).map((s) => s.name)} empty="No skills found" />
          </Card>
          <Card title="Missing skills">
            <ChipList muted items={(job ? job.missingSkills : []).map((s) => s.name)} empty={job ? 'No required skills are missing' : 'Add a job description to see missing skills'} />
          </Card>
        </div>

        <div className="grid">
          <Card title="Strengths"><BulletList items={result.strengths} /></Card>
          <Card title="Weaknesses"><BulletList items={result.weaknesses} empty="No weaknesses found" /></Card>
        </div>
        <Card title="Improvement suggestions"><BulletList items={result.suggestions} empty="No suggestions. The CV passed every check." /></Card>
      </div>
    </>
  )
}

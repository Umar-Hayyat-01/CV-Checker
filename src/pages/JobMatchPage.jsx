import { useEffect, useState } from 'react'
import { Alert, BulletList, Button, Card, CheckTable, ChipList, EmptyState, PageHeader, ScoreRing, TextArea } from '@/components/ui'
import { BriefcaseIcon, CloseIcon } from '@/public/icons'
import { useAnalysis } from '@/context/AnalysisContext'

export default function JobMatchPage() {
  const { result, jobText, analyzeJob } = useAnalysis()
  const [draft, setDraft] = useState(jobText)
  useEffect(() => setDraft(jobText), [jobText])
  if (!result) return <EmptyState title="No CV analyzed yet" text="Upload a CV first, then paste a job description to compare them." />

  const { job } = result
  const rows = job ? job.breakdown.map((p) => ({ label: p.label, note: `${p.note} (weight ${p.weight})`, value: p.value === null ? 'Not used' : `${p.value}%`, tone: p.value === null ? 'neutral' : p.value >= 60 ? 'positive' : p.value >= 35 ? 'warning' : 'negative' })) : []

  const clear = () => {
    setDraft('')
    analyzeJob('')
  }

  return (
    <>
      <PageHeader title="Job Description Matcher" description="Paste a job description to compare it with your CV." />
      <div className="stack">
        <Card title="Job description">
          <div className="stack">
            <TextArea value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Paste the job title, responsibilities and requirements here" aria-label="Job description" />
            {draft.trim() && draft.trim().split(/\s+/).length < 8 && <Alert tone="info">Paste at least 8 words so the match can be calculated.</Alert>}
            <div className="report-actions">
              <Button icon={BriefcaseIcon} onClick={() => analyzeJob(draft)} disabled={!draft.trim()}>Analyze match</Button>
              <Button variant="ghost" icon={CloseIcon} onClick={clear} disabled={!draft && !jobText}>Clear</Button>
            </div>
          </div>
        </Card>

        {job && (
          <>
            <Card title="Job match score">
              <div className="row">
                <ScoreRing value={job.score} label="Job match" />
                <p className="muted">Text similarity between the CV and the job description: {job.similarity}%</p>
              </div>
            </Card>
            <Card title="How the score was calculated"><CheckTable rows={rows} /></Card>
            <div className="grid">
              <Card title="Matching skills"><ChipList items={job.matchingSkills.map((s) => s.name)} empty="No required skills found in the CV" /></Card>
              <Card title="Missing skills"><ChipList muted items={job.missingSkills.map((s) => s.name)} empty="No required skills are missing" /></Card>
            </div>
            <Card title="Partially matching requirements">
              <BulletList items={job.partialRequirements.map((l) => `${l.text} (${Math.round(l.coverage * 100)}% of its words appear in the CV)`)} empty="No partial matches" />
            </Card>
            <div className="grid">
              <Card title="Keywords found"><ChipList items={job.matchedKeywords.map((k) => k.term)} empty="None" /></Card>
              <Card title="Missing keywords"><ChipList muted items={job.missingKeywords.map((k) => k.term)} empty="No keywords are missing" /></Card>
            </div>
            <Card title="Suggestions to improve the match"><BulletList items={job.suggestions} empty="The CV already covers this job well." /></Card>
          </>
        )}
        {!job && jobText && <Alert tone="info">The saved job description is too short to analyze. Add more detail.</Alert>}
      </div>
    </>
  )
}

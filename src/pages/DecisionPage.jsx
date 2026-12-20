import { useState } from 'react'
import { Alert, Badge, Button, Card, CheckTable, EmptyState, PageHeader, ScoreRing } from '@/components/ui'
import { CheckCircleIcon } from '@/public/icons'
import ReportActions from '@/components/ReportActions'
import { useAnalysis } from '@/context/AnalysisContext'
import { useStoredState } from '@/hooks/useStoredState'
import { getAiDecision, getAiSuggestions } from '@/modules/aiAdvisor'
import { decisionTone } from '@/utils/format'

const LABELS = { ats: 'ATS score', job: 'Job match', skills: 'Skill coverage', experience: 'Experience', qualification: 'Qualification' }

function describeAnswer(answer) {
  if (answer.type === 'noul') return `${Math.round(answer.noul * 100)}% yes`
  if (answer.type === 'choice') return `${answer.choice}`
  if (answer.type === 'score') return `Score ${answer.score}`
  return ''
}

export default function DecisionPage() {
  const { result, cvText, jobText } = useAnalysis()
  const [apiKey] = useStoredState('cv-ai-key', '')
  const [useAi] = useStoredState('cv-ai-enabled', false)
  const [ai, setAi] = useState(null)
  const [aiError, setAiError] = useState('')
  const [asking, setAsking] = useState(false)

  if (!result) return <EmptyState title="No CV analyzed yet" text="Upload a CV to get a final recommendation." />

  const { decision } = result
  const weightRows = Object.keys(decision.parts).filter((k) => decision.parts[k] !== null).map((k) => ({
    label: LABELS[k], note: `Weight ${decision.weights[k]}`, value: `${decision.parts[k]}%`, tone: decision.parts[k] >= 60 ? 'positive' : decision.parts[k] >= 35 ? 'warning' : 'negative',
  }))

  const askAi = async () => {
    setAsking(true)
    setAiError('')
    try {
      const [advice, answers] = await Promise.all([getAiSuggestions(apiKey, cvText, jobText), getAiDecision(apiKey, cvText, jobText)])
      setAi({ advice, answers })
    } catch (err) {
      setAiError(err.message)
    } finally {
      setAsking(false)
    }
  }

  return (
    <>
      <PageHeader title="Final Decision" description="The recommendation is calculated from the other pages with fixed weights and rules." actions={<ReportActions />} />
      <div className="stack">
        <Card>
          <div className="row">
            <div>
              <p className="muted">Recommendation</p>
              <p className="big-text">{decision.decision}</p>
              <Badge tone={decisionTone(decision.decision)}>{decision.jobSpecific ? 'Based on the job description' : 'General CV quality'}</Badge>
              {!decision.jobSpecific && <p className="muted">No job description was added, so this reflects general CV quality.</p>}
            </div>
            <ScoreRing value={decision.overall} label="Overall CV score" />
          </div>
        </Card>

        <Card title="Reasons and evidence">
          <ul className="checks">
            {decision.reasons.map((r) => (
              <li key={r.title} className="check-row">
                <div>
                  <p className="check-label">{r.title}</p>
                  <p className="check-note">{r.evidence}</p>
                </div>
                <Badge tone={r.positive ? 'positive' : 'warning'}>{r.positive ? 'Positive' : 'Concern'}</Badge>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Score weights"><CheckTable rows={weightRows} /></Card>
        <p className="muted">Rules: Highly Recommended needs an overall score of 80 and ATS 70 with at most 20% of required skills missing. Recommended needs 65 with at most 40% missing. Below 40, or more than 60% of required skills missing, is Not Suitable. Everything else is Needs Improvement.</p>

        {useAi && apiKey && (
          <Card title="AI second opinion" actions={<Button variant="secondary" icon={CheckCircleIcon} onClick={askAi} disabled={asking}>{asking ? 'Asking' : 'Ask AI'}</Button>}>
            <p className="muted">Sent to OpenRouter models. It does not change the score above.</p>
            {aiError && <Alert>{aiError}</Alert>}
            {ai && (
              <div className="stack">
                <ul className="checks">
                  {Object.entries(ai.answers).map(([name, answer]) => (
                    <li key={name} className="check-row"><p className="check-label">{name}</p><Badge>{describeAnswer(answer)}</Badge></li>
                  ))}
                </ul>
                <pre className="extracted-text">{ai.advice}</pre>
              </div>
            )}
          </Card>
        )}
      </div>
    </>
  )
}

import { Badge, BulletList, Card, CheckTable, EmptyState, PageHeader } from '@/components/ui'
import ScoreBarChart from '@/components/charts/ScoreBarChart'
import ReportActions from '@/components/ReportActions'
import { useAnalysis } from '@/context/AnalysisContext'
import { formatDate } from '@/utils/format'

const SECTION_LABELS = { summary: 'Professional summary', education: 'Education', experience: 'Work experience', skills: 'Skills', projects: 'Projects', certifications: 'Certifications' }

export default function AnalysisPage() {
  const { result, fileName, cvText } = useAnalysis()
  if (!result) return <EmptyState title="No CV analyzed yet" text="Upload a CV to see a full report of its content." />

  const { ats, keywords, cvYears } = result
  const facts = [
    { label: 'File', note: fileName, value: formatDate(result.createdAt), tone: 'neutral' },
    { label: 'Length', note: `${ats.stats.lines} text lines`, value: `${ats.stats.words} words`, tone: 'neutral' },
    { label: 'Estimated experience', note: 'From date ranges and statements in the experience section', value: `${cvYears} years`, tone: 'neutral' },
    { label: 'Action verbs', note: 'Different verbs that start achievements', value: ats.stats.verbs, tone: 'neutral' },
    { label: 'Measurable results', note: 'Numbers, percentages and counts', value: ats.stats.numbers, tone: 'neutral' },
  ]
  const sectionRows = Object.entries(SECTION_LABELS).map(([key, label]) => ({
    label,
    note: ats.sections[key].found ? `Heading: ${ats.sections[key].heading}` : 'Not found',
    value: ats.sections[key].found ? 'Found' : 'Missing',
    tone: ats.sections[key].found ? 'positive' : 'negative',
  }))
  const contactRows = [
    { label: 'Email', note: ats.contacts.email || 'Not found', value: ats.contacts.email ? 'Found' : 'Missing' },
    { label: 'Phone', note: ats.contacts.phone || 'Not found', value: ats.contacts.phone ? 'Found' : 'Missing' },
    { label: 'Online profile', note: ats.contacts.profile || 'Not found', value: ats.contacts.profile ? 'Found' : 'Missing' },
  ].map((r) => ({ ...r, tone: r.value === 'Found' ? 'positive' : 'negative' }))

  return (
    <>
      <PageHeader title="CV Analysis" description="A report of what the analysis found in your CV." actions={<ReportActions />} />
      <div className="stack">
        <Card title="Overview"><CheckTable rows={facts} /></Card>
        <div className="grid">
          <Card title="Sections"><CheckTable rows={sectionRows} /></Card>
          <Card title="Contact details"><CheckTable rows={contactRows} /></Card>
        </div>
        <Card title="Most used keywords" actions={<Badge>Top {keywords.length}</Badge>}>
          <ScoreBarChart data={keywords.slice(0, 10).map((k) => ({ name: k.term, value: k.count }))} horizontal max={Math.max(...keywords.map((k) => k.count), 1)} />
        </Card>
        <div className="grid">
          <Card title="Strengths"><BulletList items={result.strengths} /></Card>
          <Card title="Weaknesses"><BulletList items={result.weaknesses} empty="No weaknesses found" /></Card>
        </div>
        <Card title="Extracted text"><pre className="extracted-text">{cvText}</pre></Card>
      </div>
    </>
  )
}

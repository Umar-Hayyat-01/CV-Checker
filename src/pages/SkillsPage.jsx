import { Card, ChipList, EmptyState, PageHeader, ScoreRing } from '@/components/ui'
import ScoreBarChart from '@/components/charts/ScoreBarChart'
import { useAnalysis } from '@/context/AnalysisContext'
import { SKILL_CATEGORIES } from '@/modules/skillsData'

function groupBy(items) {
  return items.reduce((groups, item) => ({ ...groups, [item.group]: [...(groups[item.group] || []), item] }), {})
}

export default function SkillsPage() {
  const { result } = useAnalysis()
  if (!result) return <EmptyState title="No CV analyzed yet" text="Upload a CV to see the skills found in it." />

  const { skills, job } = result
  const basis = skills.basis === 'job' ? 'Share of the job\'s required skills found in the CV.' : `No job description added. Coverage compares ${skills.detected.length} detected skills with a target of ${skills.target}.`

  return (
    <>
      <PageHeader title="Skill Analysis" description="A skill is listed only when its name appears in your CV. The line that proves it is shown under it." />
      <div className="stack">
        <div className="grid">
          <Card title="Skill coverage">
            <div className="row">
              <ScoreRing value={skills.coverage} label="Coverage" />
              <p className="muted">{basis}</p>
            </div>
          </Card>
          <Card title="Skills by category"><ScoreBarChart data={skills.counts} max={Math.max(...skills.counts.map((c) => c.value), 1)} /></Card>
        </div>

        {job && (
          <div className="grid">
            <Card title="Matching skills"><ChipList items={skills.matching.map((s) => s.name)} empty="None" /></Card>
            <Card title="Missing skills"><ChipList muted items={skills.missing.map((s) => s.name)} empty="No required skills are missing" /></Card>
          </div>
        )}

        {Object.entries(SKILL_CATEGORIES).map(([key, label]) => (
          <Card key={key} title={`${label} (${skills.byCategory[key].length})`}>
            {skills.byCategory[key].length === 0 && <p className="muted">No {label.toLowerCase()} found in the CV.</p>}
            {Object.entries(groupBy(skills.byCategory[key])).map(([group, items]) => (
              <div key={group}>
                {key === 'technical' && <p className="subhead">{group}</p>}
                <ChipList items={items.map((s) => s.name)} />
                {items.map((s) => s.evidence && <p key={s.name} className="evidence">{s.name}: {s.evidence}</p>)}
              </div>
            ))}
          </Card>
        ))}
      </div>
    </>
  )
}

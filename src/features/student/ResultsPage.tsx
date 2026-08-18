import { Link } from 'react-router-dom'
import { PageHeader, PnlPreview } from '../../components/PageElements'
import { useScenario } from '../../state/useScenario'
import { formatMoney } from '../../utils/format'

const comparisons = [
  ['Occupancy', 'A lease assumption and pass-through costs shape this category.'],
  ['Utilities', 'Usage, equipment, hours, and local rates can move together.'],
  ['Direct labor', 'Headcount, schedule, wage, and overtime compound quickly.'],
] as const

export function ResultsPage() {
  const { scenario, metrics } = useScenario()
  if (!scenario.locked) return <><PageHeader kicker="Lesson 07 · Reality check" title="Lock your estimate first">Results are part of the teaching sequence, not a shortcut around it.</PageHeader><div className="covered-state"><span>RESULTS SEALED</span><h2>Your estimate is still editable.</h2><p>Review and lock the plan before opening the comparison lesson.</p><Link className="button primary" to="/student/review">Go to review →</Link></div></>
  return <><PageHeader kicker="Lesson 07 · Compare + explain" title="What changed—and why?">A difference is not a mistake. It is evidence about which assumptions deserve a closer look.</PageHeader>
    {!scenario.reveal.values ? <div className="covered-state"><span>AWAITING INSTRUCTOR REVEAL</span><h2>Your student estimate is safely locked.</h2><p>In this local demo, the instructor controls reveal state on this device. Production hidden values must be enforced by Supabase RLS and must never be downloaded early.</p><Link className="button secondary" to="/instructor/session/demo-session">Open instructor controls</Link></div> : <>
      <PnlPreview metrics={metrics} />
      <section className="comparison-panel"><div className="section-heading"><span>↔</span><div><h2>Student vs scenario</h2><p>All comparison values below are labeled instructor-created scenario assumptions.</p></div></div>{comparisons.map(([label, explanation]) => {
        const student = label === 'Occupancy' ? metrics.expenseByCategory.Occupancy : label === 'Utilities' ? metrics.expenseByCategory.Utilities : metrics.annualDirectWagesCents
        const scenarioValue = Math.round(student * (label === 'Utilities' ? 1.08 : label === 'Occupancy' ? 1.12 : 1.05))
        return <article key={label}><div><span>{label}</span><small>Instructor-created scenario assumption</small></div><dl><div><dt>Student estimate</dt><dd>{formatMoney(student)}</dd></div><div><dt>Scenario value</dt><dd>{formatMoney(scenarioValue)}</dd></div><div><dt>Variance</dt><dd>{formatMoney(scenarioValue - student)}</dd></div></dl>{scenario.reveal.explanations ? <p>{explanation}</p> : <p className="covered-explanation">Explanation not yet revealed.</p>}</article>
      })}</section>
    </>}
    <div className="lesson-actions"><Link className="button secondary" to="/student/review">← Review</Link>{scenario.reveal.simulator ? <Link className="button primary" to="/simulator">Open simulator →</Link> : <button className="button primary" disabled>Simulator locked</button>}</div>
  </>
}

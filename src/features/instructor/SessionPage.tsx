import { useParams } from 'react-router-dom'
import { Toggle } from '../../components/FormControls'
import { PageHeader } from '../../components/PageElements'
import { useScenario } from '../../state/useScenario'
import { formatMoney } from '../../utils/format'

const categoryRows = ['Occupancy', 'Utilities', 'Direct labor'] as const

export function SessionPage() {
  const { id = 'demo-session' } = useParams()
  const { scenario, metrics, setReveal, resetSubmission } = useScenario()
  return <><PageHeader kicker={`Teaching session · ${id} · Local demo`} title="Control the reveal">Visible toggles function on this device. They do not grant a production role or claim secure remote persistence.</PageHeader>
    <section className="session-status"><div><span>Student status</span><strong>{scenario.locked ? 'Submitted · locked' : 'Building estimate'}</strong><small>{scenario.submittedAt ? new Date(scenario.submittedAt).toLocaleString() : 'No submission yet'}</small></div><button className="button secondary" disabled={!scenario.locked} onClick={resetSubmission}>Reset student submission</button></section>
    <section className="reveal-controls"><div className="section-heading"><span>R</span><div><h2>Reveal sequence</h2><p>Controls become meaningful after the student locks a plan.</p></div></div><Toggle label="Reveal scenario values" description="Show instructor-created assumptions beside student estimates." checked={scenario.reveal.values} disabled={!scenario.locked} onChange={(value) => { setReveal('values', value); if (!value) setReveal('explanations', false) }} /><Toggle label="Reveal explanations" description="Release teaching notes after values are visible." checked={scenario.reveal.explanations} disabled={!scenario.locked || !scenario.reveal.values} onChange={(value) => setReveal('explanations', value)} /><Toggle label="Unlock simulator" description="Allow the student to change the locked baseline." checked={scenario.reveal.simulator} disabled={!scenario.locked} onChange={(value) => setReveal('simulator', value)} /></section>
    <section className="session-comparison"><div className="comparison-head"><span>Category</span><span>Student estimate</span><span>Instructor / scenario value</span><span>Variance</span><span>Reveal</span></div>{categoryRows.map((label) => {
      const student = label === 'Occupancy' ? metrics.expenseByCategory.Occupancy : label === 'Utilities' ? metrics.expenseByCategory.Utilities : metrics.annualDirectWagesCents
      const modeled = Math.round(student * (label === 'Occupancy' ? 1.12 : label === 'Utilities' ? 1.08 : 1.05))
      return <article key={label}><div><b>{label}</b><small>Instructor-created scenario assumption</small></div><span>{formatMoney(student)}</span><span>{scenario.reveal.values ? formatMoney(modeled) : 'Hidden from student'}</span><span>{scenario.reveal.values ? formatMoney(modeled - student) : '—'}</span><b className={scenario.reveal.explanations ? 'status explained' : scenario.reveal.values ? 'status revealed' : 'status'}>{scenario.reveal.explanations ? 'Explained' : scenario.reveal.values ? 'Revealed' : 'Hidden'}</b></article>
    })}</section>
  </>
}

import { Link } from 'react-router-dom'
import { PageHeader } from '../../components/PageElements'
import { useScenario } from '../../state/useScenario'

export function InstructorDashboardPage() {
  const { demoScenarios, scenario } = useScenario()
  const active = demoScenarios.filter((item) => !item.archived)
  return <><PageHeader kicker="Instructor workspace · Local demo" title="Teach the gap">Guide the room from student estimate through reveal, explanation, and simulation.</PageHeader>
    <section className="instructor-overview"><div><span>Active scenarios</span><strong>{active.length}</strong><Link to="/instructor/scenarios">Manage scenarios →</Link></div><div><span>Students in demo</span><strong>{active.reduce((sum, item) => sum + item.studentCount, 0)}</strong><Link to="/instructor/session/demo-session">View session →</Link></div><div><span>Current plan</span><strong>{scenario.locked ? 'Locked' : 'Building'}</strong><Link to="/student/review">Open plan →</Link></div></section>
    <section className="teaching-board"><div><p className="eyebrow">Current teaching session</p><h2>The Corner Table</h2><p>Same-device demonstration. No production persistence, realtime classroom transport, or browser-trusted role claim.</p></div><ol><li className={scenario.locked ? 'done' : 'current'}><span>1</span><div><b>Student estimate</b><small>{scenario.locked ? 'Plan submitted and locked' : 'Waiting for student submission'}</small></div></li><li className={scenario.reveal.values ? 'done' : scenario.locked ? 'current' : ''}><span>2</span><div><b>Reveal values</b><small>{scenario.reveal.values ? 'Scenario comparison visible' : 'Not yet revealed'}</small></div></li><li className={scenario.reveal.explanations ? 'done' : scenario.reveal.values ? 'current' : ''}><span>3</span><div><b>Explain variance</b><small>{scenario.reveal.explanations ? 'Explanations visible' : 'Hold for discussion'}</small></div></li><li className={scenario.reveal.simulator ? 'done' : scenario.reveal.explanations ? 'current' : ''}><span>4</span><div><b>Open simulation</b><small>{scenario.reveal.simulator ? 'Student controls unlocked' : 'Locked'}</small></div></li></ol><Link className="button primary" to="/instructor/session/demo-session">Control session →</Link></section>
  </>
}

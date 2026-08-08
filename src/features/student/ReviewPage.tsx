import { useNavigate } from 'react-router-dom'
import { LessonActions, PageHeader, PnlPreview } from '../../components/PageElements'
import { useScenario } from '../../state/useScenario'

export function ReviewPage() {
  const { scenario, metrics, submit } = useScenario()
  const navigate = useNavigate()
  const lockPlan = () => { submit(); navigate('/student/results') }
  return <><PageHeader kicker="Lesson 06 · Submit your plan" title="Commit to your estimate">Locking creates the before picture. The instructor can then reveal scenario assumptions for comparison.</PageHeader>
    <PnlPreview metrics={metrics} />
    <section className="lock-panel"><span className="demo-stamp">Student estimate</span><h2>{scenario.locked ? 'Your plan is locked.' : 'Ready to submit?'}</h2><p>{scenario.locked ? `Submitted ${scenario.submittedAt ? new Date(scenario.submittedAt).toLocaleString() : ''}. Your estimates are read-only until an instructor resets them.` : 'Review the figures above. Submitting locks the current local-demo scenario so your first assumptions remain visible.'}</p>{scenario.locked ? null : <button className="button primary" onClick={lockPlan}>Submit &amp; lock plan →</button>}</section>
    <LessonActions previous="/student/expenses" next={scenario.locked ? '/student/results' : undefined} nextLabel="View results" />
  </>
}

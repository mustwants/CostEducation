import { Link } from 'react-router-dom'
import { PageHeader } from '../../components/PageElements'
import { useScenario } from '../../state/useScenario'
import { formatMoney } from '../../utils/format'

export function StudentDashboardPage() {
  const { scenario, metrics } = useScenario()
  const progress = scenario.locked ? 100 : Math.round(([scenario.restaurant.name, scenario.menu.length, scenario.staff.length, scenario.expenses.length].filter(Boolean).length / 5) * 100)
  return <><PageHeader kicker="Student dashboard" title={`Welcome to ${scenario.restaurant.name}`}>Move through each lesson, then lock your assumptions before the comparison.</PageHeader>
    <section className="dashboard-progress"><div><p className="eyebrow">Plan progress</p><strong>{progress}%</strong><div className="progress-track" aria-label={`${progress}% complete`}><span style={{ width: `${progress}%` }} /></div><p>{scenario.locked ? 'Your plan is locked and ready for instructor reveal.' : 'Complete your estimates, then review and submit.'}</p></div><div><p className="eyebrow">Current annual revenue</p><strong>{formatMoney(metrics.annualRevenueCents)}</strong><p>Built from your menu servings and operating days.</p></div></section>
    <section className="dashboard-next"><span>UP NEXT</span><div><h2>{scenario.locked ? 'Review your results' : 'Set the table'}</h2><p>{scenario.locked ? 'See what has been revealed and explain the gaps.' : 'Give your restaurant a shape before giving it a budget.'}</p></div><Link className="button primary" to={scenario.locked ? '/student/results' : '/student/restaurant'}>{scenario.locked ? 'Open results' : 'Begin lesson'} →</Link></section>
  </>
}

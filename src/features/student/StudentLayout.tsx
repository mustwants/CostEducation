import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { FinancialPulse } from '../../components/FinancialPulse'
import { DemoStamp } from '../../components/PageElements'
import { useScenario } from '../../state/useScenario'

const lessons = [
  ['/student/restaurant', 'Restaurant'], ['/student/menu', 'Menu'], ['/student/customers', 'Customers'], ['/student/staffing', 'Staffing'], ['/student/expenses', 'Expenses'], ['/student/review', 'Review'], ['/student/results', 'Results'],
] as const

export function StudentLayout() {
  const { scenario } = useScenario()
  const location = useLocation()
  const activeLesson = lessons.findIndex(([to]) => to === location.pathname)
  return <div className="app-shell">
    <aside className="lesson-rail"><NavLink className="brand inverse" to="/"><span>CE</span><b>CostEducation</b></NavLink><p className="rail-label">Build your restaurant</p><nav aria-label="Student lessons">{lessons.map(([to, label], index) => <NavLink key={to} to={to} className={({ isActive }) => isActive ? 'active' : ''}><i>{String(index + 1).padStart(2, '0')}</i><span>{label}</span>{scenario.locked && index < 6 ? <b aria-label="completed">✓</b> : null}</NavLink>)}</nav><div className="rail-idea"><b>Today’s big idea</b><p>Revenue is every dollar in. Profit is what survives.</p></div></aside>
    <header className="mobile-bar"><NavLink className="brand inverse" to="/"><span>CE</span><b>CostEducation</b></NavLink><span>{activeLesson >= 0 ? `Lesson ${activeLesson + 1} / ${lessons.length}` : 'Overview'}</span><NavLink to="/student">Progress</NavLink></header>
    <nav className="mobile-lessons" aria-label="Mobile student lessons">{lessons.map(([to, label], index) => <NavLink key={to} to={to} className={({ isActive }) => isActive ? 'active' : ''} aria-label={`Lesson ${index + 1}: ${label}`}>{String(index + 1).padStart(2, '0')}</NavLink>)}</nav>
    <main className="student-canvas"><div className="canvas-top"><DemoStamp /><NavLink to="/student">Student dashboard</NavLink></div><Outlet /></main>
    <FinancialPulse />
    <footer className="app-footer">Educational estimates only. Local demo persistence is not a production classroom data store.</footer>
  </div>
}

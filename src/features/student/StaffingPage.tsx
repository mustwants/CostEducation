import { Field, MoneyField, SelectField, Toggle } from '../../components/FormControls'
import { LessonActions, PageHeader } from '../../components/PageElements'
import { calculateHourlyStaffPayroll } from '../../domain/calculations'
import { useScenario } from '../../state/useScenario'
import { staffRoleNames, type StaffRole } from '../../types/scenario'
import { formatMoney } from '../../utils/format'

function newRole(): StaffRole { return { id: `${Date.now()}-${Math.random()}`, role: 'Other', employeeCount: 1, hourlyRateCents: 1500, regularHoursPerWeek: 20, overtimeHoursPerWeek: 0, tipped: false } }

export function StaffingPage() {
  const { scenario, metrics, setStaff } = useScenario()
  const update = <K extends keyof StaffRole>(id: string, key: K, value: StaffRole[K]) => setStaff(scenario.staff.map((role) => role.id === id ? { ...role, [key]: value } : role))
  const updateNumber = (id: string, key: 'employeeCount' | 'regularHoursPerWeek' | 'overtimeHoursPerWeek', value: string) => { const next = Number(value); if (Number.isFinite(next) && next >= 0) update(id, key, key === 'employeeCount' ? Math.round(next) : next) }
  return <><PageHeader kicker="Lesson 04 · Staff + payroll" title="Build the team">Wages are modeled directly. Employer payroll rates remain unset until verified rule data exists.</PageHeader>
    <div className="source-notice"><b>No fabricated payroll burden.</b><p>This phase calculates base and overtime wages only. It does not invent tax, workers’ compensation, or insurance rates.</p></div>
    <section className="paper-panel"><div className="section-heading"><span>04</span><div><h2>Staffing plan</h2><p>Overtime is calculated at 1.5× the hourly wage.</p></div><button className="button secondary" disabled={scenario.locked} onClick={() => setStaff([...scenario.staff, newRole()])}>+ Add role</button></div>
      <div className="staff-editor">{scenario.staff.map((role) => {
        const payroll = calculateHourlyStaffPayroll({ id: role.id, employeeCount: role.employeeCount, hourlyRateCents: role.hourlyRateCents, regularHoursPerWeek: role.regularHoursPerWeek, overtimeHoursPerWeek: role.overtimeHoursPerWeek }, [])
        return <article className="staff-card" key={role.id}>
          <div className="staff-fields"><SelectField label="Role" value={role.role} disabled={scenario.locked} onChange={(value) => update(role.id, 'role', value as StaffRole['role'])}>{staffRoleNames.map((name) => <option key={name}>{name}</option>)}</SelectField><Field label="Employees" value={role.employeeCount} type="number" min="0" step="1" disabled={scenario.locked} onChange={(value) => updateNumber(role.id, 'employeeCount', value)} /><MoneyField label="Hourly wage" cents={role.hourlyRateCents} disabled={scenario.locked} onChange={(value) => update(role.id, 'hourlyRateCents', value)} /><Field label="Regular hours / employee / week" value={role.regularHoursPerWeek} type="number" min="0" max="168" disabled={scenario.locked} onChange={(value) => updateNumber(role.id, 'regularHoursPerWeek', value)} /><Field label="Overtime hours" value={role.overtimeHoursPerWeek} type="number" min="0" max="168" disabled={scenario.locked} onChange={(value) => updateNumber(role.id, 'overtimeHoursPerWeek', value)} /><Toggle label="Tipped role" checked={role.tipped} disabled={scenario.locked} onChange={(value) => update(role.id, 'tipped', value)} /></div>
          <dl className="staff-math"><div><dt>Weekly base wages</dt><dd>{formatMoney(payroll.regularWagesCents / 52)}</dd></div><div><dt>Overtime wages</dt><dd>{formatMoney(payroll.overtimeWagesCents)}</dd></div><div><dt>Monthly direct wages</dt><dd>{formatMoney(payroll.totalWagesCents / 12)}</dd></div><div><dt>Annual direct wages</dt><dd>{formatMoney(payroll.totalWagesCents)}</dd></div></dl>
          <button className="delete-button" disabled={scenario.locked} onClick={() => setStaff(scenario.staff.filter((candidate) => candidate.id !== role.id))}>Delete role</button>
        </article>
      })}</div>
      {scenario.staff.length === 0 ? <div className="empty-state"><h3>No staff roles yet.</h3><p>Add a role to estimate direct wages.</p><button className="button primary" onClick={() => setStaff([newRole()])}>Add first role</button></div> : null}
      <div className="annual-total"><span>Annual direct wages</span><b>{formatMoney(metrics.annualDirectWagesCents)}</b></div>
    </section><LessonActions previous="/student/customers" next="/student/expenses" />
  </>
}

import { Field } from '../../components/FormControls'
import { LessonActions, PageHeader } from '../../components/PageElements'
import { useScenario } from '../../state/useScenario'

export function CustomersPage() {
  const { scenario, metrics, updateCustomers } = useScenario()
  const { customers, restaurant } = scenario
  const updateNumber = <K extends keyof typeof customers>(key: K, value: string, max?: number) => { const next = Number(value); if (Number.isFinite(next) && next >= 0 && (max === undefined || next <= max)) updateCustomers(key, next) }
  const utilization = metrics.theoreticalCustomersPerDay > 0 ? Math.min(100, customers.customersPerDay / metrics.theoreticalCustomersPerDay * 100) : 0
  return <><PageHeader kicker="Lesson 03 · Capacity + revenue" title="How full can you really get?">Capacity is a ceiling. Your expected customer volume is the assumption you are willing to defend.</PageHeader>
    <section className="capacity-contrast"><div><span>Theoretical capacity</span><strong>{Math.round(metrics.theoreticalCustomersPerDay)}</strong><p>possible guests per day from seats, operating hours, and table duration</p></div><i aria-hidden="true">≠</i><div><span>Expected customer volume</span><strong>{Math.round(customers.customersPerDay)}</strong><p>guests per day in your student estimate</p></div></section>
    <section className="paper-panel"><div className="form-grid">
      <Field label="Number of seats" value={restaurant.seats} disabled hint="Set on the restaurant page." onChange={() => undefined} />
      <Field label="Average party size" value={customers.averagePartySize} type="number" min="0.1" step="0.1" disabled={scenario.locked} onChange={(value) => updateNumber('averagePartySize', value)} />
      <Field label="Average table duration" value={customers.tableDurationMinutes} type="number" min="1" step="1" suffix="min" disabled={scenario.locked} onChange={(value) => updateNumber('tableDurationMinutes', value)} />
      <Field label="Expected occupancy" value={customers.occupancyPercent} type="number" min="0" max="100" step="1" suffix="%" disabled={scenario.locked} onChange={(value) => updateNumber('occupancyPercent', value, 100)} />
      <Field label="Expected table turns" value={customers.tableTurns} type="number" min="0" step="0.1" disabled={scenario.locked} onChange={(value) => updateNumber('tableTurns', value)} />
      <Field label="Customers per day" value={customers.customersPerDay} type="number" min="0" step="1" disabled={scenario.locked} onChange={(value) => updateNumber('customersPerDay', value)} />
      <Field label="Days open per week" value={restaurant.daysOpen} disabled hint="Set on the restaurant page." onChange={() => undefined} />
    </div>
      <div className="utilization"><div><span>Expected volume uses {utilization.toFixed(0)}% of theoretical capacity</span><b>{Math.round(customers.customersPerDay)} / {Math.round(metrics.theoreticalCustomersPerDay)}</b></div><div className="progress-track"><span style={{ width: `${utilization}%` }} /></div><p>Your occupancy and table-turn assumptions imply about <b>{Math.round(metrics.utilizationCustomersPerDay)} guests per day</b>. Your separate customer target remains editable so the class can discuss the gap. At an average party size of {customers.averagePartySize.toFixed(1)}, the target represents about {metrics.expectedPartiesPerDay.toFixed(1)} parties.</p></div>
      <dl className="number-ribbon"><div><dt>Daily</dt><dd>{Math.round(metrics.expectedCustomers.daily)}</dd></div><div><dt>Weekly</dt><dd>{Math.round(metrics.expectedCustomers.weekly)}</dd></div><div><dt>Monthly</dt><dd>{Math.round(metrics.expectedCustomers.monthly)}</dd></div><div><dt>Annual</dt><dd>{Math.round(metrics.expectedCustomers.annual).toLocaleString()}</dd></div></dl>
    </section><LessonActions previous="/student/menu" next="/student/staffing" />
  </>
}

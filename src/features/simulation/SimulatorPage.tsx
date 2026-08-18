import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { DemoStamp, PnlPreview } from '../../components/PageElements'
import { allocateMealPurchase, calculateProfitAndLoss } from '../../domain/calculations'
import { scenarioBreakEven } from '../../domain/scenario'
import { useScenario } from '../../state/useScenario'
import type { ScenarioMetrics } from '../../types/scenario'
import { formatMoney, formatPercent } from '../../utils/format'

type Modifiers = { price: number; volume: number; food: number; wages: number; occupancy: number; utilities: number }
const initialModifiers: Modifiers = { price: 0, volume: 0, food: 0, wages: 0, occupancy: 0, utilities: 0 }

function Range({ label, value, onChange, min = -30, max = 30 }: { label: string; value: number; onChange: (value: number) => void; min?: number; max?: number }) {
  return <label className="range-control"><span>{label}<b>{value > 0 ? '+' : ''}{value}%</b></span><input type="range" min={min} max={max} step="1" value={value} onChange={(event) => onChange(Number(event.target.value))} /></label>
}

export function SimulatorPage() {
  const { scenario, metrics } = useScenario()
  const [modifiers, setModifiers] = useState(initialModifiers)
  const changed = useMemo<ScenarioMetrics>(() => {
    const annualRevenueCents = Math.round(metrics.annualRevenueCents * (1 + modifiers.price / 100) * (1 + modifiers.volume / 100))
    const annualFoodCostCents = Math.max(0, Math.round(metrics.annualFoodCostCents * (1 + modifiers.volume / 100) * (1 + modifiers.food / 100)))
    const annualDirectWagesCents = Math.max(0, Math.round(metrics.annualDirectWagesCents * (1 + modifiers.wages / 100)))
    const expenseByCategory = { ...metrics.expenseByCategory, Occupancy: Math.max(0, Math.round(metrics.expenseByCategory.Occupancy * (1 + modifiers.occupancy / 100))), Utilities: Math.max(0, Math.round(metrics.expenseByCategory.Utilities * (1 + modifiers.utilities / 100))) }
    const annualExpenseCents = Object.values(expenseByCategory).reduce((sum, value) => sum + value, 0)
    const pnl = calculateProfitAndLoss({ revenueCents: annualRevenueCents, costOfGoodsSoldCents: annualFoodCostCents, directLaborCents: annualDirectWagesCents, payrollBurdenCents: 0, operatingExpensesCents: annualExpenseCents, seats: scenario.restaurant.seats, customers: metrics.expectedCustomers.annual * (1 + modifiers.volume / 100) })
    return { ...metrics, annualRevenueCents, annualFoodCostCents, annualDirectWagesCents, annualExpenseCents, expenseByCategory, averageTicketCents: Math.round(metrics.averageTicketCents * (1 + modifiers.price / 100)), pnl }
  }, [metrics, modifiers, scenario.restaurant.seats])
  const breakEven = scenarioBreakEven(changed)
  const allocation = changed.annualRevenueCents > 0 ? allocateMealPurchase(2000, changed.annualRevenueCents, { food: changed.annualFoodCostCents, directLabor: changed.annualDirectWagesCents, payrollBurden: 0, occupancy: changed.expenseByCategory.Occupancy, utilities: changed.expenseByCategory.Utilities, insurance: changed.expenseByCategory.Insurance, transactionCosts: 0, cleaningMaintenance: changed.expenseByCategory.Cleaning + changed.expenseByCategory.Maintenance, otherOverhead: changed.expenseByCategory['Food & Consumables'] + changed.expenseByCategory['Technology & Professional'] }) : null
  const allocationRows = allocation ? [{ label: 'Food', value: allocation.food, color: 'tomato' }, { label: 'Direct labor', value: allocation.directLabor, color: 'ink' }, { label: 'Occupancy', value: allocation.occupancy, color: 'mustard' }, { label: 'Utilities + insurance', value: allocation.utilities + allocation.insurance, color: 'teal' }, { label: 'Cleaning + other', value: allocation.cleaningMaintenance + allocation.otherOverhead, color: 'muted-color' }, { label: allocation.operatingProfit >= 0 ? 'Operating profit' : 'Operating loss', value: allocation.operatingProfit, color: allocation.operatingProfit >= 0 ? 'profit-color' : 'loss-color' }] : []
  const positiveTotal = allocationRows.reduce((sum, row) => sum + Math.max(0, row.value), 0)
  return <div className="simulator-shell"><header className="simulator-header"><Link className="brand inverse" to="/"><span>CE</span><b>CostEducation</b></Link><DemoStamp /><Link to="/student/results">← Back to results</Link></header><main>
    <header className="page-header"><p className="eyebrow">Economic simulator</p><h1>Change one thing.<br />Watch everything move.</h1><p>The locked student scenario remains the baseline. Modified values are exploratory classroom assumptions.</p></header>
    {!scenario.reveal.simulator && scenario.locked ? <div className="covered-state"><span>SIMULATOR LOCKED</span><h2>The instructor has not opened this phase.</h2><p>Return to results while the class discusses the initial comparison.</p><Link className="button secondary" to="/student/results">Return to results</Link></div> : <>
      <section className="simulator-grid"><div className="sim-controls"><div className="section-heading"><span>Δ</span><div><h2>Change the assumptions</h2><p>Adjust percentages from the locked baseline.</p></div></div>{(Object.keys(modifiers) as (keyof Modifiers)[]).map((key) => <Range key={key} label={{ price: 'Menu prices', volume: 'Customer volume', food: 'Ingredient costs', wages: 'Hourly wages', occupancy: 'Occupancy costs', utilities: 'Utilities' }[key]} value={modifiers[key]} onChange={(value) => setModifiers((current) => ({ ...current, [key]: value }))} />)}<button className="button secondary" onClick={() => setModifiers(initialModifiers)}>Reset changes</button></div>
        <div className="compare-ledger"><p className="eyebrow">Baseline vs modified</p>{[['Annual revenue', metrics.annualRevenueCents, changed.annualRevenueCents], ['Food cost', metrics.annualFoodCostCents, changed.annualFoodCostCents], ['Direct wages', metrics.annualDirectWagesCents, changed.annualDirectWagesCents], ['Operating expenses', metrics.annualExpenseCents, changed.annualExpenseCents], ['Operating profit', metrics.pnl.operatingProfitCents, changed.pnl.operatingProfitCents]].map(([label, before, after]) => <div key={label as string}><span>{label}</span><b>{formatMoney(before as number)}</b><strong className={(after as number) < (before as number) ? 'negative' : 'positive'}>{formatMoney(after as number)}</strong></div>)}<p className="margin-result">Modified operating margin <b>{formatPercent(changed.pnl.operatingMarginBps)}</b></p></div>
      </section>
      <section className="receipt"><div className="receipt-title"><p>CostEducation Restaurant</p><h2>Where Does Your $20 Meal Go?</h2><span>Scenario-derived allocation · live</span></div>{allocation ? <><div className="allocation-bar" aria-hidden="true">{allocationRows.filter((row) => row.value > 0).map((row) => <span key={row.label} className={row.color} style={{ width: `${positiveTotal ? row.value / positiveTotal * 100 : 0}%` }} />)}</div><dl>{allocationRows.map((row) => <div key={row.label}><dt><i className={row.color} />{row.label}</dt><dd className={row.value < 0 ? 'negative' : ''}>{formatMoney(row.value, 2)}</dd></div>)}</dl></> : <p>No allocation is available until annual revenue is above zero.</p>}<footer>Every value is textual; color is only a secondary cue. Totals can show an operating loss when modeled costs exceed the $20 purchase.</footer></section>
      <section className="break-even-panel"><p className="eyebrow">Break-even challenge</p>{breakEven.hasFiniteBreakEven ? <><h2>{formatMoney(breakEven.breakEvenRevenueCents)} in annual revenue</h2><p>At the current contribution margin, that is approximately <b>{breakEven.breakEvenCustomersPerDay?.toFixed(1) ?? '—'} customers per operating day</b>.</p></> : <><h2>No finite break-even point</h2><p>Variable costs consume all revenue. Change pricing or variable costs before more sales can cover fixed costs.</p></>}</section>
      <PnlPreview metrics={changed} compact />
    </>}
  </main></div>
}

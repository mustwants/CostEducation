import { useScenario } from '../state/useScenario'
import { formatMoney, formatPercent } from '../utils/format'

export function FinancialPulse() {
  const { metrics } = useScenario()
  return <aside className="financial-pulse" aria-label="Live financial pulse">
    <p className="eyebrow">Live financial pulse</p>
    <dl>
      <div><dt>Annual revenue</dt><dd>{formatMoney(metrics.annualRevenueCents)}</dd></div>
      <div><dt>Food cost</dt><dd>{formatMoney(metrics.annualFoodCostCents)}</dd></div>
      <div><dt>Direct wages</dt><dd>{formatMoney(metrics.annualDirectWagesCents)}</dd></div>
      <div><dt>Operating profit</dt><dd className={metrics.pnl.operatingProfitCents < 0 ? 'negative' : 'positive'}>{formatMoney(metrics.pnl.operatingProfitCents)}</dd></div>
      <div><dt>Operating margin</dt><dd>{formatPercent(metrics.pnl.operatingMarginBps)}</dd></div>
    </dl>
    <p className="pulse-note">Figures update as you work. Direct wages exclude unverified employer payroll burden.</p>
  </aside>
}

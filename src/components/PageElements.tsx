import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { ScenarioMetrics } from '../types/scenario'
import { formatMoney, formatPercent } from '../utils/format'

export function DemoStamp() {
  return <span className="demo-stamp">Local demo · same device</span>
}

export function PageHeader({ kicker, title, children }: { kicker: string; title: string; children: ReactNode }) {
  return <header className="page-header"><p className="eyebrow">{kicker}</p><h1>{title}</h1><p>{children}</p></header>
}

export function LessonActions({ previous, next, nextLabel = 'Save & continue', disabled }: { previous?: string; next?: string; nextLabel?: string; disabled?: boolean }) {
  return <nav className="lesson-actions" aria-label="Lesson actions">
    {previous ? <Link className="button secondary" to={previous}>← Previous</Link> : <span />}
    {next ? disabled ? <button className="button primary" disabled>{nextLabel} →</button> : <Link className="button primary" to={next}>{nextLabel} →</Link> : null}
  </nav>
}

export function PnlPreview({ metrics, compact = false }: { metrics: ScenarioMetrics; compact?: boolean }) {
  const rows = [
    ['Revenue', metrics.pnl.revenueCents],
    ['Cost of goods sold', -metrics.pnl.costOfGoodsSoldCents],
    ['Gross profit', metrics.pnl.grossProfitCents],
    ['Direct labor', -metrics.pnl.directLaborCents],
    ['Occupancy', -metrics.expenseByCategory.Occupancy],
    ['Utilities', -metrics.expenseByCategory.Utilities],
    ['Insurance', -metrics.expenseByCategory.Insurance],
    ['Cleaning', -metrics.expenseByCategory.Cleaning],
    ['Maintenance', -metrics.expenseByCategory.Maintenance],
    ['Technology / professional', -metrics.expenseByCategory['Technology & Professional']],
    ['Other operating expenses', -metrics.expenseByCategory['Food & Consumables']],
  ] as const
  return <section className={`pnl-preview ${compact ? 'compact' : ''}`} aria-labelledby="pnl-heading">
    <div><p className="eyebrow">Educational P&amp;L</p><h2 id="pnl-heading">Modeled operating profit</h2><strong className={metrics.pnl.operatingProfitCents < 0 ? 'negative' : 'positive'}>{formatMoney(metrics.pnl.operatingProfitCents)}</strong><p>Not net income. The model excludes taxes and other accounting components.</p></div>
    <div className="pnl-lines">{rows.map(([label, amount]) => <p key={label}><span>{label}</span><b>{formatMoney(amount)}</b></p>)}</div>
    <dl className="margin-strip">
      <div><dt>Gross margin</dt><dd>{formatPercent(metrics.pnl.grossMarginBps)}</dd></div>
      <div><dt>Labor</dt><dd>{formatPercent(metrics.pnl.laborBps)}</dd></div>
      <div><dt>Food cost</dt><dd>{formatPercent(metrics.pnl.foodCostBps)}</dd></div>
      <div><dt>Operating margin</dt><dd>{formatPercent(metrics.pnl.operatingMarginBps)}</dd></div>
      <div><dt>Revenue / seat</dt><dd>{formatMoney(metrics.pnl.revenuePerSeatCents ?? 0)}</dd></div>
      <div><dt>Revenue / customer</dt><dd>{formatMoney(metrics.pnl.revenuePerCustomerCents ?? 0, 2)}</dd></div>
    </dl>
  </section>
}

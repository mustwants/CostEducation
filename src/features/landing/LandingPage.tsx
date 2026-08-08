import { Link } from 'react-router-dom'
import { DemoStamp } from '../../components/PageElements'

const sequence = [
  ['01', 'Build It', 'Shape a restaurant, menu, customer model, team, and expense plan.'],
  ['02', 'Estimate It', 'Commit to your own assumptions before seeing a scenario.'],
  ['03', 'Reveal It', 'An instructor progressively releases comparison values.'],
  ['04', 'Understand It', 'Trace every gap through an educational operating statement.'],
  ['05', 'Change It', 'Test how price, traffic, wages, and costs change the outcome.'],
]

export function LandingPage() {
  return <div className="landing-shell">
    <header className="site-header"><Link className="brand" to="/"><span>CE</span><b>CostEducation</b></Link><DemoStamp /></header>
    <main>
      <section className="hero">
        <div className="hero-copy"><p className="eyebrow">Restaurant business cost teaching simulator</p><h1>WHAT DOES IT<br /><em>REALLY</em> COST?</h1><p className="hero-lede">Build a business. Estimate the costs. Then discover what running it really takes.</p><div className="hero-actions"><Link className="button primary" to="/student/restaurant">Start a restaurant →</Link><Link className="button secondary" to="/instructor">Instructor mode</Link></div></div>
        <aside className="hero-ledger" aria-label="Core lesson"><span>THE BIG IDEA</span><p>Revenue</p><i>is not</i><p>Profit.</p><small>Every dollar has a destination before the owner keeps a cent.</small></aside>
      </section>
      <section className="sequence" aria-labelledby="sequence-heading"><div><p className="eyebrow">The teaching sequence</p><h2 id="sequence-heading">Estimate first.<br />Evidence second.</h2><p>Your first answer is not a grade. It is the starting point for a better question.</p></div><ol>{sequence.map(([number, title, description]) => <li key={number}><span>{number}</span><div><h3>{title}</h3><p>{description}</p></div></li>)}</ol></section>
      <section className="value-banner"><p>One restaurant.</p><p>Hundreds of connected decisions.</p><Link to="/student">See your dashboard →</Link></section>
    </main>
    <footer className="disclaimer"><b>Educational use only.</b> Modeled values are educational estimates and do not constitute legal, tax, accounting, insurance, or investment advice.</footer>
  </div>
}

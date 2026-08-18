import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return <main className="standalone-message"><p className="eyebrow">404 · Page not found</p><h1>This lesson is not on the menu.</h1><p>The address does not match a CostEducation route.</p><Link className="button primary" to="/">Return home</Link></main>
}

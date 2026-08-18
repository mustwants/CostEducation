import { useId, useState, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react'
import { parseDollars } from '../utils/format'

interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label: string
  value: string | number
  onChange: (value: string) => void
  error?: string
  hint?: string
  suffix?: string
}

export function Field({ label, value, onChange, error, hint, suffix, className = '', ...inputProps }: FieldProps) {
  const id = useId()
  const describedBy = [error ? `${id}-error` : '', hint ? `${id}-hint` : ''].filter(Boolean).join(' ') || undefined
  return <label className={`field ${className}`} htmlFor={id}>
    <span>{label}</span>
    <span className="input-shell">
      <input id={id} value={value} onChange={(event) => onChange(event.target.value)} aria-invalid={Boolean(error)} aria-describedby={describedBy} {...inputProps} />
      {suffix ? <b aria-hidden="true">{suffix}</b> : null}
    </span>
    {hint ? <small id={`${id}-hint`} className="field-hint">{hint}</small> : null}
    {error ? <small id={`${id}-error`} className="field-error" role="alert">{error}</small> : null}
  </label>
}

interface SelectFieldProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'onChange'> {
  label: string
  value: string
  onChange: (value: string) => void
  children: ReactNode
  hint?: string
}

export function SelectField({ label, value, onChange, children, hint, className = '', ...props }: SelectFieldProps) {
  const id = useId()
  return <label className={`field ${className}`} htmlFor={id}>
    <span>{label}</span>
    <select id={id} value={value} onChange={(event) => onChange(event.target.value)} aria-describedby={hint ? `${id}-hint` : undefined} {...props}>{children}</select>
    {hint ? <small id={`${id}-hint`} className="field-hint">{hint}</small> : null}
  </label>
}

export function MoneyField({ label, cents, onChange, disabled, hint }: { label: string; cents: number; onChange: (cents: number) => void; disabled?: boolean; hint?: string }) {
  const [draft, setDraft] = useState((cents / 100).toFixed(2))
  const parsed = parseDollars(draft)
  return <Field label={label} value={draft} type="number" min="0" step="0.01" inputMode="decimal" suffix="$" disabled={disabled} hint={hint}
    error={parsed === null ? 'Enter a valid amount of zero or more.' : undefined}
    onChange={(value) => { setDraft(value); const next = parseDollars(value); if (next !== null) onChange(next) }} />
}

export function Toggle({ label, checked, onChange, description, disabled }: { label: string; checked: boolean; onChange: (checked: boolean) => void; description?: string; disabled?: boolean }) {
  return <label className="toggle-row">
    <span><b>{label}</b>{description ? <small>{description}</small> : null}</span>
    <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} disabled={disabled} />
  </label>
}

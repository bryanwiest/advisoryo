import type { FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { isSeverity, SEVERITIES, SEVERITY_LABELS } from '../lib/severity'
import type { Severity } from '../types/advisory'
import { Icon } from './Icon'

export interface HomeSearch {
  query: string
  severity: Severity | ''
}

interface SearchFormProps {
  search: HomeSearch
  onChange: (search: HomeSearch) => void
}

/** Search on the home page. Typing updates the product check below; submitting opens the filtered advisory list. */
export function SearchForm({ search, onChange }: SearchFormProps) {
  const navigate = useNavigate()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const params = new URLSearchParams()
    if (search.query.trim()) params.set('q', search.query.trim())
    if (search.severity) params.set('severity', search.severity)
    navigate(`/advisories?${params}`)
  }

  return (
    <form className="search-form" role="search" onSubmit={handleSubmit}>
      <div className="search-field">
        <Icon name="search" />
        <label className="visually-hidden" htmlFor="q">Search by CVE ID, product or manufacturer</label>
        <input
          type="search"
          id="q"
          name="q"
          placeholder="CVE ID, product or manufacturer"
          autoComplete="off"
          value={search.query}
          onChange={(event) => onChange({ ...search, query: event.target.value })}
        />
      </div>
      <div className="search-severity">
        <label className="visually-hidden" htmlFor="severity">Severity</label>
        <select
          id="severity"
          name="severity"
          value={search.severity}
          onChange={(event) => onChange({ ...search, severity: isSeverity(event.target.value) ? event.target.value : '' })}
        >
          <option value="">Any severity</option>
          {SEVERITIES.map((value) => (
            <option key={value} value={value}>{SEVERITY_LABELS[value]}</option>
          ))}
        </select>
      </div>
      <button className="button button-signal" type="submit">Search</button>
    </form>
  )
}

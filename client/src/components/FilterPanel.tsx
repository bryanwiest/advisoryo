import { useEffect, useRef, useState } from 'react'
import { SEVERITIES, SEVERITY_LABELS, STATUSES, STATUS_LABELS } from '../lib/severity'
import type { AdvisoryFilters } from '../lib/filter'
import type { Organization } from '../types/advisory'
import { Icon } from './Icon'

interface FilterPanelProps {
  filters: AdvisoryFilters
  organizations: Organization[]
  onChange: (filters: AdvisoryFilters) => void
  onReset: () => void
  /** Number of matching advisories, shown on the button that closes the filter sheet */
  resultCount: number
}

/** Adds the value to the list if it is checked, otherwise removes it. */
function toggle<T>(list: T[], value: T, checked: boolean): T[] {
  return checked ? [...list, value] : list.filter((item) => item !== value)
}

export function FilterPanel({ filters, organizations, onChange, onReset, resultCount }: FilterPanelProps) {
  // Below 64rem the filters live in a sheet that this button opens; on wider screens the sheet is always shown.
  const [open, setOpen] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const sheetRef = useRef<HTMLDivElement>(null)
  const activeCount =
    filters.severities.length + filters.statuses.length + (filters.organization ? 1 : 0) + (filters.publishedAfter ? 1 : 0)

  useEffect(() => {
    if (!open || !sheetRef.current) return
    const toggle = toggleRef.current
    // Everything outside the sheet becomes inert: walk up from the sheet and disable each ancestor's siblings.
    const inerted: HTMLElement[] = []
    for (let node: HTMLElement | null = sheetRef.current; node && node !== document.body; node = node.parentElement) {
      for (const sibling of node.parentElement?.children ?? []) {
        if (sibling !== node && sibling instanceof HTMLElement && !sibling.inert && !sibling.classList.contains('filters-backdrop')) {
          sibling.inert = true
          inerted.push(sibling)
        }
      }
    }
    // Focus once the browser lets the sheet take focus; it can need a few frames to become visible
    let frame = 0
    let tries = 0
    const focusClose = () => {
      closeRef.current?.focus()
      if (document.activeElement !== closeRef.current && ++tries < 30) frame = requestAnimationFrame(focusClose)
    }
    frame = requestAnimationFrame(focusClose)
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    document.addEventListener('keydown', onKeyDown)
    document.documentElement.classList.add('sheet-open')
    return () => {
      cancelAnimationFrame(frame)
      for (const element of inerted) element.inert = false
      // Back to the button that opened the sheet, once it is no longer inert
      toggle?.focus()
      document.removeEventListener('keydown', onKeyDown)
      document.documentElement.classList.remove('sheet-open')
    }
  }, [open])

  function close() {
    setOpen(false)
  }

  return (
    <aside className={open ? 'filters is-open' : 'filters'} aria-labelledby="filter-title">
      <h2 id="filter-title">Filter</h2>
      {/* Filters apply immediately; the form only groups the fields. */}
      <form role="search" onSubmit={(event) => event.preventDefault()}>
        <div className="filters-bar">
        <div className="field">
          <label htmlFor="q">Search</label>
          <input
            type="search"
            id="q"
            name="q"
            placeholder="CVE or product"
            value={filters.query}
            onChange={(event) => onChange({ ...filters, query: event.target.value })}
          />
        </div>
        <button
          ref={toggleRef}
          className="button button-secondary filters-toggle"
          type="button"
          aria-expanded={open}
          aria-controls="filter-sheet"
          onClick={() => setOpen(true)}
        >
          <Icon name="sliders" /> Filters
          {activeCount > 0 && <span className="filter-count" aria-label={`${activeCount} active`}>{activeCount}</span>}
        </button>
        </div>

        <div
          ref={sheetRef}
          className="filters-sheet form-stack"
          id="filter-sheet"
          {...(open ? { role: 'dialog', 'aria-modal': true, 'aria-labelledby': 'filter-sheet-title' } : {})}
        >
        <div className="filters-sheet-head">
          <h3 id="filter-sheet-title">Filters</h3>
          <button ref={closeRef} className="button button-ghost button-small" type="button" onClick={close} aria-label="Close filters">
            <Icon name="close" />
          </button>
        </div>

        <fieldset>
          <legend>Severity</legend>
          {SEVERITIES.map((severity) => (
            <div className="choice" key={severity}>
              <input
                type="checkbox"
                id={`sev-${severity}`}
                name="severity"
                value={severity}
                checked={filters.severities.includes(severity)}
                onChange={(event) =>
                  onChange({ ...filters, severities: toggle(filters.severities, severity, event.target.checked) })
                }
              />
              <label htmlFor={`sev-${severity}`}>{SEVERITY_LABELS[severity]}</label>
            </div>
          ))}
        </fieldset>

        <fieldset>
          <legend>Status</legend>
          {STATUSES.map((status) => (
            <div className="choice" key={status}>
              <input
                type="checkbox"
                id={`st-${status}`}
                name="status"
                value={status}
                checked={filters.statuses.includes(status)}
                onChange={(event) =>
                  onChange({ ...filters, statuses: toggle(filters.statuses, status, event.target.checked) })
                }
              />
              <label htmlFor={`st-${status}`}>{STATUS_LABELS[status]}</label>
            </div>
          ))}
        </fieldset>

        <div className="field">
          <label htmlFor="org">Manufacturer</label>
          <select
            id="org"
            name="org"
            value={filters.organization}
            onChange={(event) => onChange({ ...filters, organization: event.target.value })}
          >
            <option value="">All manufacturers</option>
            {organizations.map((organization) => (
              <option key={organization.slug} value={organization.slug}>{organization.name}</option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="from">Published after</label>
          <input
            type="date"
            id="from"
            name="from"
            value={filters.publishedAfter}
            onChange={(event) => onChange({ ...filters, publishedAfter: event.target.value })}
          />
        </div>

        <div className="form-actions">
          <button className="button button-secondary" type="button" onClick={onReset}>Reset filters</button>
          <button className="button filters-show" type="button" onClick={close}>
            Show {resultCount} {resultCount === 1 ? 'result' : 'results'}
          </button>
        </div>
        </div>
      </form>
      <button className="filters-backdrop" type="button" tabIndex={-1} aria-hidden="true" onClick={close} />
    </aside>
  )
}

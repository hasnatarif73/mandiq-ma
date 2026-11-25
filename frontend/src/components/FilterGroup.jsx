import { cn } from '../utils/cn'

/**
 * A row of toggle buttons for filtering. Works on a light surface.
 * aria-pressed tells screen readers which option is selected.
 */
export default function FilterGroup({ label, options, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-2">
      <span className="mr-2 text-xs font-semibold uppercase tracking-[0.2em] text-ink/70">{label}</span>
      {options.map((option) => {
        const selected = option.value === value
        return (
          <button
            key={option.value || 'all'}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            className={cn(
              'border px-4 py-2 text-sm font-semibold transition-colors',
              selected ? 'border-ink bg-ink text-cream' : 'border-ink/30 text-ink hover:border-ink',
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
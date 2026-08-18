/** Options may be plain strings or `{ value, label }` objects. */
export function Select({ label, options, placeholder = 'Select', className = '', ...props }) {
  return (
    <div className={className}>
      {label && <label className="block text-sm font-medium text-foreground mb-2">{label}</label>}
      <select
        {...props}
        className="w-full rounded-lg border border-border bg-input px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
      >
        <option value="">{placeholder}</option>
        {options.map((option) => {
          const value = option.value ?? option
          return (
            <option key={value} value={value}>
              {option.label ?? option}
            </option>
          )
        })}
      </select>
    </div>
  )
}

const alignments = {
  left: 'text-left',
  center: 'text-center',
}

export function OptionButtonGroup({ label, options, value, onSelect, align = 'left' }) {
  return (
    <div>
      {label && <label className="block text-sm font-medium text-foreground mb-3">{label}</label>}
      <div className="grid grid-cols-2 gap-3">
        {options.map((option) => {
          const optionValue = option.value ?? option
          const optionLabel = option.label ?? option

          return (
            <button
              key={optionValue}
              type="button"
              onClick={() => onSelect(optionValue)}
              className={`p-3 rounded-lg border-2 transition-all ${alignments[align]} ${
                value === optionValue ? 'border-primary bg-primary/5' : 'border-border'
              }`}
            >
              <span className="font-medium text-foreground text-sm capitalize">{optionLabel}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

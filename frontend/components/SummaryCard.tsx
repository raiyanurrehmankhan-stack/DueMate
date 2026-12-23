interface SummaryCardProps {
  label: string
  value: number
  /** Shows the number in red when it is above zero. */
  warn?: boolean
}

export function SummaryCard({ label, value, warn = false }: SummaryCardProps) {
  return (
    <div className="flex flex-col-reverse rounded-lg border border-line bg-white px-4 py-3">
      <dt>{label}</dt>
      <dd className={`text-[1.75rem] leading-9 font-bold tabular-nums ${warn && value > 0 ? 'text-high' : ''}`}>
        {value}
      </dd>
    </div>
  )
}

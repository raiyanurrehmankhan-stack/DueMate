import type { LucideIcon } from 'lucide-react'

const TONES = {
  blue: {
    card: 'lg:border-brand/30 lg:from-white lg:to-brand-tint',
    tile: 'bg-brand-tint',
    text: 'text-brand-dark',
  },
  coral: {
    card: 'lg:border-high/40 lg:from-white lg:to-high-tint',
    tile: 'bg-high-tint',
    text: 'text-high-text',
  },
  amber: {
    card: 'lg:border-medium/40 lg:from-white lg:to-medium-tint',
    tile: 'bg-medium-tint',
    text: 'text-medium-text',
  },
  mint: {
    card: 'lg:border-low/50 lg:from-white lg:to-low-tint',
    tile: 'bg-low-tint',
    text: 'text-low-text',
  },
}

interface SummaryCardProps {
  label: string
  value: number
  /** A few words under the number. */
  hint: string
  icon: LucideIcon
  tone: keyof typeof TONES
}

/** One count. Use inside a <dl>. */
export function SummaryCard({ label, value, hint, icon: Icon, tone }: SummaryCardProps) {
  const { card, tile, text } = TONES[tone]
  return (
    <div
      className={`grid grid-cols-[auto_minmax(0,1fr)] content-start items-center gap-x-2.5 rounded-xl border border-line bg-white p-3 shadow-card sm:p-4 lg:gap-x-2 lg:bg-linear-to-br ${card}`}
    >
      <dt className="contents">
        <span
          className={`row-span-3 grid size-9 place-items-center rounded-lg sm:size-12 lg:row-span-1 lg:size-auto lg:bg-transparent ${tile} ${text}`}
        >
          <Icon aria-hidden="true" size={20} />
        </span>
        <span className={`text-sm font-medium sm:text-base ${text}`}>{label}</span>
      </dt>
      <dd className="text-2xl leading-8 font-bold tabular-nums lg:col-span-2 lg:mt-2 lg:text-[1.75rem]">
        {value}
      </dd>
      <dd className="text-[13px] leading-snug text-muted lg:col-span-2">{hint}</dd>
    </div>
  )
}

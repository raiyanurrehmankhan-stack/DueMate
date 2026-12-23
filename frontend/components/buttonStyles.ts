const VARIANTS = {
  primary: 'border-transparent bg-action bg-origin-border text-white hover:brightness-90',
  outline: 'border-line bg-white text-ink hover:border-field hover:bg-page',
  tinted: 'border-brand/25 bg-brand-tint/70 text-brand-dark hover:bg-brand-tint',
  positive: 'border-low bg-low-tint/60 text-low-text hover:bg-low-tint',
  danger: 'border-high/50 bg-high-tint/50 text-high-text hover:bg-high-tint',
  dangerSolid: 'border-transparent bg-danger text-white hover:brightness-90',
}

export type ButtonVariant = keyof typeof VARIANTS

/** The look of a button, for links that should match one. */
export const buttonClass = (variant: ButtonVariant) =>
  `inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border px-3.5 font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant]}`

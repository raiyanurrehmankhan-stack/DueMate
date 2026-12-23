import type { ButtonHTMLAttributes } from 'react'

const VARIANTS = {
  primary: 'border-transparent bg-action bg-origin-border text-white hover:brightness-90',
  outline: 'border-line bg-white text-ink hover:border-field hover:bg-page',
  danger: 'border-high/50 bg-high-tint/50 text-high-text hover:bg-high-tint',
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof VARIANTS
}

export function Button({ variant = 'outline', className = '', ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border px-3.5 font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  )
}

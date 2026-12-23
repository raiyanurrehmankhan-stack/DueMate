import type { ButtonHTMLAttributes } from 'react'

const VARIANTS = {
  primary: 'border-brand bg-brand text-white hover:bg-brand-dark',
  outline: 'border-brand bg-white text-brand hover:bg-page',
  danger: 'border-high bg-white text-high hover:bg-high/5',
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof VARIANTS
}

export function Button({ variant = 'outline', className = '', ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-10 items-center justify-center gap-1.5 rounded-md border px-3 transition-colors disabled:cursor-not-allowed disabled:opacity-60 md:min-h-9 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  )
}

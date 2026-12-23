/** A calendar with a tick, drawn for dark blue backgrounds. */
export function Logo({ className = 'size-11' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" fill="none" className={`shrink-0 ${className}`}>
      <path d="M5 12a5 5 0 0 1 5-5h26a5 5 0 0 1 5 5v5H5z" fill="var(--color-sky)" />
      <path
        d="M13 3v8M33 3v8M41 24V12a5 5 0 0 0-5-5H10a5 5 0 0 0-5 5v24a5 5 0 0 0 5 5h16"
        stroke="var(--color-sky)"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path d="m14 26 5 5 10-10" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="37" cy="36" r="9" fill="var(--color-sky)" />
      <path d="m33 36 3 3 5-6" stroke="var(--color-navy)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

import { toneFor } from '../utils/tones'

/** A person's initials. Decorative: always shown beside, or labelled with, their name. */
export function Avatar({ name, className = 'size-10' }: { name: string; className?: string }) {
  const words = name.split(/\s+/).filter(Boolean)
  const initials = [words[0], words.length > 1 ? words[words.length - 1] : '']
    .map((word) => (word ?? '').charAt(0).toUpperCase())
    .join('')
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-full font-bold text-white ${toneFor(name)} ${className}`}
    >
      {initials}
    </span>
  )
}

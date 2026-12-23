/** Solid colours that white text is readable on, used to tell subjects and people apart. */
const SOLID_TONES = ['bg-brand', 'bg-[#1a6fb8]', 'bg-[#0b7a5a]', 'bg-[#0e7490]']

/** The same text always gets the same colour. */
export function toneFor(text: string): string {
  let hash = 0
  for (const letter of text.toLowerCase()) hash = (hash * 31 + letter.charCodeAt(0)) >>> 0
  return SOLID_TONES[hash % SOLID_TONES.length]
}

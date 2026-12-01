// Text helpers for content that contains {placeholders}.

/** Replace {name} placeholders. Unknown placeholders are left as they are, so a typo is easy to spot. */
export function fill(template: string, vars: Record<string, string | number | undefined>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (vars[k] === undefined ? m : String(vars[k])));
}

/** "Facebook, Instagram and TikTok" */
export function joinAnd(items: string[]): string {
  if (items.length < 2) return items.join('');
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

/** "Dr. Zeb Riaz" -> "Dr Zeb Riaz" (shorter form used in buttons and headings). */
export const shortName = (name: string) => name.replace(/^Dr\. /, 'Dr ');

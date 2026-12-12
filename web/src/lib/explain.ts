// The Explain prompt: each request's result and the findings, numbered so the answer can cite them.
// The setup file itself stays in the tab.

import { VERDICT_TEXT, type Report } from '@crossing/core'

export function buildPrompt(r: Report): string {
  const lines = ['You are helping an engineer understand how browsers apply CORS to their API.', `Verdict: ${VERDICT_TEXT[r.verdict].title}.`, 'Requests (name, method, from, result, browser message):']
  for (const o of r.outcomes) lines.push(`- ${o.request.name}: ${o.request.method} from ${o.request.from}, credentials ${o.request.credentials}; ${o.result}${o.preflight ? ' after a preflight' : ''}. ${o.message}`)
  lines.push('Findings (F number, level, what):')
  r.findings.forEach((f, i) => lines.push(`F${i + 1} (${f.level}) ${f.title}. ${f.why}`))
  lines.push(
    '',
    'In plain English, under 160 words:',
    '1. Why each blocked request is blocked, and whether any other site can read data it should not, citing findings as [F1], [F2].',
    '2. The smallest change to the server that fixes the blocked requests without letting other sites in.',
    'Cite only findings that exist. No headings, no bold.',
  )
  return lines.join('\n')
}

export function citations(text: string, count: number): { known: number[]; unknown: number[] } {
  const seen = new Set<number>()
  for (const m of text.matchAll(/\bF(\d{1,3})\b/g)) seen.add(Number(m[1]))
  const all = [...seen].sort((a, b) => a - b)
  return { known: all.filter((n) => n >= 1 && n <= count), unknown: all.filter((n) => n < 1 || n > count) }
}

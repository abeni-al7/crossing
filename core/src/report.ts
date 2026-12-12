// Every request through the browser's steps, the findings, and a verdict.

import { readSetup, type Problem, type Setup } from './config.ts'
import { run, type Outcome } from './fetch.ts'
import { findings, type Finding } from './findings.ts'

export type Verdict = 'empty' | 'exposed' | 'blocked' | 'clear'

export interface Report {
  setup: Setup
  outcomes: Outcome[]
  findings: Finding[]
  problems: Problem[]
  verdict: Verdict
  counts: { passed: number; blocked: number; exposed: number; broken: number }
}

export const VERDICT_TEXT: Record<Verdict, { title: string; line: string }> = {
  empty: { title: 'Describe the server and a request', line: 'Write the server’s CORS setup and at least one request, or open an example.' },
  exposed: { title: 'Other sites can read what they should not', line: 'The setup lets an origin you do not control read responses. Fix that before the requests that fail.' },
  blocked: { title: 'Some requests are blocked', line: 'The browser stops at least one of these requests. Each one shows the check that failed and the console message.' },
  clear: { title: 'Every request gets through', line: 'Each request passes, and nothing in the setup lets another site in.' },
}

export function check(text: string): Report {
  const setup = readSetup(text)
  const outcomes = setup.server ? setup.requests.map((r) => run(setup.server!, r)) : []
  const fs = findings(setup)
  const blocked = outcomes.filter((o) => o.result === 'blocked' || o.result === 'error').length
  const counts = { passed: outcomes.length - blocked, blocked, exposed: fs.filter((f) => f.level === 'exposed').length, broken: fs.filter((f) => f.level === 'broken').length }
  const verdict: Verdict = !setup.server || !outcomes.length ? 'empty' : counts.exposed ? 'exposed' : blocked ? 'blocked' : 'clear'
  return { setup, outcomes, findings: fs, problems: setup.problems, verdict, counts }
}

const RESULT_WORD = { 'same-origin': 'same origin', pass: 'passes', blocked: 'BLOCKED', opaque: 'opaque (no-cors)', error: 'ERROR' } as const

export function textReport(r: Report): string {
  const v = VERDICT_TEXT[r.verdict]
  const out = [v.title.toUpperCase(), v.line, '']
  for (const p of r.problems) out.push(`line ${p.line}: ${p.message}`)
  for (const o of r.outcomes) {
    out.push(`${o.request.name}: ${o.request.method} ${o.request.url} from ${o.request.from} ${RESULT_WORD[o.result]}${o.preflight ? ' (after a preflight)' : ''}`)
    if (o.message) out.push(`  ${o.message}`)
    if (o.hidden.length) out.push(`  hidden from JavaScript: ${o.hidden.join(', ')}`)
  }
  if (r.findings.length) out.push('')
  for (const f of r.findings) out.push(`[${f.level}] line ${f.line}: ${f.title}. ${f.why} Fix: ${f.fix}`)
  return out.join('\n') + '\n'
}

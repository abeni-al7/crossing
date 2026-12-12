import { describe, expect, it } from 'vitest'
import { EXAMPLES, check } from '@crossing/core'
import { buildPrompt, citations } from '../src/lib/explain.ts'
import { boxes, conflict } from '../src/lib/view.ts'

const dash = check(EXAMPLES[0]!.text)

describe('strip boxes', () => {
  it('marks the failing check and everything after it as not reached', () => {
    const b = boxes(dash.outcomes[0]!)
    expect(b.map((x) => x.mark)).toEqual(['ok', 'ok', 'fail', 'unreached', 'unreached', 'unreached'])
  })

  it('shows hidden response headers as a partial read', () => {
    expect(boxes(dash.outcomes[1]!).at(-1)).toEqual({ label: 'Readable', mark: 'part', note: '2 hidden' })
  })

  it('flags the look-alike request that got through, and only it', () => {
    expect(dash.outcomes.map((o) => Boolean(conflict(o, dash.findings)))).toEqual([false, false, true])
  })
})

describe('explain', () => {
  it('sends results and findings, not the setup file', () => {
    const p = buildPrompt(dash)
    expect(p).toContain('F1 (exposed)')
    expect(p).not.toContain('response_headers')
  })

  it('separates real citations from invented ones', () => {
    expect(citations('[F1] and F9', dash.findings.length)).toEqual({ known: [1], unknown: [9] })
  })
})

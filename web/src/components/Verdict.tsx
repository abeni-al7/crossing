import { VERDICT_TEXT, type Report } from '@crossing/core'

const SIGN = { empty: '', exposed: 'Exposed', blocked: 'Held', clear: 'Clear' } as const

export function VerdictBand({ report }: { report: Report }) {
  const v = VERDICT_TEXT[report.verdict]
  const c = report.counts
  const facts: [string, number, string][] = [
    [c.passed === 1 ? 'Request cleared' : 'Requests cleared', c.passed, 'clear'],
    [c.blocked === 1 ? 'Request blocked' : 'Requests blocked', c.blocked, 'held'],
    [c.exposed === 1 ? 'Way other sites get in' : 'Ways other sites get in', c.exposed, 'conflict'],
  ]
  return (
    <section className={`panel verdict is-${report.verdict}`} aria-labelledby="verdict-h">
      <div className="verdict-text">
        <p className="sign-word" aria-hidden="true">
          {SIGN[report.verdict]}
        </p>
        <h2 id="verdict-h">{v.title}</h2>
        <p>{v.line}</p>
      </div>
      <dl className="verdict-facts">
        {facts.map(([k, n, level]) => (
          <div key={k} className={n ? `has-${level}` : ''}>
            <dd>{n}</dd>
            <dt>{k}</dt>
          </div>
        ))}
      </dl>
    </section>
  )
}

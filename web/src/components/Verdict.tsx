import { VERDICT_TEXT, type Report } from '@crossing/core'

export function VerdictBand({ report }: { report: Report }) {
  const v = VERDICT_TEXT[report.verdict]
  const facts: [string, number, string][] = [
    ['Requests cleared', report.counts.passed, 'clear'],
    ['Requests blocked', report.counts.blocked, 'held'],
    ['Ways other sites get in', report.counts.exposed, 'conflict'],
  ]
  return (
    <section className={`panel verdict is-${report.verdict}`} aria-labelledby="verdict-h">
      <div className="verdict-text">
        <h2 id="verdict-h">{v.title}</h2>
        <p>{v.line}</p>
      </div>
      <dl className="verdict-facts">
        {facts.map(([k, n, level]) => (
          <div key={k} className={n ? `has-${level}` : ''}>
            <dd className="mono">{n}</dd>
            <dt>{k}</dt>
          </div>
        ))}
      </dl>
    </section>
  )
}

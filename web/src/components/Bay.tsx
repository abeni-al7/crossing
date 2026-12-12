import type { Finding, Outcome, Report, Step } from '@crossing/core'
import { RESULT_WORD, boxes, conflict, type Mark } from '../lib/view.ts'

function MarkGlyph({ mark }: { mark: Mark }) {
  if (mark === 'ok')
    return (
      <svg className="glyph" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M3 8.5 L6.5 12 L13 4" />
      </svg>
    )
  if (mark === 'fail')
    return (
      <svg className="glyph" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M3.5 3.5 L12.5 12.5 M12.5 3.5 L3.5 12.5" />
      </svg>
    )
  if (mark === 'part')
    return (
      <svg className="glyph" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M3 8.5 L6.5 12 L13 4 M3 14.5 L13 14.5" />
      </svg>
    )
  return (
    <svg className="glyph" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M4 8 L12 8" />
    </svg>
  )
}

const bare = (u: string) => u.replace(/^https?:\/\//, '')

const MARK_WORD: Record<Mark, string> = { ok: 'cleared', fail: 'unable', skip: 'not needed', unreached: 'not reached', part: 'partly' }

function Headers({ list }: { list: [string, string][] }) {
  return (
    <dl className="hdrs mono">
      {list.map(([k, v], i) => (
        <div key={i}>
          <dt>{k}:</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  )
}

function Leaf({ step }: { step: Step }) {
  return (
    <li className={`leaf is-${step.kind}`}>
      <p className="leaf-title">
        <span className="leaf-kind">{step.kind === 'send' ? 'Sent' : step.kind === 'pass' ? 'Cleared' : step.kind === 'fail' ? 'Unable' : 'Answer'}</span>
        <span className={step.kind === 'send' || step.title.startsWith('The server') ? 'mono' : ''}>{step.title}</span>
      </p>
      {step.detail && <p className="leaf-detail">{step.detail}</p>}
      {step.headers && step.headers.length > 0 && <Headers list={step.headers} />}
    </li>
  )
}

function Strip({ o, n, open, hit, onOpen }: { o: Outcome; n: number; open: boolean; hit: Finding | undefined; onOpen: () => void }) {
  const bs = boxes(o)
  const state = hit ? 'conflict' : o.result === 'blocked' || o.result === 'error' ? 'held' : 'clear'
  const firstReal = o.steps.findIndex((s) => s.kind === 'send' && !s.title.startsWith('Preflight'))
  return (
    <li className={`strip is-${state}${open ? ' is-open' : ''}`} id={`strip-${n}`}>
      <button type="button" className="strip-face" aria-expanded={open} aria-controls={`strip-steps-${n}`} onClick={onOpen}>
        <span className="strip-seq mono">{String(n).padStart(2, '0')}</span>
        <span className="strip-id">
          <span className="callsign" title={o.request.name}>
            {o.request.name}
          </span>
          <span className="route mono">
            <span className="method">{o.request.method}</span> {bare(o.request.from)} to {bare(o.request.url)}
          </span>
        </span>
        <span className="boxes">
          {bs.map((b) => (
            <span key={b.label} className={`box is-${b.mark}`}>
              <span className="box-label">{b.label}</span>
              <span className="box-mark">
                <MarkGlyph mark={b.mark} />
                <span className="box-note">{b.note}</span>
              </span>
              <span className="visually-hidden">{MARK_WORD[b.mark]}</span>
            </span>
          ))}
        </span>
        <span className="strip-result">
          <strong>{hit ? 'Cleared' : RESULT_WORD[o.result]}</strong>
          {hit && <span className="conflict-word">through a flaw</span>}
        </span>
      </button>
      {open && (
        <div className="strip-steps" id={`strip-steps-${n}`}>
          {o.message && (
            <div className="console">
              <p className="console-label">Browser console</p>
              <p className="mono">{o.message}</p>
            </div>
          )}
          {hit && (
            <p className="conflict-note">
              This request should not get through. {hit.title}.
            </p>
          )}
          {o.preflight && (
            <div className="leaf-strip is-pre">
              <p className="leaf-strip-title">Preflight</p>
              <ol className="leaves">
                {(firstReal === -1 ? o.steps : o.steps.slice(0, firstReal)).map((s, i) => (
                  <Leaf key={i} step={s} />
                ))}
              </ol>
            </div>
          )}
          {firstReal === -1 && o.preflight ? (
            <p className="leaf-stub">Request not sent: the browser stopped at the preflight.</p>
          ) : (
            <div className="leaf-strip">
              <p className="leaf-strip-title">Request</p>
              <ol className="leaves">
                {(o.preflight ? o.steps.slice(firstReal) : o.steps).map((s, i) => (
                  <Leaf key={i} step={s} />
                ))}
              </ol>
            </div>
          )}
          {o.result === 'pass' && (
            <p className="readable">
              JavaScript reads: <span className="mono">{o.readable.join(', ') || 'nothing but the body'}</span>
              {o.hidden.length > 0 && (
                <>
                  {'. '}Hidden: <span className="mono">{o.hidden.join(', ')}</span>
                </>
              )}
              .
            </p>
          )}
        </div>
      )}
    </li>
  )
}

export function Bay({ report, open, onOpen }: { report: Report; open: number | null; onOpen: (n: number | null) => void }) {
  return (
    <section className="panel" id="bay" aria-labelledby="bay-h">
      <h2 id="bay-h" className="panel-title">
        Requests <span className="count">{report.outcomes.length}</span>
      </h2>
      <p className="panel-intro">Each request as the browser handles it, one check per box. Open a strip to see what was sent, what came back and the browser’s message.</p>
      <ol className="bay">
        {report.outcomes.map((o, i) => (
          <Strip key={i} o={o} n={i + 1} open={open === i + 1} hit={conflict(o, report.findings)} onOpen={() => onOpen(open === i + 1 ? null : i + 1)} />
        ))}
      </ol>
    </section>
  )
}

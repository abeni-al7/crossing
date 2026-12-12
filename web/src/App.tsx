import { ChevronDown, FileText, Link2, MessageSquareText } from 'lucide-react'
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { EXAMPLES, check, fromFragment } from '@crossing/core'
import { Bay } from './components/Bay.tsx'
import { Findings } from './components/Findings.tsx'
import { ExplainPanel, SharePanel } from './components/Panels.tsx'
import { SetupPanel } from './components/Setup.tsx'
import { VerdictBand } from './components/Verdict.tsx'

const FIRST = EXAMPLES[0]!

function exampleFromUrl(): string | null {
  const id = new URLSearchParams(location.search).get('e')
  return EXAMPLES.some((e) => e.id === id) ? id : null
}

const smooth = (): ScrollBehavior => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth')

export function App() {
  const shared = location.hash.startsWith('#c=')
  const startId = exampleFromUrl() ?? (shared ? null : FIRST.id)
  const [text, setText] = useState(EXAMPLES.find((e) => e.id === startId)?.text ?? '')
  const [exampleId, setExampleId] = useState<string | null>(startId)
  const [open, setOpen] = useState<number | null>(null)
  const [lit, setLit] = useState<number | null>(null)
  const [tab, setTab] = useState<'share' | 'explain'>('share')
  const [menu, setMenu] = useState(false)
  const [loadError, setLoadError] = useState('')
  const tabsRef = useRef<HTMLElement>(null)
  const editor = useRef<HTMLTextAreaElement>(null)

  const deferred = useDeferredValue(text)
  const report = useMemo(() => check(deferred), [deferred])

  useEffect(() => {
    if (!shared) return
    void fromFragment(location.hash).then((v) => (v === null ? setLoadError('This link could not be read. It may have been cut short when it was copied.') : setText(v.text)))
  }, [shared])

  useEffect(() => {
    if (!menu) return
    const close = (e: MouseEvent) => !(e.target as Element).closest('.menu-wrap') && setMenu(false)
    document.addEventListener('click', close)
    return () => document.removeEventListener('click', close)
  }, [menu])

  useEffect(() => {
    if (open && open > report.outcomes.length) setOpen(null)
  }, [report, open])

  const edit = (v: string) => {
    setText(v)
    setExampleId(null)
    setLit(null)
  }

  const openExample = (id: string) => {
    const e = EXAMPLES.find((x) => x.id === id)!
    setText(e.text)
    setExampleId(id)
    setOpen(null)
    setLit(null)
    setMenu(false)
    history.replaceState(null, '', `/?e=${id}`)
  }

  const cite = useCallback((n: number) => {
    setLit(n)
    requestAnimationFrame(() => document.getElementById(`finding-${n}`)?.scrollIntoView({ behavior: smooth(), block: 'center' }))
  }, [])

  const goToLine = (line: number) => {
    const el = editor.current
    if (!el) return
    const lines = el.value.split('\n')
    const start = lines.slice(0, line - 1).reduce((n, l) => n + l.length + 1, 0)
    el.focus({ preventScroll: true })
    el.setSelectionRange(start, start + (lines[line - 1]?.length ?? 0))
    el.scrollTop = Math.max(0, (line - 4) * parseFloat(getComputedStyle(el).lineHeight))
    el.scrollIntoView({ behavior: smooth(), block: 'center' })
  }

  const openTab = (t: 'share' | 'explain') => {
    setTab(t)
    tabsRef.current?.scrollIntoView({ behavior: smooth(), block: 'start' })
  }

  const example = EXAMPLES.find((e) => e.id === exampleId)
  const has = report.verdict !== 'empty'

  return (
    <div className="app">
      <header className="topbar">
        <a className="wordmark" href="/" aria-label="Crossing home">
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
            <rect x="2" y="5" width="20" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M2 5 L6 5 L6 19 L2 19 Z" fill="currentColor" />
            <path d="M10 12 L13 15 L19 8" fill="none" stroke="currentColor" strokeWidth="1.8" />
          </svg>
          Crossing
        </a>
        <p className="tagline">See what the browser does with your CORS setup</p>
        <nav className="topbar-actions" aria-label="Page actions">
          <div className="menu-wrap">
            <button type="button" className="btn btn-bar" aria-expanded={menu} aria-haspopup="true" onClick={() => setMenu((m) => !m)}>
              Examples <ChevronDown size={16} aria-hidden="true" />
            </button>
            {menu && (
              <ul className="menu" onKeyDown={(e) => e.key === 'Escape' && setMenu(false)}>
                {EXAMPLES.map((e) => (
                  <li key={e.id}>
                    <button type="button" onClick={() => openExample(e.id)} autoFocus={e.id === FIRST.id}>
                      <strong>{e.title}</strong>
                      <span>{e.story}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <button type="button" className="btn btn-bar" onClick={() => openTab('share')} disabled={!has}>
            <Link2 size={16} aria-hidden="true" /> Share
          </button>
          <button type="button" className="btn btn-bar" onClick={() => openTab('explain')} disabled={!has}>
            <MessageSquareText size={16} aria-hidden="true" /> Explain
          </button>
        </nav>
      </header>

      <main className="work">
        {loadError && (
          <p className="form-error page-error" role="alert">
            {loadError}
          </p>
        )}
        <div className="col-left">
          <SetupPanel ref={editor} value={text} problems={report.problems} onChange={edit} onLine={goToLine} />
          {example && (
            <p className="example-story">
              <FileText size={14} aria-hidden="true" /> Example with made-up domains: {example.story}
            </p>
          )}
          {has && (
            <section className="panel tabs" ref={tabsRef} aria-label="Share and explain">
              <div className="tablist" role="tablist">
                <button type="button" role="tab" aria-selected={tab === 'share'} className={tab === 'share' ? 'is-on' : ''} onClick={() => setTab('share')}>
                  Share
                </button>
                <button type="button" role="tab" aria-selected={tab === 'explain'} className={tab === 'explain' ? 'is-on' : ''} onClick={() => setTab('explain')}>
                  Explain
                </button>
              </div>
              {tab === 'share' ? <SharePanel inputs={{ text: deferred }} /> : <ExplainPanel report={report} onFinding={cite} />}
            </section>
          )}
        </div>
        <div className="col-right">
          {!has ? (
            <section className="panel empty-state">
              <h2>Describe the server and a request</h2>
              <p>Write how the server answers cross-origin requests and the requests your front end makes, or open one of the examples. Nothing is sent to your server.</p>
            </section>
          ) : (
            <>
              <VerdictBand report={report} />
              <Bay report={report} open={open} onOpen={setOpen} />
              <Findings report={report} lit={lit} onLine={goToLine} />
            </>
          )}
        </div>
      </main>
      <footer className="footer">
        <p>Crossing follows the Fetch standard’s CORS steps as Chrome and Firefox apply them. It never contacts your server, and your setup stays in this tab unless you share or explain.</p>
      </footer>
    </div>
  )
}

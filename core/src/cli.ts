#!/usr/bin/env node
// crossing check <setup.yaml> [--format text|json] [--fail-on exposed|blocked|never]

import { readFileSync } from 'node:fs'
import { check, textReport } from './index.ts'

const USAGE = 'usage: crossing check <setup.yaml> [--format text|json] [--fail-on exposed|blocked|never]'

function main(argv: string[]): number {
  const [cmd, file, ...rest] = argv
  const opts: Record<string, string> = {}
  for (let i = 0; i < rest.length; i += 2) {
    if (!rest[i]?.startsWith('--') || rest[i + 1] === undefined) return usage()
    opts[rest[i]!.slice(2)] = rest[i + 1]!
  }
  if (cmd !== 'check' || !file) return usage()
  const failOn = opts['fail-on'] ?? 'exposed'
  if (!['exposed', 'blocked', 'never'].includes(failOn)) return usage()
  const r = check(readFileSync(file === '-' ? 0 : file, 'utf8'))
  if (opts.format === 'json')
    console.log(JSON.stringify({ verdict: r.verdict, counts: r.counts, problems: r.problems, requests: r.outcomes.map((o) => ({ name: o.request.name, result: o.result, preflight: o.preflight, message: o.message, readable: o.readable, hidden: o.hidden })), findings: r.findings }, null, 2))
  else process.stdout.write(textReport(r))
  if (r.verdict === 'empty') return 2
  if (failOn === 'never') return 0
  return r.counts.exposed || (failOn === 'blocked' && r.counts.blocked) ? 1 : 0
}

function usage(): number {
  console.error(USAGE)
  return 2
}

process.exitCode = main(process.argv.slice(2))

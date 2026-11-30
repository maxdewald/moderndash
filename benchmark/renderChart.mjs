import { readFileSync, writeFileSync } from 'node:fs'
import { cpus } from 'node:os'
import process from 'node:process'

const report = JSON.parse(readFileSync(new URL('bench-results.json', import.meta.url), 'utf8'))
if (!report.success)
    throw new Error('Benchmark run failed')

const functions = [
    'isEqual',
    'unique',
    'sort',
    'titleCase',
    'camelCase',
    'kebabCase',
    'chunk',
    'group',
    'pick',
    'omit',
    'difference',
]
const baselineName = 'es-toolkit'
const libraries = [
    'moderndash',
    baselineName,
    'radashi',
    'lodash',
    'remeda',
]

const scenarios = new Map(report.testResults.flatMap(file => file.assertionResults.flatMap(test =>
    (test.benchmarks ?? []).map(group => [test.title, group.tasks]),
)))

const color = {
    ground: '#eef0f3',
    ink: '#0b0c0e',
    muted: '#5a606b',
    line: '#d5d7da',
    accent: '#1f2de6',
    accentTint: '#dfe7f7',
    faster: '#04654a',
    slower: '#a61b1b',
}

const width = 1000
const pad = 48
const nameWidth = 180
const columnWidth = (width - pad * 2 - nameWidth) / libraries.length
const rowHeight = 44
const top = 196
const height = top + functions.length * rowHeight + 88
const columnCenter = index => pad + nameWidth + index * columnWidth + columnWidth / 2

const header = libraries.map((library, index) => {
    const x = columnCenter(index)
    const own = library === 'moderndash'
    const label = `<text x="${x}" y="${top - 18}" text-anchor="middle" class="${own ? 'lib lib-own' : 'lib'}">${library}</text>`
    return library === baselineName
        ? `${label}\n  <text x="${x}" y="${top - 40}" text-anchor="middle" class="tag">baseline</text>`
        : label
}).join('\n  ')

const rows = functions.map((name, row) => {
    const tasks = scenarios.get(name)
    if (!tasks)
        throw new Error(`Missing benchmark: ${name}`)
    const baseline = tasks.find(task => task.name === baselineName)
    if (!baseline)
        throw new Error(`Missing ${baselineName} result: ${name}`)
    const fastest = Math.min(...tasks.filter(task => libraries.includes(task.name)).map(task => task.latency.mean))
    const y = top + row * rowHeight
    const cells = libraries.map((library, index) => {
        const x = columnCenter(index)
        const task = tasks.find(candidate => candidate.name === library)
        if (!task)
            return `<text x="${x}" y="${y + 28}" text-anchor="middle" class="num none">–</text>`
        const ratio = baseline.latency.mean / task.latency.mean
        const style = `num ${library === baselineName
            ? 'none'
            : ratio >= 1
                ? 'faster'
                : 'slower'}${task.latency.mean === fastest
            ? ' best'
            : ''}`
        return `<text x="${x}" y="${y + 28}" text-anchor="middle" class="${style}">${ratio.toFixed(2)}×</text>`
    })
    return [
        `<line x1="${pad}" y1="${y}" x2="${width - pad}" y2="${y}" class="rule"/>`,
        `<text x="${pad}" y="${y + 28}" class="fn">${name}</text>`,
        ...cells,
    ].join('\n  ')
}).join('\n  ')

const ownX = pad + nameWidth + 6
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <style>
    text { font-family: -apple-system, 'Segoe UI', sans-serif; fill: ${color.ink}; }
    .title { font-size: 32px; font-weight: 500; letter-spacing: -0.03em; }
    .lead { font-size: 16px; fill: ${color.muted}; }
    .lib { font-size: 15px; font-weight: 500; }
    .lib-own { fill: ${color.accent}; }
    .tag { font-size: 13px; fill: ${color.muted}; }
    .fn, .num { font-family: ui-monospace, Menlo, monospace; font-size: 15px; font-variant-numeric: tabular-nums; }
    .num { fill: ${color.ink}; }
    .faster { fill: ${color.faster}; }
    .slower { fill: ${color.slower}; }
    .best { font-weight: 600; }
    .none.best { fill: ${color.ink}; }
    .none { fill: ${color.muted}; }
    .rule { stroke: ${color.line}; stroke-width: 1; }
    .meta { font-size: 13px; fill: ${color.muted}; }
  </style>
  <rect width="${width}" height="${height}" rx="8" fill="${color.ground}"/>
  <rect x="${ownX}" y="${top - 52}" width="${columnWidth - 12}" height="${functions.length * rowHeight + 60}" rx="6" fill="${color.accentTint}"/>
  <text x="${pad}" y="76" class="title">How fast is ModernDash?</text>
  <text x="${pad}" y="108" class="lead">Speed against es-toolkit for the same task. Green is faster, red is slower, bold is the fastest.</text>
  ${header}
  ${rows}
  <line x1="${pad}" y1="${top + functions.length * rowHeight}" x2="${width - pad}" y2="${top + functions.length * rowHeight}" class="rule"/>
  <text x="${pad}" y="${height - 32}" class="meta">Node ${process.version.slice(1)} on ${cpus()[0]?.model?.trim() ?? 'an unknown CPU'}. A dash means the library has no such function.</text>
</svg>
`

writeFileSync(new URL('../website/src/assets/benchmarkResults.svg', import.meta.url), svg)

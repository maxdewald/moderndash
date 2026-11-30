import { readFileSync, writeFileSync } from 'node:fs'
import { cpus } from 'node:os'
import process from 'node:process'

const report = JSON.parse(readFileSync(new URL('bench-results.json', import.meta.url), 'utf8'))
if (!report.success)
    throw new Error('Benchmark run failed')

// Benchmark scenarios of the most used moderndash and es-toolkit functions in public GitHub code.
const functions = [
    'isEqual',
    'isEmpty: mixed values',
    'unique',
    'sort',
    'debounce',
    'memoize',
    'merge',
    'get: nested paths',
    'set: in-place',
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
    ground: '#ffffff',
    ink: '#0f172a',
    muted: '#64748b',
    line: '#e2e8f0',
    accent: '#1d4ed8',
    accentTint: '#eff6ff',
    accentLine: '#bfdbfe',
    faster: '#166534',
    fasterTint: '#dcfce7',
    slower: '#991b1b',
    slowerTint: '#fee2e2',
}

const width = 860
const pad = 32
const nameWidth = 150
const columnWidth = (width - pad * 2 - nameWidth) / libraries.length
const rowHeight = 40
const top = 116
const height = top + functions.length * rowHeight + 48
const columnCenter = index => pad + nameWidth + index * columnWidth + columnWidth / 2
const chipWidth = 84
const chipHeight = 28

const header = libraries.map((library, index) => {
    const x = columnCenter(index)
    const label = library === baselineName
        ? `${library} (1×)`
        : library
    return `<text x="${x}" y="${top - 14}" text-anchor="middle" class="${library === 'moderndash'
        ? 'lib lib-own'
        : 'lib'}">${label}</text>`
}).join('\n  ')

const rows = functions.map((scenario, row) => {
    const name = scenario.split(':')[0]
    const tasks = scenarios.get(scenario)
    if (!tasks)
        throw new Error(`Missing benchmark: ${scenario}`)
    const baseline = tasks.find(task => task.name === baselineName)
    if (!baseline)
        throw new Error(`Missing ${baselineName} result: ${name}`)
    const fastest = Math.min(...tasks.filter(task => libraries.includes(task.name)).map(task => task.latency.mean))
    const y = top + row * rowHeight
    const textY = y + rowHeight / 2 + 6
    const cells = libraries.map((library, index) => {
        const x = columnCenter(index)
        const task = tasks.find(candidate => candidate.name === library)
        if (!task)
            return `<text x="${x}" y="${textY}" text-anchor="middle" class="num none">–</text>`
        const ratio = baseline.latency.mean / task.latency.mean
        const best = task.latency.mean === fastest
            ? ' best'
            : ''
        // Within ±3% is measurement noise, so it reads as a tie rather than a win or loss.
        if (library === baselineName || Math.abs(ratio - 1) < 0.03)
            return `<text x="${x}" y="${textY}" text-anchor="middle" class="num none${best}">${ratio.toFixed(2)}×</text>`
        const tone = ratio > 1
            ? 'faster'
            : 'slower'
        return [
            `<rect x="${x - chipWidth / 2}" y="${y + (rowHeight - chipHeight) / 2}" width="${chipWidth}" height="${chipHeight}" rx="6" fill="${color[`${tone}Tint`]}"/>`,
            `<text x="${x}" y="${textY}" text-anchor="middle" class="num ${tone}${best}">${ratio.toFixed(2)}×</text>`,
        ].join('\n  ')
    })
    return [
        row > 0
            ? `<line x1="${pad}" y1="${y}" x2="${width - pad}" y2="${y}" class="rule"/>`
            : '',
        `<text x="${pad + 12}" y="${textY}" class="fn">${name}</text>`,
        ...cells,
    ].filter(Boolean).join('\n  ')
}).join('\n  ')

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <style>
    text { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; fill: ${color.ink}; }
    .title { font-size: 22px; font-weight: 700; }
    .lead { font-size: 14px; fill: ${color.muted}; }
    .lib { font-size: 15px; font-weight: 600; fill: ${color.muted}; }
    .lib-own { fill: ${color.accent}; font-weight: 700; }
    .fn { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 16px; font-weight: 600; }
    .num { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 17px; font-weight: 500; font-variant-numeric: tabular-nums; }
    .faster { fill: ${color.faster}; }
    .slower { fill: ${color.slower}; }
    .none { fill: ${color.muted}; }
    .best { font-weight: 800; }
    .none.best { fill: ${color.ink}; }
    .rule { stroke: ${color.line}; stroke-width: 1; }
    .meta { font-size: 12px; fill: ${color.muted}; }
  </style>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="12" fill="${color.ground}" stroke="${color.line}"/>
  <rect x="${pad + nameWidth + 4}" y="${top - 38}" width="${columnWidth - 8}" height="${functions.length * rowHeight + 42}" rx="8" fill="${color.accentTint}" stroke="${color.accentLine}"/>
  <text x="${pad}" y="42" class="title">How fast is ModernDash?</text>
  <text x="${pad}" y="66" class="lead">Speed vs es-toolkit on the same task · green faster · red slower · grey within 3% · bold = fastest</text>
  ${header}
  ${rows}
  <text x="${pad}" y="${height - 16}" class="meta">Node ${process.version.slice(1)} · ${cpus()[0]?.model?.trim() ?? 'unknown CPU'} · – = no such function</text>
</svg>
`

writeFileSync(new URL('../website/src/assets/benchmarkResults.svg', import.meta.url), svg)

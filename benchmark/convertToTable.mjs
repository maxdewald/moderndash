import { readFileSync } from 'node:fs'
import { cpus } from 'node:os'
import { basename } from 'node:path'
import process from 'node:process'

function readResults(path) {
    const report = JSON.parse(readFileSync(path, 'utf8'))
    if (!report.success)
        throw new Error(`Benchmark run failed: ${path}`)

    return report.testResults.flatMap(file => file.assertionResults.flatMap(test =>
        (test.benchmarks ?? []).map(group => ({
            scenario: test.title.startsWith(basename(file.name, '.bench.ts'))
                ? test.title
                : `${basename(file.name, '.bench.ts')}: ${test.title}`,
            tasks: group.tasks,
        })),
    )).sort((left, right) => left.scenario.localeCompare(right.scenario))
}

function relative(candidate, reference) {
    if (![
        candidate.mean,
        candidate.moe,
        reference.mean,
        reference.moe,
    ].every(Number.isFinite)
    || candidate.mean <= 0 || reference.mean <= 0) {
        return 'n/a'
    }

    const ratio = reference.mean / candidate.mean
    const overlaps = Math.abs(reference.mean - candidate.mean) <= reference.moe + candidate.moe
    return overlaps
        ? `~${ratio.toFixed(2)}x (overlapping intervals)`
        : `${ratio.toFixed(2)}x`
}

const [, , path, baselinePath] = process.argv
if (!path)
    throw new Error('Usage: node convertToTable.mjs <report.json> [baseline.json]')

const results = readResults(path)
if (results.length === 0)
    throw new Error('No benchmark results found')

const baseline = new Map(baselinePath && readResults(baselinePath).map(group => [
    group.scenario,
    group.tasks.find(task => task.name === 'moderndash'),
]))
const rows = []

for (const { scenario, tasks } of results) {
    const current = tasks.find(task => task.name === 'moderndash')
    const previous = baseline.get(scenario)
    for (const task of tasks) {
        const comparison = task === current
            ? (previous
                    ? relative(task.latency, previous.latency)
                    : '-')
            : (current
                    ? relative(task.latency, current.latency)
                    : '-')
        const rate = task.latency.mean > 0
            ? (1000 / task.latency.mean).toFixed(1)
            : 'n/a'
        rows.push(`| ${scenario} | ${task.name} | ${rate} | ${task.latency.rme?.toFixed(2) ?? 'n/a'} | ${task.latency.samplesCount} | ${comparison} |`)
    }
}

process.stdout.write([
    '# Benchmark Results',
    '',
    `Report generated on Node ${process.version}, ${process.platform}/${process.arch}, ${cpus()[0]?.model ?? 'unknown CPU'}.`,
    '',
    'Each batch runs the workload defined by its scenario. Compare batches per second only within the same scenario. Competitor ratios are relative to ModernDash; `~` marks overlapping latency intervals. When a baseline report is supplied, ModernDash ratios are relative to that baseline.',
    '',
    'To reproduce from the repository root, run `npm ci`, `npm run build --workspace=package`, and `npm run bench:report --workspace=benchmark`. Results vary with the runtime and hardware.',
    '',
    '| Scenario | Implementation | Batches/s | Latency RME (%) | Samples | Relative speed |',
    '| --- | --- | ---: | ---: | ---: | --- |',
    ...rows,
    '',
].join('\n'))

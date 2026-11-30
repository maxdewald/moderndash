import type { Bench } from 'vitest'
import { difference as esToolkitVersion, differenceWith as esToolkitVersionWith } from 'es-toolkit'
import { difference as lodashVersion, differenceWith as lodashVersionWith } from 'lodash-es'
import { difference } from 'moderndash'
import { diff as radashiVersion } from 'radashi'
import { difference as remedaVersion, differenceWith as remedaVersionWith } from 'remeda'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

import { apiResponse, fixtureInt, randomNumberArray, randomStringArray } from '../testData.js'

type Pair = readonly [unknown[], unknown[]]
type Difference = (first: unknown[], other: unknown[]) => unknown
type DifferenceMany = (...arrays: unknown[][]) => unknown
type DifferenceWith = (first: unknown[], other: unknown[], compare: (a: any, b: any) => boolean) => unknown

const main: [string, Difference][] = [
    ['moderndash', difference as Difference],
    ['es-toolkit', esToolkitVersion],
    ['radashi', radashiVersion as Difference],
]
// Only the chart scenario includes these, the other scenarios focus on the main competitors.
const all: [string, Difference][] = [
    ...main,
    ['lodash', lodashVersion],
    ['remeda', remedaVersion as Difference],
]
const many: [string, DifferenceMany][] = [
    ['moderndash', difference as DifferenceMany],
    ['lodash', lodashVersion as DifferenceMany],
]
const withCompare: [string, DifferenceWith][] = [
    ['moderndash', difference as DifferenceWith],
    ['es-toolkit', esToolkitVersionWith],
    ['lodash', lodashVersionWith],
    ['remeda', remedaVersionWith as DifferenceWith],
]

async function compare(bench: Bench, cases: Pair[], implementations = main) {
    // Bind once so the hot loop doesn't go through the module runner's export getter.
    const sink = consume
    await bench.compare(
        ...implementations.map(([name, implementation]) => bench(name, () => {
            for (const [first, other] of cases)
                sink(implementation(first, other))
        })),
        timing,
    )
}

async function compareMany(bench: Bench, cases: unknown[][][]) {
    const sink = consume
    await bench.compare(
        ...many.map(([name, implementation]) => bench(name, () => {
            for (const arrays of cases)
                sink(implementation(...arrays))
        })),
        timing,
    )
}

async function compareWith(bench: Bench, cases: Pair[], compareFn: (a: any, b: any) => boolean) {
    const sink = consume
    await bench.compare(
        ...withCompare.map(([name, implementation]) => bench(name, () => {
            for (const [first, other] of cases)
                sink(implementation(first, other, compareFn))
        })),
        timing,
    )
}

function pairs<T>(count: number, create: () => T[]): Pair[] {
    return Array.from({ length: count }, () => [
        create(),
        create(),
    ])
}

test('difference', async ({ bench }) => {
    await compare(bench, [
        ...pairs(50, () => randomNumberArray(50, 0, 50)),
        ...pairs(50, () => randomStringArray(50)),
    ], all)
})

test('difference small arrays', async ({ bench }) => {
    // Typical UI work: selected tags, toggled ids, changed keys.
    await compare(bench, Array.from({ length: 200 }, (): Pair => [
        randomNumberArray(fixtureInt(0, 10), 0, 20),
        randomNumberArray(fixtureInt(0, 10), 0, 20),
    ]))
})

test('difference remove few from many', async ({ bench }) => {
    const rows = randomNumberArray(10_000, 0, 100_000)
    await compare(bench, [
        [
            rows,
            randomNumberArray(10, 0, 100_000),
        ],
        [
            rows,
            rows.slice(0, 3),
        ],
    ])
})

test('difference filter few by many', async ({ bench }) => {
    const known = randomStringArray(5000)
    await compare(bench, Array.from({ length: 20 }, (): Pair => [
        [
            ...randomStringArray(5),
            known[fixtureInt(0, known.length - 1)],
        ],
        known,
    ]))
})

test('difference large arrays', async ({ bench }) => {
    await compare(bench, [
        [
            randomNumberArray(10_000, 0, 20_000),
            randomNumberArray(10_000, 0, 20_000),
        ],
        [
            randomStringArray(10_000, 'abcdef'),
            randomStringArray(10_000, 'abcdef'),
        ],
    ])
})

test('difference object references', async ({ bench }) => {
    const users = apiResponse(1000)
    await compare(bench, Array.from({ length: 10 }, (): Pair => [
        users,
        Array.from({ length: 100 }, () => users[fixtureInt(0, users.length - 1)]),
    ]))
})

test('difference empty other', async ({ bench }) => {
    await compare(bench, Array.from({ length: 100 }, (): Pair => [
        randomNumberArray(20),
        [],
    ]))
})

test('difference 4 arrays', async ({ bench }) => {
    await compareMany(bench, Array.from({ length: 100 }, () => Array.from({ length: 4 }, () => randomNumberArray(50, 0, 50))))
})

test('difference many small arrays', async ({ bench }) => {
    await compareMany(bench, Array.from({ length: 100 }, () => Array.from({
        length: fixtureInt(3, 8),
    }, () => randomStringArray(fixtureInt(0, 6), 'abc'))))
})

test('difference compareFn', async ({ bench }) => {
    await compareWith(bench, pairs(100, () => randomNumberArray(50, 0, 50)), (a: number, b: number) => a - 1 === b)
})

test('difference compareFn by id', async ({ bench }) => {
    const users = apiResponse(200)
    await compareWith(bench, Array.from({ length: 10 }, (): Pair => [
        users,
        Array.from({ length: 50 }, () => ({
            ...users[fixtureInt(0, users.length - 1)],
        })),
    ]), (a: { id: number }, b: { id: number }) => a.id === b.id)
})

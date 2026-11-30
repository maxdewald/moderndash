import type { Bench } from 'vitest'
import { chunk as chunkEsToolkit } from 'es-toolkit'
import { chunk as chunkLodash } from 'lodash-es'
import { chunk } from 'moderndash'
import { cluster as chunkRadashi } from 'radashi'
import { chunk as chunkRemeda } from 'remeda'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

import { fixtureInt, randomNumberArray, randomObjectArray, randomStringArray } from '../testData.js'

type Chunk = (items: unknown[], size: number) => unknown
type Case = readonly [items: unknown[], size: number]

const main: [string, Chunk][] = [
    ['moderndash', chunk],
    ['es-toolkit', chunkEsToolkit],
    ['radashi', chunkRadashi],
]
// Only the chart scenario includes these, the other scenarios focus on the main competitors.
const all: [string, Chunk][] = [
    ...main,
    ['lodash', chunkLodash],
    ['remeda', chunkRemeda],
]

async function compare(bench: Bench, cases: Case[], implementations = main) {
    // Bind once so the hot loop doesn't go through the module runner's export getter.
    const sink = consume
    await bench.compare(
        ...implementations.map(([name, implementation]) => bench(name, () => {
            for (const [items, size] of cases)
                sink(implementation(items, size))
        })),
        timing,
    )
}

test('chunk', async ({ bench }) => {
    const strArray = randomStringArray(100)
    const numArray = randomNumberArray(100)
    const objArray = randomObjectArray(20)
    const cases = Array.from({ length: 10 }, () => [
        [strArray, 5],
        [numArray, 5],
        [objArray, 5],
    ] as Case[]).flat()

    await compare(bench, cases, all)
})

test('chunk small arrays', async ({ bench }) => {
    const cases = Array.from({ length: 100 }, (): Case => [
        randomNumberArray(fixtureInt(0, 12)),
        fixtureInt(2, 4),
    ])
    await compare(bench, cases)
})

test('chunk pairs', async ({ bench }) => {
    await compare(bench, [
        [
            randomNumberArray(1000),
            2,
        ],
    ])
})

test('chunk many small chunks', async ({ bench }) => {
    await compare(bench, [
        [
            randomObjectArray(10_000),
            7,
        ],
    ])
})

test('chunk mixed types', async ({ bench }) => {
    const mixed = [
        1,
        'a',
        { x: 1 },
        2.5,
        null,
        ...randomNumberArray(995),
    ]
    await compare(bench, [
        [mixed, 3],
        [mixed, 16],
    ])
})

test('chunk mid-size chunks', async ({ bench }) => {
    const numbers = randomNumberArray(1000)
    const strings = randomStringArray(1000)
    await compare(bench, [
        [numbers, 17],
        [numbers, 24],
        [strings, 32],
        [strings, 50],
    ])
})

test('chunk pagination', async ({ bench }) => {
    const rows = randomObjectArray(500)
    await compare(bench, [
        [rows, 10],
        [rows, 25],
        [rows, 50],
    ])
})

test('chunk large batches', async ({ bench }) => {
    await compare(bench, [
        [
            randomStringArray(10_000),
            100,
        ],
        [
            randomNumberArray(100_000),
            1000,
        ],
    ])
})

test('chunk size larger than array', async ({ bench }) => {
    const cases = Array.from({ length: 100 }, (): Case => [
        randomNumberArray(fixtureInt(1, 50)),
        100,
    ])
    await compare(bench, cases)
})

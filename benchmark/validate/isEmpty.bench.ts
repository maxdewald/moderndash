import { isEmpty as esToolkitVersion } from 'es-toolkit/compat'
import { isEmpty as lodashVersion } from 'lodash-es'
import { isEmpty } from 'moderndash'
import { isEmpty as radashiVersion } from 'radashi'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'
import { apiResponse, randomObjectArray } from '../testData.js'

const objects = [
    {},
    { a: 1 },
    ...randomObjectArray(32),
]
const collections = [
    new Set(),
    new Set([1]),
    new Map(),
    new Map([
        ['a', 1],
    ]),
]

test('isEmpty: plain objects', async ({ bench }) => {
    const run = (implementation: (value: object) => boolean) => () => {
        for (const value of objects)
            consume(implementation(value))
    }

    await bench.compare(
        bench('moderndash', run(isEmpty)),
        bench('es-toolkit', run(esToolkitVersion)),
        bench('lodash', run(lodashVersion)),
        bench('radashi', run(radashiVersion)),
        timing,
    )
})

test('isEmpty: maps and sets', async ({ bench }) => {
    const run = (implementation: (value: object) => boolean) => () => {
        for (let iteration = 0; iteration < 16; iteration++) {
            for (const value of collections)
                consume(implementation(value))
        }
    }

    await bench.compare(
        bench('moderndash', run(isEmpty)),
        bench('es-toolkit', run(esToolkitVersion)),
        bench('lodash', run(lodashVersion)),
        timing,
    )
})

test('isEmpty: mixed values', async ({ bench }) => {
    const values = [
        '',
        'text',
        [],
        [1],
        null,
        undefined,
        {},
        apiResponse(1)[0]!,
        new Uint8Array(0),
        new Set([1]),
    ]
    const run = (implementation: (value: any) => boolean) => () => {
        for (let iteration = 0; iteration < 16; iteration++) {
            for (const value of values)
                consume(implementation(value))
        }
    }

    await bench.compare(
        bench('moderndash', run(isEmpty)),
        bench('es-toolkit', run(esToolkitVersion)),
        bench('lodash', run(lodashVersion)),
        bench('radashi', run(radashiVersion)),
        timing,
    )
})

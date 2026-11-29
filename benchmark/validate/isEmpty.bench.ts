import { isEmpty as lodashVersion } from 'lodash-es'
import { isEmpty } from 'moderndash'
import { isEmpty as radashVersion } from 'radash'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'
import { randomObjectArray } from '../testData.js'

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
        bench('lodash', run(lodashVersion)),
        bench('radash', run(radashVersion)),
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
        bench('lodash', run(lodashVersion)),
        timing,
    )
})

import { range as lodashVersion } from 'lodash-es'
import { range } from 'moderndash'
import { range as radashVersion } from 'radash'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

const end = 100_000
const step = 2
const implementations = {
    moderndash: () => range(0, end, step),
    lodash: () => lodashVersion(0, end + 1, step),
    radash: () => radashVersion(0, end, value => value, step),
}

test('range: materialize', async ({ bench }) => {
    await bench.compare(
        bench('moderndash', () => consume(implementations.moderndash())),
        bench('lodash', () => consume(implementations.lodash())),
        bench('radash', () => consume(Array.from(implementations.radash()))),
        timing,
    )
})

test('range: consume prefix', async ({ bench }) => {
    const run = (makeRange: () => Iterable<number>) => () => {
        let sum = 0
        for (const value of makeRange()) {
            if (value > 1000)
                break
            sum += value
        }
        consume(sum)
    }

    await bench.compare(
        bench('moderndash', run(implementations.moderndash)),
        bench('lodash', run(implementations.lodash)),
        bench('radash', run(implementations.radash)),
        timing,
    )
})

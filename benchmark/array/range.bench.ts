import { range as esToolkitVersion } from 'es-toolkit'
import { range as lodashVersion } from 'lodash-es'
import { range } from 'moderndash'
import { range as radashiVersion } from 'radashi'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

const end = 100_000
const step = 2
const implementations = {
    moderndash: () => range(0, end, step),
    lodash: () => lodashVersion(0, end + 1, step),
    esToolkit: () => esToolkitVersion(0, end + 1, step),
    radashi: () => radashiVersion(0, end, value => value, step),
}

test('range: materialize', async ({ bench }) => {
    await bench.compare(
        bench('moderndash', () => consume(implementations.moderndash())),
        bench('lodash', () => consume(implementations.lodash())),
        bench('es-toolkit', () => consume(implementations.esToolkit())),
        bench('radashi', () => consume(Array.from(implementations.radashi()))),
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
        bench('es-toolkit', run(implementations.esToolkit)),
        bench('radashi', run(implementations.radashi)),
        timing,
    )
})

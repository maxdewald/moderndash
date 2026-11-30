import { flatKeys } from 'moderndash'
import { crush as radashiVersion } from 'radashi'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

test('flatKeys', async ({ bench }) => {
    const obj = {
        a: { b: 2 },
        c: { d: 3 },
        e: {
            f: [1, 2],
        },
    }

    await bench.compare(
        bench('moderndash', () => {
            for (let index = 0; index < 32; index++)
                consume(flatKeys(obj))
        }),
        bench('radashi', () => {
            for (let index = 0; index < 32; index++)
                consume(radashiVersion(obj))
        }),
        timing,
    )
})

import { sortBy as esToolkitVersion } from 'es-toolkit'
import { sortBy as lodashVersion } from 'lodash-es'
import { sort } from 'moderndash'
import { sort as radashiVersion } from 'radashi'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'
import { fixtureInt } from '../testData.js'

test('sort', async ({ bench }) => {
    const randomArr = Array.from({ length: 100000 }, () => ({
        a: fixtureInt(1, 1000),
    }))

    await bench.compare(
        bench('moderndash', () => {
            consume(sort(randomArr, {
                by: item => item.a,
                order: 'asc',
            }))
        }),
        bench('radashi', () => {
            consume(radashiVersion(randomArr, item => item.a))
        }),
        bench('lodash', () => {
            consume(lodashVersion(randomArr, item => item.a))
        }),
        bench('es-toolkit', () => {
            consume(esToolkitVersion(randomArr, [
                item => item.a,
            ]))
        }),
        timing,
    )
})

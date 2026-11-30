import { deburr as esToolkitVersion } from 'es-toolkit'
import { deburr as lodashVersion } from 'lodash-es'
import { deburr } from 'moderndash'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

import { randomStringArray } from '../testData.js'

test('deburr', async ({ bench }) => {
    const strings = randomStringArray(100, 'avdasfaáäæÅèÊøœßðþłŋĦĲ')

    await bench.compare(
        bench('moderndash', () => {
            for (const str of strings) {
                consume(deburr(str))
            }
        }),
        bench('lodash', () => {
            for (const str of strings) {
                consume(lodashVersion(str))
            }
        }),
        bench('es-toolkit', () => {
            for (const str of strings) {
                consume(esToolkitVersion(str))
            }
        }),
        timing,
    )
})

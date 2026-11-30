import { deburr as esToolkitVersion } from 'es-toolkit'
import { deburr as lodashVersion } from 'lodash-es'
import { deburr } from 'moderndash'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

import { randomStringArray } from '../testData.js'

test('deburr', async ({ bench }) => {
    const strings = randomStringArray(100, 'avdasfaáäæÅèÊøœßðþłŋĦĲ')
    const run = (implementation: (value: string) => string) => () => {
        for (const str of strings)
            consume(implementation(str))
    }

    await bench.compare(
        bench('moderndash', run(deburr)),
        bench('lodash', run(lodashVersion)),
        bench('es-toolkit', run(esToolkitVersion)),
        timing,
    )
})

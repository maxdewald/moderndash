import { escape as esToolkitVersion } from 'es-toolkit'
import { escape as lodashVersion } from 'lodash-es'
import { escapeHtml } from 'moderndash'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

import { randomStringArray } from '../testData.js'

test('escapeHtml', async ({ bench }) => {
    const strings = randomStringArray(100, 'abcdefgh$%^&*()_+{}[]|\\:;"\'<>,.?/')
    const run = (implementation: (value: string) => string) => () => {
        for (const str of strings)
            consume(implementation(str))
    }

    await bench.compare(
        bench('moderndash', run(escapeHtml)),
        bench('lodash', run(lodashVersion)),
        bench('es-toolkit', run(esToolkitVersion)),
        timing,
    )
})

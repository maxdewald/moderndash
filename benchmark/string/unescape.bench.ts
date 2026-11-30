import { unescape as esToolkitVersion } from 'es-toolkit'
import { unescape as lodashVersion } from 'lodash-es'
import { escapeHtml, unescapeHtml } from 'moderndash'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

import { randomStringArray } from '../testData.js'

test('unescapeHtml', async ({ bench }) => {
    const strings = randomStringArray(100, 'abcdefgh$%^&*()_+{}[]|\\:;"\'<>,.?/').map(str => escapeHtml(str))
    const run = (implementation: (value: string) => string) => () => {
        for (const str of strings)
            consume(implementation(str))
    }

    await bench.compare(
        bench('moderndash', run(unescapeHtml)),
        bench('lodash', run(lodashVersion)),
        bench('es-toolkit', run(esToolkitVersion)),
        timing,
    )
})

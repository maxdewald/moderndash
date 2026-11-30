import { unescape as esToolkitVersion } from 'es-toolkit'
import { unescape as lodashVersion } from 'lodash-es'
import { escapeHtml, unescapeHtml } from 'moderndash'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

import { randomStringArray } from '../testData.js'

test('unescapeHtml', async ({ bench }) => {
    const strings = randomStringArray(100, 'abcdefgh$%^&*()_+{}[]|\\:;"\'<>,.?/').map(str => escapeHtml(str))

    await bench.compare(
        bench('moderndash', () => {
            for (const str of strings) {
                consume(unescapeHtml(str))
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

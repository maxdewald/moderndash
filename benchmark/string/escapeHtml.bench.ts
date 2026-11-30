import { escape as esToolkitVersion } from 'es-toolkit'
import { escape as lodashVersion } from 'lodash-es'
import { escapeHtml } from 'moderndash'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

import { randomStringArray } from '../testData.js'

test('escapeHtml', async ({ bench }) => {
    const strings = randomStringArray(100, 'abcdefgh$%^&*()_+{}[]|\\:;"\'<>,.?/')

    await bench.compare(
        bench('moderndash', () => {
            for (const str of strings) {
                consume(escapeHtml(str))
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

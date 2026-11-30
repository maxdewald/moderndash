import { trimStart as esToolkitVersion } from 'es-toolkit'
import { trimStart as lodashVersion } from 'lodash-es'
import { trimStart } from 'moderndash'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

import { randomStringArray } from '../testData.js'

test('trimStart', async ({ bench }) => {
    const stringArray = randomStringArray(500, 'abc')

    await bench.compare(
        bench('moderndash', () => {
            for (const str of stringArray) {
                consume(trimStart(str, 'ab'))
            }
        }),
        bench('lodash', () => {
            for (const str of stringArray) {
                consume(lodashVersion(str, 'ab'))
            }
        }),
        bench('es-toolkit', () => {
            for (const str of stringArray) {
                consume(esToolkitVersion(str, ['a', 'b']))
            }
        }),
        timing,
    )
})

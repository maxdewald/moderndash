import { trim as esToolkitVersion } from 'es-toolkit'
import { trim as lodashVersion } from 'lodash-es'
import { trim } from 'moderndash'
import { trim as radashiVersion } from 'radashi'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

import { randomStringArray } from '../testData.js'

test('trim', async ({ bench }) => {
    const stringArray = randomStringArray(200, 'abc')

    await bench.compare(
        bench('moderndash', () => {
            for (const str of stringArray) {
                consume(trim(str, 'a'))
            }
        }),
        bench('lodash', () => {
            for (const str of stringArray) {
                consume(lodashVersion(str, 'a'))
            }
        }),
        bench('es-toolkit', () => {
            for (const str of stringArray) {
                consume(esToolkitVersion(str, 'a'))
            }
        }),
        bench('radashi', () => {
            for (const str of stringArray) {
                consume(radashiVersion(str, 'a'))
            }
        }),
        timing,
    )
})

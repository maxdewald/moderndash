import { isPlainObject as esToolkitVersion } from 'es-toolkit'
import { isPlainObject as lodashVersion } from 'lodash-es'
import { isPlainObject } from 'moderndash'
import { isPlainObject as remedaVersion } from 'remeda'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

import { randomNumberArray, randomObjectArray, randomStringArray } from '../testData.js'

test('isPlainObject', async ({ bench }) => {
    const elements = [
        ...randomObjectArray(20),
        ...randomNumberArray(10),
        ...randomStringArray(12),
        ...randomObjectArray(5),
    ]

    await bench.compare(
        bench('moderndash', () => {
            for (const object of elements) {
                consume(isPlainObject(object))
            }
        }),
        bench('remeda', () => {
            for (const object of elements) {
                consume(remedaVersion(object))
            }
        }),
        bench('lodash', () => {
            for (const object of elements) {
                consume(lodashVersion(object))
            }
        }),
        bench('es-toolkit', () => {
            for (const object of elements) {
                consume(esToolkitVersion(object))
            }
        }),
        timing,
    )
})

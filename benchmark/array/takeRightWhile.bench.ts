import { takeRightWhile as esToolkitVersion } from 'es-toolkit'
import { takeRightWhile as lodashVersion } from 'lodash-es'
import { takeRightWhile } from 'moderndash'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

import { randomNumberArray, randomStringArray } from '../testData.js'

test('takeRightWhile', async ({ bench }) => {
    const numArrays = Array.from({ length: 1000 }, () => randomNumberArray(50, 0, 100))
    const stringArrays = Array.from({ length: 1000 }, () => randomStringArray(50, 'abcdefg'))

    await bench.compare(
        bench('moderndash', () => {
            for (const array of numArrays)
                consume(takeRightWhile(array, num => num < 20))

            for (const array of stringArrays)
                consume(takeRightWhile(array, str => str.includes('a')))
        }),
        bench('lodash', () => {
            for (const array of numArrays)
                consume(lodashVersion(array, num => num < 20))

            for (const array of stringArrays)
                consume(lodashVersion(array, str => str.includes('a')))
        }),
        bench('es-toolkit', () => {
            for (const array of numArrays)
                consume(esToolkitVersion(array, num => num < 20))

            for (const array of stringArrays)
                consume(esToolkitVersion(array, str => str.includes('a')))
        }),
        timing,
    )
})

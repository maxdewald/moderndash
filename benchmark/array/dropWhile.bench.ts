import { dropWhile as esToolkitVersion } from 'es-toolkit'
import { dropWhile as lodashVersion } from 'lodash-es'
import { dropWhile } from 'moderndash'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

import { randomNumberArray, randomStringArray } from '../testData.js'

test('dropWhile', async ({ bench }) => {
    const numArray = randomNumberArray(200)
    const stringArray = randomStringArray(200)

    await bench.compare(
        bench('moderndash', () => {
            consume(dropWhile(numArray, num => num < 20))
            consume(dropWhile(stringArray, str => str.includes('a')))
        }),
        bench('lodash', () => {
            consume(lodashVersion(numArray, num => num < 20))
            consume(lodashVersion(stringArray, str => str.includes('a')))
        }),
        bench('es-toolkit', () => {
            consume(esToolkitVersion(numArray, num => num < 20))
            consume(esToolkitVersion(stringArray, str => str.includes('a')))
        }),
        timing,
    )
})

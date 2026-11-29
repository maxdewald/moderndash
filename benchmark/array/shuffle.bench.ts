import { shuffle as lodashVersion } from 'lodash-es'
import { shuffle } from 'moderndash'
import { shuffle as radashVersion } from 'radash'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

import { randomNumberArray, randomStringArray } from '../testData.js'

test('shuffle', async ({ bench }) => {
    const strings = randomStringArray(200)
    const numbers = randomNumberArray(200)

    await bench.compare(
        bench('moderndash', () => {
            consume(shuffle(strings))
            consume(shuffle(numbers))
        }),
        bench('lodash', () => {
            consume(lodashVersion(strings))
            consume(lodashVersion(numbers))
        }),
        bench('radash', () => {
            consume(radashVersion(strings))
            consume(radashVersion(numbers))
        }),
        timing,
    )
})

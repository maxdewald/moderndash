import { shuffle as esToolkitVersion } from 'es-toolkit'
import { shuffle as lodashVersion } from 'lodash-es'
import { shuffle } from 'moderndash'
import { shuffle as radashiVersion } from 'radashi'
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
        bench('es-toolkit', () => {
            consume(esToolkitVersion(strings))
            consume(esToolkitVersion(numbers))
        }),
        bench('radashi', () => {
            consume(radashiVersion(strings))
            consume(radashiVersion(numbers))
        }),
        timing,
    )
})

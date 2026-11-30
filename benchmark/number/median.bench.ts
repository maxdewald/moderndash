import { median as esToolkitVersion } from 'es-toolkit'
import { median } from 'moderndash'
import { median as remedaVersion } from 'remeda'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

import { randomNumberArray } from '../testData.js'

test('median', async ({ bench }) => {
    const numbers1 = randomNumberArray(100)
    const numbers2 = randomNumberArray(80)
    const numbers3 = randomNumberArray(60)

    await bench.compare(
        bench('moderndash', () => {
            consume(median(numbers1))
            consume(median(numbers2))
            consume(median(numbers3))
        }),
        bench('remeda', () => {
            consume(remedaVersion(numbers1))
            consume(remedaVersion(numbers2))
            consume(remedaVersion(numbers3))
        }),
        bench('es-toolkit', () => {
            consume(esToolkitVersion(numbers1))
            consume(esToolkitVersion(numbers2))
            consume(esToolkitVersion(numbers3))
        }),
        timing,
    )
})

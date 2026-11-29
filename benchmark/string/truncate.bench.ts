import { truncate as lodashVersion } from 'lodash-es'
import { truncate } from 'moderndash'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

import { randomStringArray } from '../testData.js'

test('truncate', async ({ bench }) => {
    const stringArray = randomStringArray(500)

    await bench.compare(
        bench('moderndash', () => {
            for (const str of stringArray) {
                consume(truncate(str, { length: 8 }))
            }
        }),
        bench('lodash', () => {
            for (const str of stringArray) {
                consume(lodashVersion(str, { length: 8 }))
            }
        }),
        timing,
    )
})

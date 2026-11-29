import { startCase as lodashVersion } from 'lodash-es'
import { titleCase } from 'moderndash'
import { title as radashVersion } from 'radash'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

import { randomStringArray } from '../testData.js'

test('titleCase', async ({ bench }) => {
    const stringArray = randomStringArray(200)

    await bench.compare(
        bench('moderndash', () => {
            for (const str of stringArray) {
                consume(titleCase(str))
            }
        }),
        bench('lodash', () => {
            for (const str of stringArray) {
                consume(lodashVersion(str))
            }
        }),
        bench('radash', () => {
            for (const str of stringArray) {
                consume(radashVersion(str))
            }
        }),
        timing,
    )
})

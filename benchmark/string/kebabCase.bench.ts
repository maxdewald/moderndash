import { kebabCase as lodashVersion } from 'lodash-es'
import { kebabCase } from 'moderndash'
import { dash as radashVersion } from 'radash'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

import { randomStringArray } from '../testData.js'

test('kebabCase', async ({ bench }) => {
    const stringArray = randomStringArray(200)

    await bench.compare(
        bench('moderndash', () => {
            for (const str of stringArray) {
                consume(kebabCase(str))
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

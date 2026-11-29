import { pascalCase } from 'moderndash'
import { pascal as radashVersion } from 'radash'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

import { randomStringArray } from '../testData.js'

test('pascalCase', async ({ bench }) => {
    const stringArray = randomStringArray(200)

    await bench.compare(
        bench('moderndash', () => {
            for (const str of stringArray) {
                consume(pascalCase(str))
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

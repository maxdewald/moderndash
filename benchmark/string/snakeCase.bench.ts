import { snakeCase as esToolkitVersion } from 'es-toolkit'
import { snakeCase } from 'moderndash'
import { snake as radashiVersion } from 'radashi'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

import { randomStringArray } from '../testData.js'

test('snakeCase', async ({ bench }) => {
    const stringArray = randomStringArray(200)

    await bench.compare(
        bench('moderndash', () => {
            for (const str of stringArray) {
                consume(snakeCase(str))
            }
        }),
        bench('radashi', () => {
            for (const str of stringArray) {
                consume(radashiVersion(str))
            }
        }),
        bench('es-toolkit', () => {
            for (const str of stringArray) {
                consume(esToolkitVersion(str))
            }
        }),
        timing,
    )
})

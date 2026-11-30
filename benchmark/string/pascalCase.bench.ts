import { pascalCase as esToolkitVersion } from 'es-toolkit'
import { pascalCase } from 'moderndash'
import { pascal as radashiVersion } from 'radashi'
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

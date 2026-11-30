import { snakeCase as esToolkitVersion } from 'es-toolkit'
import { snakeCase } from 'moderndash'
import { snake as radashiVersion } from 'radashi'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

import { randomStringArray } from '../testData.js'

test('snakeCase', async ({ bench }) => {
    const stringArray = randomStringArray(200)
    const run = (implementation: (value: string) => string) => () => {
        for (const str of stringArray)
            consume(implementation(str))
    }

    await bench.compare(
        bench('moderndash', run(snakeCase)),
        bench('radashi', run(radashiVersion)),
        bench('es-toolkit', run(esToolkitVersion)),
        timing,
    )
})

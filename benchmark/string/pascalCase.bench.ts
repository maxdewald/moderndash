import { pascalCase as esToolkitVersion } from 'es-toolkit'
import { pascalCase } from 'moderndash'
import { pascal as radashiVersion } from 'radashi'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

import { randomStringArray } from '../testData.js'

test('pascalCase', async ({ bench }) => {
    const stringArray = randomStringArray(200)
    const run = (implementation: (value: string) => string) => () => {
        for (const str of stringArray)
            consume(implementation(str))
    }

    await bench.compare(
        bench('moderndash', run(pascalCase)),
        bench('radashi', run(radashiVersion)),
        bench('es-toolkit', run(esToolkitVersion)),
        timing,
    )
})

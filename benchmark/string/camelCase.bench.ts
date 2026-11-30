import { camelCase as esToolkitVersion } from 'es-toolkit'
import { camelCase as lodashVersion } from 'lodash-es'
import { camelCase } from 'moderndash'
import { camel as radashiVersion } from 'radashi'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

import { casePhrases, randomStringArray } from '../testData.js'

test.for([
    [
        'camelCase',
        randomStringArray(200),
    ],
    ['camelCase: phrases and accented text', casePhrases],
] as const)('%s', async ([, strings], { bench }) => {
    const run = (implementation: (value: string) => string) => () => {
        for (const str of strings)
            consume(implementation(str))
    }

    await bench.compare(
        bench('moderndash', run(camelCase)),
        bench('lodash', run(lodashVersion)),
        bench('es-toolkit', run(esToolkitVersion)),
        bench('radashi', run(radashiVersion)),
        timing,
    )
})

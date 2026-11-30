import { kebabCase as esToolkitVersion } from 'es-toolkit'
import { kebabCase as lodashVersion } from 'lodash-es'
import { kebabCase } from 'moderndash'
import { dash as radashiVersion } from 'radashi'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

import { casePhrases, randomStringArray } from '../testData.js'

test.for([
    [
        'kebabCase',
        randomStringArray(200),
    ],
    ['kebabCase: phrases and accented text', casePhrases],
] as const)('%s', async ([, strings], { bench }) => {
    const run = (implementation: (value: string) => string) => () => {
        for (const str of strings)
            consume(implementation(str))
    }

    await bench.compare(
        bench('moderndash', run(kebabCase)),
        bench('lodash', run(lodashVersion)),
        bench('es-toolkit', run(esToolkitVersion)),
        bench('radashi', run(radashiVersion)),
        timing,
    )
})

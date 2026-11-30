import { startCase as esToolkitVersion } from 'es-toolkit'
import { startCase as lodashVersion } from 'lodash-es'
import { titleCase } from 'moderndash'
import { title as radashiVersion } from 'radashi'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

import { casePhrases, randomStringArray } from '../testData.js'

test.for([
    [
        'titleCase',
        randomStringArray(200),
    ],
    ['titleCase: phrases and accented text', casePhrases],
] as const)('%s', async ([, strings], { bench }) => {
    const run = (implementation: (value: string) => string) => () => {
        for (const str of strings)
            consume(implementation(str))
    }

    await bench.compare(
        bench('moderndash', run(titleCase)),
        bench('lodash', run(lodashVersion)),
        bench('es-toolkit', run(esToolkitVersion)),
        bench('radashi', run(radashiVersion)),
        timing,
    )
})

import { startCase as lodashVersion } from 'lodash-es'
import { titleCase } from 'moderndash'
import { title as radashVersion } from 'radash'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

import { accentedPhrases, casePhrases, randomStringArray } from '../testData.js'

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

test('titleCase: phrases and accented text', async ({ bench }) => {
    const strings = [
        ...casePhrases,
        ...accentedPhrases,
    ]
    const run = (implementation: (value: string) => string) => () => {
        for (const str of strings)
            consume(implementation(str))
    }

    await bench.compare(
        bench('moderndash', run(titleCase)),
        bench('lodash', run(lodashVersion)),
        bench('radash', run(radashVersion)),
        timing,
    )
})

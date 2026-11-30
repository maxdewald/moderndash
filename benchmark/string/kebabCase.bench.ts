import { kebabCase as lodashVersion } from 'lodash-es'
import { kebabCase } from 'moderndash'
import { dash as radashVersion } from 'radash'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

import { accentedPhrases, casePhrases, randomStringArray } from '../testData.js'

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

test('kebabCase: phrases and accented text', async ({ bench }) => {
    const strings = [
        ...casePhrases,
        ...accentedPhrases,
    ]
    const run = (implementation: (value: string) => string) => () => {
        for (const str of strings)
            consume(implementation(str))
    }

    await bench.compare(
        bench('moderndash', run(kebabCase)),
        bench('lodash', run(lodashVersion)),
        bench('radash', run(radashVersion)),
        timing,
    )
})

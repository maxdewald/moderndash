import { groupBy as lodashVersion } from 'lodash-es'
import { group } from 'moderndash'
import { group as radashVersion } from 'radash'
import { groupBy as remedaVersion } from 'remeda'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

import { randomNumberArray, randomStringArray } from '../testData.js'

test('group', async ({ bench }) => {
    const strArray = randomStringArray(100)
    const numArray = randomNumberArray(100)

    await bench.compare(
        bench('moderndash', () => {
            consume(group(strArray, elem => elem.length))
            consume(group(numArray, elem => elem % 2))
        }),
        bench('lodash', () => {
            consume(lodashVersion(strArray, elem => elem.length))
            consume(lodashVersion(numArray, elem => elem % 2))
        }),
        bench('radash', () => {
            consume(radashVersion(strArray, elem => elem.length))
            consume(radashVersion(numArray, elem => elem % 2))
        }),
        bench('remeda', () => {
            consume(remedaVersion(strArray, elem => elem.length))
            consume(remedaVersion(numArray, elem => elem % 2))
        }),
        timing,
    )
})

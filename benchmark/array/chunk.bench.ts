import { chunk as chunkLodash } from 'lodash-es'
import { chunk } from 'moderndash'
import { cluster as chunkRadash } from 'radash'
import { chunk as chunkRemeda } from 'remeda'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

import { randomNumberArray, randomObjectArray, randomStringArray } from '../testData.js'

test('chunk', async ({ bench }) => {
    const strArray = randomStringArray(100)
    const numArray = randomNumberArray(100)
    const objArray = randomObjectArray(20)

    const run = (implementation: (items: unknown[], size: number) => unknown) => () => {
        for (let iteration = 0; iteration < 10; iteration++) {
            consume(implementation(strArray, 5))
            consume(implementation(numArray, 5))
            consume(implementation(objArray, 5))
        }
    }

    await bench.compare(
        bench('moderndash', run(chunk)),
        bench('lodash', run(chunkLodash)),
        bench('radash', run(chunkRadash)),
        bench('remeda', run(chunkRemeda)),
        timing,
    )
})

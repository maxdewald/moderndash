import { hash } from 'moderndash'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

import { randomObjectArray } from '../testData.js'

test('hash', async ({ bench }) => {
    const objArr = randomObjectArray(20)

    await bench('moderndash', async () => {
        for (const obj of objArr) {
            consume(await hash(obj))
        }
    }).run(timing)
})

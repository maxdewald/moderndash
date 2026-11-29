import { move } from 'moderndash'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'
import { randomNumberArray } from '../testData.js'

test('move', async ({ bench }) => {
    const original = Array.from({ length: 10000 }, (_, index) => index + 1)
    const targets = randomNumberArray(100, 0, original.length - 1)
    let array = [...original]

    await bench('moderndash', {
        beforeEach() {
            array = [...original]
        },
    }, () => {
        for (let index = 0; index < targets.length; index++)
            consume(move(array, index, targets[index]))
    }).run(timing)
})

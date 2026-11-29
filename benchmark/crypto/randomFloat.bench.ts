import { randomFloat } from 'moderndash'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

test('randomFloat: cryptographically secure', async ({ bench }) => {
    await bench('moderndash', () => {
        for (let index = 0; index < 64; index++)
            consume(randomFloat(0, 1))
    }).run(timing)
})

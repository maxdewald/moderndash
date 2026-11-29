import { randomInt } from 'moderndash'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

test('randomInt: cryptographically secure', async ({ bench }) => {
    await bench('moderndash', () => {
        for (let upper = 1; upper <= 64; upper++)
            consume(randomInt(0, upper))
    }).run(timing)
})

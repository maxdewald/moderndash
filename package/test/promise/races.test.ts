import { races } from '@promise/races.js'

import { expect, test } from 'vitest'

function delayedPromise(delay: number) {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve(delay)
        }, delay)
    })
}

test('resolve the first 2 promises', async () => {
    const result = await races(2, delayedPromise(20), delayedPromise(40), delayedPromise(60))
    expect(result).toEqual([20, 40])
})

test('handle higher waitFor then promises', async () => {
    const result = await races(2, delayedPromise(20))
    expect(result).toEqual([20])
})

test('rejected promise', async () => {
    const rejectedPromise = new Promise((_resolve, reject) => {
        setTimeout(reject, 20, 'rejected')
    })
    await expect(races(2, delayedPromise(20), rejectedPromise, delayedPromise(60))).rejects.toBe('rejected')
})

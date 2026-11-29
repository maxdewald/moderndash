import { countBy as lodashVersion } from 'lodash-es'
import { count } from 'moderndash'
import { counting as radashVersion } from 'radash'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'
import { fixtureInt, fixtureString } from '../testData.js'

const arraySize = 10000
function getRandomArray() {
    return Array.from({ length: arraySize }, () => ({
        a: fixtureString(3),
        b: fixtureInt(1, 3),
    }))
}

test('count', async ({ bench }) => {
    const arr = getRandomArray()

    await bench.compare(
        bench('moderndash', () => {
            consume(count(arr, elem => elem.b))
            consume(count(arr, elem => elem.a + elem.b.toString()))
        }),
        bench('lodash', () => {
            consume(lodashVersion(arr, elem => elem.b))
            consume(lodashVersion(arr, elem => elem.a + elem.b.toString()))
        }),
        bench('radash', () => {
            consume(radashVersion(arr, elem => elem.b))
            consume(radashVersion(arr, elem => elem.a + elem.b.toString()))
        }),
        timing,
    )
})

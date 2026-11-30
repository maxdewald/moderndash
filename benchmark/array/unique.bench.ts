import { uniq as uniqEsToolkit, uniqWith as uniqWithEsToolkit } from 'es-toolkit'
import { uniq as uniqLodash, uniqWith as uniqWithLodash } from 'lodash-es'
import { unique } from 'moderndash'
import { unique as uniqueRadashi } from 'radashi'
import { uniq as uniqRambda, uniqWith as uniqWithRambda } from 'rambda'
import { unique as uniqRemeda, uniqueWith as uniqWithRemeda } from 'remeda'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

import { randomNumberArray, randomStringArray } from '../testData.js'

const arraySize = 1000

test('unique', async ({ bench }) => {
    const strings = randomStringArray(arraySize, 'ab')
    const numbers = randomNumberArray(arraySize, 1, 50)

    await bench.compare(
        bench('moderndash', () => {
            consume(unique(strings))
            consume(unique(numbers))
        }),
        bench('lodash', () => {
            consume(uniqLodash(strings))
            consume(uniqLodash(numbers))
        }),
        bench('es-toolkit', () => {
            consume(uniqEsToolkit(strings))
            consume(uniqEsToolkit(numbers))
        }),
        bench('rambda', () => {
            consume(uniqRambda(strings))
            consume(uniqRambda(numbers))
        }),
        bench('radashi', () => {
            consume(uniqueRadashi(strings))
            consume(uniqueRadashi(numbers))
        }),
        bench('remeda', () => {
            consume(uniqRemeda(strings))
            consume(uniqRemeda(numbers))
        }),
        timing,
    )
})

const customCompareFn = (a: string | number, b: string | number) => a === b

test('unique with custom compare function', async ({ bench }) => {
    const strings = randomStringArray(arraySize, 'ab')
    const numbers = randomNumberArray(arraySize, 1, 50)

    await bench.compare(
        bench('moderndash', () => {
            consume(unique(strings, customCompareFn))
            consume(unique(numbers, customCompareFn))
        }),
        bench('lodash', () => {
            consume(uniqWithLodash(strings, customCompareFn))
            consume(uniqWithLodash(numbers, customCompareFn))
        }),
        bench('es-toolkit', () => {
            consume(uniqWithEsToolkit(strings, customCompareFn))
            consume(uniqWithEsToolkit(numbers, customCompareFn))
        }),
        bench('remeda', () => {
            consume(uniqWithRemeda(strings, customCompareFn))
            consume(uniqWithRemeda(numbers, customCompareFn))
        }),
        bench('rambda', () => {
            consume(uniqWithRambda(customCompareFn)(strings))
            consume(uniqWithRambda(customCompareFn)(numbers))
        }),
        timing,
    )
})

import { intersection as esToolkitVersion, intersectionWith as esToolkitVersionWith } from 'es-toolkit'
import { intersection as lodashVersion, intersectionWith as lodashVersionWith } from 'lodash-es'
import { intersection } from 'moderndash'
import { intersection as remedaVersion } from 'remeda'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

import { randomNumberArray, randomStringArray } from '../testData.js'

const arraySize = 100

test('intersection', async ({ bench }) => {
    const numberArrays = Array.from({ length: arraySize + 1 }, () => randomNumberArray(arraySize, 0, 50))
    const stringArrays = Array.from({ length: arraySize + 1 }, () => randomStringArray(arraySize))

    await bench.compare(
        bench('moderndash', () => {
            for (let i = 0; i < arraySize; i++) {
                consume(intersection(numberArrays[i], numberArrays[i + 1]))
                consume(intersection(stringArrays[i], stringArrays[i + 1]))
            }
        }),
        bench('lodash', () => {
            for (let i = 0; i < arraySize; i++) {
                consume(lodashVersion(numberArrays[i], numberArrays[i + 1]))
                consume(lodashVersion(stringArrays[i], stringArrays[i + 1]))
            }
        }),
        bench('es-toolkit', () => {
            for (let i = 0; i < arraySize; i++) {
                consume(esToolkitVersion(numberArrays[i], numberArrays[i + 1]))
                consume(esToolkitVersion(stringArrays[i], stringArrays[i + 1]))
            }
        }),
        bench('remeda', () => {
            for (let i = 0; i < arraySize; i++) {
                consume(remedaVersion(numberArrays[i], numberArrays[i + 1]))
                consume(remedaVersion(stringArrays[i], stringArrays[i + 1]))
            }
        }),
        timing,
    )
})

test('intersectionWith', async ({ bench }) => {
    const numberArrays = Array.from({ length: arraySize + 1 }, () => randomNumberArray(arraySize, 0, 50))
    const stringArrays = Array.from({ length: arraySize + 1 }, () => randomStringArray(arraySize))

    await bench.compare(
        bench('moderndash', () => {
            for (let i = 0; i < arraySize; i++) {
                consume(intersection(numberArrays[i], numberArrays[i + 1], (a, b) => a - b === 0))
                consume(intersection(stringArrays[i], stringArrays[i + 1], (a, b) => a.replace('a', '') === b.replace('a', 'b')))
            }
        }),
        bench('lodash', () => {
            for (let i = 0; i < arraySize; i++) {
                consume(lodashVersionWith(numberArrays[i], numberArrays[i + 1], (a, b) => a - b === 0))
                consume(lodashVersionWith(stringArrays[i], stringArrays[i + 1], (a, b) => a.replace('a', '') === b.replace('a', 'b')))
            }
        }),
        bench('es-toolkit', () => {
            for (let i = 0; i < arraySize; i++) {
                consume(esToolkitVersionWith(numberArrays[i], numberArrays[i + 1], (a, b) => a - b === 0))
                consume(esToolkitVersionWith(stringArrays[i], stringArrays[i + 1], (a, b) => a.replace('a', '') === b.replace('a', 'b')))
            }
        }),
        timing,
    )
})

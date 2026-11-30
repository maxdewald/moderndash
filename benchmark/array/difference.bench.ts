import { difference as esToolkitVersion, differenceWith as esToolkitVersionWith } from 'es-toolkit'
import { difference as lodashVersion, differenceWith as lodashVersionWith } from 'lodash-es'
import { difference } from 'moderndash'
import { diff as radashiVersion } from 'radashi'
import { difference as remedaVersion, differenceWith as remedaVersionWith } from 'remeda'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

import { randomNumberArray, randomStringArray } from '../testData.js'

const size = 100

const arrays1 = Array.from({ length: size }, () => randomNumberArray(50, 0, 50))
const arrays2 = Array.from({ length: size }, () => randomNumberArray(50, 0, 50))
const arrays3 = Array.from({ length: size }, () => randomNumberArray(50, 0, 50))
const arrays4 = Array.from({ length: size }, () => randomNumberArray(50, 0, 50))

const strArray1 = Array.from({ length: size }, () => randomStringArray(50))
const strArray2 = Array.from({ length: size }, () => randomStringArray(50))

test('difference', async ({ bench }) => {
    await bench.compare(
        bench('moderndash', () => {
            for (let i = 0; i < arrays1.length; i++) {
                consume(difference(arrays1[i], arrays2[i]))
                consume(difference(strArray1[i], strArray2[i]))
            }
        }),
        bench('lodash', () => {
            for (let i = 0; i < arrays1.length; i++) {
                consume(lodashVersion(arrays1[i], arrays2[i]))
                consume(lodashVersion(strArray1[i], strArray2[i]))
            }
        }),
        bench('es-toolkit', () => {
            for (let i = 0; i < arrays1.length; i++) {
                consume(esToolkitVersion(arrays1[i], arrays2[i]))
                consume(esToolkitVersion(strArray1[i], strArray2[i]))
            }
        }),
        bench('radashi', () => {
            for (let i = 0; i < arrays1.length; i++) {
                consume(radashiVersion(arrays1[i], arrays2[i]))
                consume(radashiVersion(strArray1[i], strArray2[i]))
            }
        }),
        bench('remeda', () => {
            for (let i = 0; i < arrays1.length; i++) {
                consume(remedaVersion(arrays1[i], arrays2[i]))
                consume(remedaVersion(strArray1[i], strArray2[i]))
            }
        }),
        timing,
    )
})

test('difference 4 arrays', async ({ bench }) => {
    await bench.compare(
        bench('moderndash', () => {
            for (let i = 0; i < arrays1.length; i++) {
                consume(difference(arrays1[i], arrays2[i], arrays3[i], arrays4[i]))
            }
        }),
        bench('lodash', () => {
            for (let i = 0; i < arrays1.length; i++) {
                consume(lodashVersion(arrays1[i], arrays2[i], arrays3[i], arrays4[i]))
            }
        }),
        timing,
    )
})

test('difference compareFn', async ({ bench }) => {
    await bench.compare(
        bench('moderndash', () => {
            for (let i = 0; i < arrays1.length; i++) {
                consume(difference(arrays1[i], arrays2[i], (a, b) => a - 1 === b))
            }
        }),
        bench('lodash', () => {
            for (let i = 0; i < arrays1.length; i++) {
                consume(lodashVersionWith(arrays1[i], arrays2[i], (a, b) => a - 1 === b))
            }
        }),
        bench('es-toolkit', () => {
            for (let i = 0; i < arrays1.length; i++) {
                consume(esToolkitVersionWith(arrays1[i], arrays2[i], (a, b) => a - 1 === b))
            }
        }),
        bench('remeda', () => {
            for (let i = 0; i < arrays1.length; i++) {
                consume(remedaVersionWith(arrays1[i], arrays2[i], (a, b) => a - 1 === b))
            }
        }),
        timing,
    )
})

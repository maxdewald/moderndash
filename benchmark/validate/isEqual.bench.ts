import { isEqual as equalEsToolkit } from 'es-toolkit'
import { isEqual as equalLodash } from 'lodash-es'
import { isEqual } from 'moderndash'
import { isEqual as equalRadashi } from 'radashi'
import { isDeepEqual as equalRemeda } from 'remeda'
import { expect, test } from 'vitest'
import { consume, timing } from '../harness.js'
import { apiResponse } from '../testData.js'

function runCases(cases: readonly (readonly [unknown, unknown, boolean])[], implementation: (left: unknown, right: unknown) => boolean) {
    for (const [left, right, expected] of cases)
        expect(implementation(left, right)).toBe(expected)

    return () => {
        for (const [left, right] of cases)
            consume(implementation(left, right))
    }
}

test('isEqual', async ({ bench }) => {
    const object = {
        a: 1,
        b: 2,
        c: 3,
        d: [1, 2, 3],
    }
    const complex = {
        ...object,
        e: /abc/,
        f: {
            x: [1, 2],
        },
        g: new Date(1),
    }
    const cases = [
        [
            object,
            {
                ...object,
                d: [1, 2, 4],
            },
            false,
        ],
        [
            object,
            structuredClone(object),
            true,
        ],
        [
            complex,
            {
                ...structuredClone(complex),
                g: new Date(3),
            },
            false,
        ],
        [
            complex,
            structuredClone(complex),
            true,
        ],
    ] as const

    await bench.compare(
        bench('moderndash', runCases(cases, isEqual)),
        bench('lodash', runCases(cases, equalLodash)),
        bench('es-toolkit', runCases(cases, equalEsToolkit)),
        bench('radashi', runCases(cases, equalRadashi)),
        bench('remeda', runCases(cases, equalRemeda)),
        timing,
    )
})

test('isEqual: maps and sets', async ({ bench }) => {
    const values = Array.from({ length: 16 }, (_, index) => ({
        items: [index],
    }))
    const map = new Map(values.map((value, index) => [index, value]))
    const set = new Set(values)
    const equalMap = new Map(structuredClone([...map]).reverse())
    const equalSet = new Set(structuredClone(values).reverse())
    const cases = [
        [map, equalMap, true],
        [
            map,
            new Map(equalMap).set(values.length - 1, {
                items: [-1],
            }),
            false,
        ],
        [set, equalSet, true],
        [
            set,
            new Set([
                ...structuredClone(values.slice(0, -1)),
                {
                    items: [-1],
                },
            ]),
            false,
        ],
    ] as const

    await bench.compare(
        bench('moderndash', runCases(cases, isEqual)),
        bench('lodash', runCases(cases, equalLodash)),
        bench('es-toolkit', runCases(cases, equalEsToolkit)),
        bench('remeda', runCases(cases, equalRemeda)),
        timing,
    )
})

test('isEqual: API responses', async ({ bench }) => {
    const response = apiResponse(50)
    const lastDiffers = structuredClone(response)
    lastDiffers[49]!.address.city = 'changed'
    const firstDiffers = structuredClone(response)
    firstDiffers[0]!.id = -1
    const cases = [
        [
            response,
            structuredClone(response),
            true,
        ],
        [response, lastDiffers, false],
        [response, firstDiffers, false],
    ] as const

    await bench.compare(
        bench('moderndash', runCases(cases, isEqual)),
        bench('lodash', runCases(cases, equalLodash)),
        bench('es-toolkit', runCases(cases, equalEsToolkit)),
        bench('radashi', runCases(cases, equalRadashi)),
        bench('remeda', runCases(cases, equalRemeda)),
        timing,
    )
})

test('isEqual: flat objects and primitives', async ({ bench }) => {
    const props = {
        id: 1,
        label: 'Save',
        disabled: false,
        size: 'md',
        variant: 'primary',
        onClick: null,
    }
    const cases = [
        [
            props,
            { ...props },
            true,
        ],
        [
            props,
            { ...props, disabled: true },
            false,
        ],
        [
            props,
            Object.fromEntries(Object.entries(props).reverse()),
            true,
        ],
        [1, 1, true],
        ['a', 'b', false],
        [Number.NaN, Number.NaN, true],
        [
            [1, 2, 3],
            [1, 2, 3],
            true,
        ],
    ] as const

    await bench.compare(
        bench('moderndash', runCases(cases, isEqual)),
        bench('lodash', runCases(cases, equalLodash)),
        bench('remeda', runCases(cases, equalRemeda)),
        timing,
    )
})

test('isEqual: large arrays', async ({ bench }) => {
    const numbers = Array.from({ length: 2000 }, (_, index) => index * 7)
    const floats = new Float64Array(numbers)
    const cases = [
        [
            numbers,
            [...numbers],
            true,
        ],
        [
            floats,
            floats.slice(),
            true,
        ],
    ] as const

    await bench.compare(
        bench('moderndash', runCases(cases, isEqual)),
        bench('lodash', runCases(cases, equalLodash)),
        bench('remeda', runCases(cases, equalRemeda)),
        timing,
    )
})

import { isEqual as equalLodash } from 'lodash-es'
import { isEqual } from 'moderndash'
import { isEqual as equalRadash } from 'radash'
import { isDeepEqual as equalRemeda } from 'remeda'
import { expect, test } from 'vitest'
import { consume, timing } from '../harness.js'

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
        bench('radash', runCases(cases, equalRadash)),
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
        bench('remeda', runCases(cases, equalRemeda)),
        timing,
    )
})

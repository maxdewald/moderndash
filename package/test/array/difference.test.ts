import { difference } from '@array/difference'

test('return the difference between two arrays', () => {
    const array1 = [1, undefined, null, NaN, 3, 4, 5]
    const array2 = [2, 4, undefined, NaN, null, 8]
    const result = difference(array1, array2)
    expect(result).toEqual([1, 3, 5])
})

test('return match based on input function', () => {
    expect(difference([2.1, 1.2], [2.3, 3.4], [99], (a, b) => Math.floor(a) === Math.floor(b))).toEqual([1.2])
})

test('return an array containing the elements that are present in the first array but not in the other arrays', () => {
    const array1 = [1, 2, 3, 4]
    const array2 = [2, 3, 5, 6]
    const array3 = [3, 4, 5, 6]

    const diff = difference(array1, array2, array3)
    expect(diff).toEqual([1])
})

test('return an empty array if no elements are present in the first array but not in the other arrays', () => {
    const array1 = [1, 2, 3, 4]
    const array2 = [1, 2]
    const array3 = [3, 4]

    const diff = difference(array1, array2, array3)
    expect(diff).toEqual([])
})

test('return the first array if no elements are present in the other arrays', () => {
    const array1 = [1, 2, 3, 4]
    const array2: number[] = []

    const diff = difference(array1, array2)
    expect(diff).toEqual(array1)
})

test('use SameValueZero on the small and the Set path', () => {
    expect(difference([1, Number.NaN, -0, 2], [Number.NaN, 0])).toEqual([1, 2])
    expect(difference([1, Number.NaN, -0, 2], [Number.NaN], [0])).toEqual([1, 2])
})

test('return the same result for small and large arrays', () => {
    const large = Array.from({ length: 20 }, (_, index) => index * 2)
    expect(difference([1, 2, 3, 4], large)).toEqual([1, 3])
    expect(difference(Array.from({ length: 10 }, (_, index) => index), large)).toEqual([1, 3, 5, 7, 9])
})

test('not mutate the input arrays', () => {
    const first = [1, 2, 3]
    const other = [2]
    difference(first, other, (a, b) => a === b)
    expect(first).toEqual([1, 2, 3])
    expect(other).toEqual([2])
})

test('can deal with different types', () => {
    const diff = difference([
        { id: 1 },
        { id: 2 },
    ], [1], (a, b) => a.id === b)
    expect(diff).toEqual([
        { id: 2 },
    ])
})

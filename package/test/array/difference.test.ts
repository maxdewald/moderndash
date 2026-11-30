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

test('use SameValueZero for small and large inputs', () => {
    expect(difference([1, Number.NaN, -0, 2], [Number.NaN, 0])).toEqual([1, 2])

    const large = Array.from({ length: 40 }, (_, i) => i)
    expect(difference([
        ...large,
        Number.NaN,
        -0,
        1.5,
        -1,
        70_000,
    ], large.slice(1), [Number.NaN, 0])).toEqual([1.5, -1, 70_000])
})

test('fall back when the other arrays are not small integers', () => {
    const others = [
        ...Array.from({ length: 20 }, (_, i) => i),
        'a',
        1.5,
        -2,
    ]
    expect(difference([0, 1.5, -2, 'a', 'b', 25, undefined], others)).toEqual(['b', 25, undefined])
    expect(difference(['a', 'b', 1, 30], Array.from({ length: 20 }, (_, i) => String(i)), ['a'])).toEqual(['b', 1, 30])
})

test('skip holes like filter and keep duplicates', () => {
    // eslint-disable-next-line no-sparse-arrays
    const sparse = [1, , 2, 2, undefined]
    expect(difference(sparse, [])).toEqual([1, 2, 2, undefined])
    expect(difference(sparse, [1])).toEqual([2, 2, undefined])

    const largeSparse = Array.from({ length: 200 }, (_, i) => `v${i}`)
    delete largeSparse[5]
    const others = Array.from({ length: 20 }, (_, i) => `v${i}`)
    expect(difference(largeSparse, others)).toEqual(largeSparse.slice(20))
})

test('not mutate the input arrays', () => {
    const first = [1, 2, 3]
    const other = [2]
    const compare = (a: number, b: number) => a === b
    difference(first, other, compare)
    difference(first, other)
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

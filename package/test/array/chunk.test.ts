import { chunk } from '@array/chunk'

const array = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

test('chunk an array', () => {
    expect(chunk(array, 2)).toEqual([
        [1, 2],
        [3, 4],
        [5, 6],
        [7, 8],
        [9, 10],
    ])
})

test('return the last chunk as remaining elements', () => {
    expect(chunk(array, 3)).toEqual([
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9],
        [10],
    ])
})

test('coerce `size` to an integer', () => {
    expect(chunk(array, array.length / 4)).toEqual([
        [1, 2],
        [3, 4],
        [5, 6],
        [7, 8],
        [9, 10],
    ])
})

test('chunk with sizes larger than the copy threshold', () => {
    const large = Array.from({ length: 50 }, (_, index) => index)
    expect(chunk(large, 20)).toEqual([
        large.slice(0, 20),
        large.slice(20, 40),
        large.slice(40),
    ])
    expect(chunk(large, 100)).toEqual([large])
})

test('empty array on negative size', () => {
    expect(chunk(array, -1)).toEqual([])
})

test('empty array', () => {
    expect(chunk([], 2)).toEqual([])
})

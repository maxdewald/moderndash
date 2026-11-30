/**
 * Creates an array of elements split into groups the length of size. If array can't be split evenly, the final chunk will be the remaining elements.
 *
 * @example
 * chunk(['a', 'b', 'c', 'd'], 2)
 * // => [['a', 'b'], ['c', 'd']]
 *
 * chunk(['a', 'b', 'c', 'd'], 3)
 * // => [['a', 'b', 'c'], ['d']]
 * @param chunkSize The length of each chunk
 * @param array The array to chunk
 * @template TElem The type of the array elements
 * @returns Returns the new array of chunks
 */

export function chunk<TElem>(array: readonly TElem[], chunkSize: number): TElem[][] {
    const length = array.length
    const intSize = Math.trunc(chunkSize)

    if (length === 0 || intSize < 1)
        return []

    if (intSize >= length) {
        return [
            array.slice(),
        ]
    }

    const chunkCount = Math.ceil(length / intSize)
    const result = new Array(chunkCount) as TElem[][]

    // `slice` has a fixed per-call cost but copies natively, so it only wins for larger chunks.
    if (intSize > 16) {
        for (let chunkIndex = 0, index = 0; chunkIndex < chunkCount; chunkIndex++, index += intSize)
            result[chunkIndex] = array.slice(index, index + intSize)
        return result
    }

    let index = 0
    for (let chunkIndex = 0; chunkIndex < chunkCount; chunkIndex++) {
        const currentSize = index + intSize < length
            ? intSize
            : length - index
        const currentChunk = new Array(currentSize) as TElem[]
        for (let elemIndex = 0; elemIndex < currentSize; elemIndex++)
            currentChunk[elemIndex] = array[index++]
        result[chunkIndex] = currentChunk
    }

    return result
}

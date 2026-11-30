import type { CompareFunction } from '@helpers/ArrayTypeUtils.js'
import type { ArrayMinLength } from '@type/ArrayMinLength.js'

/**
 * Create a new array with values from the first array that are not present in the other arrays.
 * Optionally, use a compare function to determine the comparison of elements (default is `===`).
 *
 * **Consider using the native [Set.prototype.difference()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set/difference) function instead.**
 *
 * @example
 * difference([2, 1], [2, 3], [6])
 * // => [1]
 *
 * // ---- Custom compare function ----
 * const compareByFloor = (a, b) => Math.floor(a) === Math.floor(b);
 * difference([1.2, 3.1], [1.3, 2.4], compareByFloor)
 * // => [3.1]
 *
 * // ---- Only compare by id ----
 * const arr1 = [{ id: 1, name: 'Yeet' }, { id: 3, name: 'John' }];
 * const arr2 = [{ id: 3, name: 'Carl' }, { id: 4, name: 'Max' }];
 *
 * difference(arr1, arr2, (a, b) => a.id === b.id)
 * // => [{ id: 1, name: 'Yeet' }]
 *
 * @param arraysOrCompareFn Two or more arrays with an optional compare function at the end
 * @template TElem The type of the array elements
 * @template TArrays The type of the arrays provided
 * @returns Returns a new array of filtered values
 */
export function difference<TElem>(...arraysOrCompareFn: ArrayMinLength<TElem[], 2>): TElem[]
export function difference<TArrays extends ArrayMinLength<unknown[], 2>>(...arraysOrCompareFn: [...TArrays, CompareFunction<TArrays>]): TArrays[0]
// The `= []` default only makes this signature compatible with the variadic overloads.
export function difference(first: unknown[] = [], ...others: unknown[]): unknown[] {
    const arrays = others as unknown[][]
    const last = others.at(-1)
    if (typeof last === 'function') {
        arrays.pop()
        const result: unknown[] = []
        for (const value of first) {
            if (!matchesAny(arrays, value, last as (a: unknown, b: unknown) => boolean))
                result.push(value)
        }
        return result
    }

    let total = 0
    for (const other of arrays)
        total += other.length
    if (total === 0) {
        const result: unknown[] = []
        first.forEach(value => result.push(value))
        return result
    }

    // Scanning a few values is cheaper than building a Set.
    if (total <= 16 || first.length <= 8) {
        const other = arrays[0]
        return arrays.length === 1
            ? first.filter(value => !other.includes(value))
            : first.filter(value => !arrays.some(array => array.includes(value)))
    }

    const table = typeof arrays[0][0] === 'number' && smallIntegerTable(arrays, total)
    const set = table
        ? undefined
        : new Set(arrays[0])
    if (set) {
        for (let k = 1; k < arrays.length; k++) {
            for (const value of arrays[k])
                set.add(value)
        }
    }

    // Writing into a pre-sized array beats `filter` and `push` for large inputs.
    // eslint-disable-next-line unicorn/no-new-array
    const result = new Array<unknown>(first.length)
    let kept = 0
    for (let i = 0; i < first.length; i++) {
        const value = first[i]
        const excluded = table
            ? typeof value === 'number' && table[value] === 1
            : set!.has(value)
        // Skip holes like `filter` does.
        if (!excluded && (value !== undefined || i in first))
            result[kept++] = value
    }
    result.length = kept
    return result
}

function matchesAny(arrays: unknown[][], value: unknown, compare: (a: unknown, b: unknown) => boolean): boolean {
    for (const other of arrays) {
        for (let j = 0; j < other.length; j++) {
            if (compare(value, other[j]))
                return true
        }
    }
    return false
}

// A byte table is much faster than a Set for small non-negative integers like ids or indexes.
// Returns undefined as soon as a value doesn't fit, so other inputs fall back to a Set.
function smallIntegerTable(arrays: unknown[][], total: number): Uint8Array | undefined {
    const size = total < 256
        ? 64
        : Math.min(total * 4, 65_536)
    const table = new Uint8Array(size)
    for (const other of arrays) {
        for (const value of other) {
            if (typeof value !== 'number' || value !== (value >>> 0) || value >= size)
                return
            table[value] = 1
        }
    }
    return table
}

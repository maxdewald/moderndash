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
export function difference(...arraysOrCompareFn: unknown[]): unknown[] {
    let end = arraysOrCompareFn.length
    const last = arraysOrCompareFn[end - 1]
    const first = arraysOrCompareFn[0] as unknown[]
    const length = first.length
    const result: unknown[] = []

    if (typeof last === 'function') {
        end--
        for (let i = 0; i < length; i++) {
            const element = first[i]
            if (!matchesAny(arraysOrCompareFn, end, element, last as (a: unknown, b: unknown) => boolean))
                result.push(element)
        }
        return result
    }

    if (length === 0)
        return result

    let otherTotal = 0
    for (let k = 1; k < end; k++)
        otherTotal += (arraysOrCompareFn[k] as unknown[]).length

    // Like `filter`, holes in the first array are skipped (`i in first` is only checked for `undefined`).
    if (otherTotal === 0) {
        for (let i = 0; i < length; i++) {
            const element = first[i]
            if (element !== undefined || i in first)
                result.push(element)
        }
        return result
    }

    // Scanning a few values is cheaper than building a Set.
    if (otherTotal <= 16 || length <= 8) {
        for (let i = 0; i < length; i++) {
            const element = first[i]
            if (!includedInAny(arraysOrCompareFn, end, element) && (element !== undefined || i in first))
                result.push(element)
        }
        return result
    }

    const excluded = smallIntegerTable(arraysOrCompareFn, end, otherTotal)
    if (excluded) {
        for (let i = 0; i < length; i++) {
            const element = first[i]
            if (typeof element !== 'number' || excluded[element] !== 1) {
                if (element !== undefined || i in first)
                    result.push(element)
            }
        }
        return result
    }

    const set = new Set(arraysOrCompareFn[1] as unknown[])
    for (let k = 2; k < end; k++) {
        const other = arraysOrCompareFn[k] as unknown[]
        for (let j = 0, otherLength = other.length; j < otherLength; j++)
            set.add(other[j])
    }
    if (length < 128) {
        for (let i = 0; i < length; i++) {
            const element = first[i]
            if (!set.has(element) && (element !== undefined || i in first))
                result.push(element)
        }
        return result
    }

    // Writing into a pre-sized array beats growing it with `push` for large inputs.
    // `Array.from({ length })` would fill it first, which is several times slower.
    // eslint-disable-next-line unicorn/no-new-array
    const kept: unknown[] = new Array(length)
    let keptLength = 0
    for (let i = 0; i < length; i++) {
        const element = first[i]
        if (!set.has(element) && (element !== undefined || i in first))
            kept[keptLength++] = element
    }
    kept.length = keptLength
    return kept
}

function matchesAny(arrays: unknown[], end: number, element: unknown, compare: (a: unknown, b: unknown) => boolean): boolean {
    for (let k = 1; k < end; k++) {
        const other = arrays[k] as unknown[]
        for (let j = 0, otherLength = other.length; j < otherLength; j++) {
            if (compare(element, other[j]))
                return true
        }
    }
    return false
}

function includedInAny(arrays: unknown[], end: number, element: unknown): boolean {
    for (let k = 1; k < end; k++) {
        if ((arrays[k] as unknown[]).includes(element))
            return true
    }
    return false
}

// A byte table is much faster than a Set for small non-negative integers like ids or indexes.
// Returns undefined as soon as a value doesn't fit, so other inputs fall back to a Set.
function smallIntegerTable(arrays: unknown[], end: number, otherTotal: number): Uint8Array | undefined {
    const firstOther = arrays[1] as unknown[]
    if (typeof firstOther[0] !== 'number')
        return
    const table = new Uint8Array(Math.min(otherTotal * 4, 65_536))
    const size = table.length
    for (let k = 1; k < end; k++) {
        const other = arrays[k] as unknown[]
        for (let j = 0, otherLength = other.length; j < otherLength; j++) {
            const value = other[j]
            if (typeof value !== 'number' || (value >>> 0) !== value || value >= size)
                return
            table[value] = 1
        }
    }
    return table
}

import type { CompareFunction } from '@helpers/ArrayTypeUtils.js'
import type { MinimumLengthArray } from 'type-fest'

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
export function difference<TElem>(...arraysOrCompareFn: MinimumLengthArray<TElem[], 2>): TElem[]
export function difference<TArrays extends MinimumLengthArray<unknown[], 2>>(...arraysOrCompareFn: [...TArrays, CompareFunction<TArrays>]): TArrays[0]
export function difference<TArrays extends MinimumLengthArray<unknown[], 2>, TElem>(...arraysOrCompareFn: MinimumLengthArray<TElem[], 2> | [...TArrays, CompareFunction<TArrays>]): TArrays[0] {
    const compareFnProvided = typeof arraysOrCompareFn.at(-1) === 'function'
    const compareFunction = compareFnProvided && arraysOrCompareFn.pop() as CompareFunction<TArrays>

    const arrays = arraysOrCompareFn as TArrays
    const firstArray = arrays[0]

    if (compareFunction) {
        return firstArray.filter((element) => {
            for (let k = 1; k < arrays.length; k++) {
                const other = arrays[k]
                for (let i = 0; i < other.length; i++) {
                    if (compareFunction(element, other[i]))
                        return false
                }
            }
            return true
        })
    }

    // Scanning a few values is cheaper than building a Set.
    if (arrays.length === 2 && (arrays[1].length <= 16 || firstArray.length <= 8)) {
        const other = arrays[1]
        return firstArray.filter(element => !other.includes(element))
    }

    const restSet = new Set(arrays[1])
    for (let k = 2; k < arrays.length; k++) {
        for (const item of arrays[k])
            restSet.add(item)
    }
    return firstArray.filter(element => !restSet.has(element))
}

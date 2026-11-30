import type { PlainObject } from '@type/PlainObject.js'

import { isPlainObject } from './isPlainObject.js'

type TypedArray = Int8Array | Uint8Array | Uint8ClampedArray | Int16Array | Uint16Array | Int32Array | Uint32Array | Float32Array | Float64Array

/**
 * Performs a deep comparison between two values to determine if they are
 * equivalent.
 *
 * Supports: primitives, arrays, objects, dates, regexes, maps, sets, buffers, typed arrays
 *
 * @example
 * const object = { a: { b: 2 } };
 * const other = { a: { b: 2 } };
 *
 * isEqual(object, other);
 * // => true
 *
 * object === other;
 * // => false
 * @param a The value to compare.
 * @param b The other value to compare.
 * @returns Returns `true` if the values are equivalent, else `false`.
 */

export function isEqual(a: unknown, b: unknown): boolean {
    if (Object.is(a, b))
        return true

    if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null)
        return false

    // Plain objects and arrays are by far the most common, so they are checked first.
    if (isPlainObject(a))
        return isPlainObject(b) && isSameObject(a, b)

    if (Array.isArray(a))
        return Array.isArray(b) && isSameArray(a, b)

    if (a instanceof Date && b instanceof Date)
        return a.getTime() === b.getTime()

    if (a instanceof RegExp && b instanceof RegExp)
        return a.toString() === b.toString()

    if (a instanceof Map && b instanceof Map)
        return isSameMap(a, b)

    if (a instanceof Set && b instanceof Set)
        return isSameSet(a, b)

    if (a instanceof ArrayBuffer && b instanceof ArrayBuffer)
        return isSameBytes(new Uint8Array(a), new Uint8Array(b))

    if (a instanceof DataView && b instanceof DataView)
        return isSameBytes(new Uint8Array(a.buffer, a.byteOffset, a.byteLength), new Uint8Array(b.buffer, b.byteOffset, b.byteLength))

    if (isTypedArray(a) && isTypedArray(b))
        return a.byteLength === b.byteLength && isSameTypedArray(a, b)

    return false
}

function isSameObject(a: PlainObject, b: PlainObject) {
    const keys1 = Object.keys(a)
    const keys2 = Object.keys(b)
    const length = keys1.length
    if (length !== keys2.length)
        return false

    // Same key count, so every key of `a` being an enumerable own key of `b` means equal key sets.
    // Checked before any value is read so getters of mismatching objects are never triggered.
    let sameOrder = true
    for (let index = 0; index < length; index++) {
        const key = keys1[index]!
        if (key !== keys2[index]) {
            sameOrder = false
            if (!Object.prototype.propertyIsEnumerable.call(b, key))
                return false
        }
    }

    // Same key order is the common case: compare values by position instead of a lookup per key.
    if (sameOrder)
        return isSameArray(Object.values(a), Object.values(b))

    for (let index = 0; index < length; index++) {
        const key = keys1[index]!
        if (!isEqual(a[key], b[key]))
            return false
    }
    return true
}

function isSameMap(a: Map<unknown, unknown>, b: Map<unknown, unknown>) {
    if (a.size !== b.size)
        return false

    // only object keys can deep-match a different reference
    const unmatched: [unknown, unknown][] = []
    for (const [key, value] of a) {
        if (!b.has(key)) {
            if (typeof key !== 'object')
                return false
            unmatched.push([key, value])
        }
        else if (!isEqual(value, b.get(key))) {
            return false
        }
    }
    if (unmatched.length === 0)
        return true

    const candidates = [...b].filter(([key]) => !a.has(key))
    return unmatched.every(([key, value]) =>
        takeMatch(candidates, ([otherKey, otherValue]) => isEqual(key, otherKey) && isEqual(value, otherValue)))
}

function isSameSet(a: Set<unknown>, b: Set<unknown>) {
    if (a.size !== b.size)
        return false

    // only object values can deep-match a different reference
    const unmatched: unknown[] = []
    for (const value of a) {
        if (b.has(value))
            continue
        if (typeof value !== 'object')
            return false
        unmatched.push(value)
    }
    if (unmatched.length === 0)
        return true

    const candidates = [...b].filter(value => !a.has(value))
    return unmatched.every(value => takeMatch(candidates, other => isEqual(value, other)))
}

function takeMatch<T>(candidates: T[], matches: (candidate: T) => boolean) {
    const index = candidates.findIndex(matches)
    if (index === -1)
        return false
    candidates.splice(index, 1)
    return true
}

function isSameArray(a: unknown[], b: unknown[]) {
    const length = a.length
    if (length !== b.length)
        return false
    for (let index = 0; index < length; index++) {
        if (!isEqual(a[index], b[index]))
            return false
    }
    return true
}

// Elements are numbers or bigints, so `Object.is` is enough.
function isSameTypedArray(a: TypedArray, b: TypedArray) {
    const length = a.length
    if (length !== b.length)
        return false
    for (let index = 0; index < length; index++) {
        if (!Object.is(a[index], b[index]))
            return false
    }
    return true
}

function isSameBytes(a: Uint8Array, b: Uint8Array) {
    const length = a.length
    if (length !== b.length)
        return false
    for (let index = 0; index < length; index++) {
        if (a[index] !== b[index])
            return false
    }
    return true
}

function isTypedArray(value: unknown): value is TypedArray {
    return ArrayBuffer.isView(value) && !(value instanceof DataView)
}

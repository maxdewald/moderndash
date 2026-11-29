/* eslint-disable complexity */
import type { PlainObject } from "@type/PlainObject.js";

import { isPlainObject } from "./isPlainObject.js";

type TypedArray = Int8Array | Uint8Array | Uint8ClampedArray | Int16Array | Uint16Array | Int32Array | Uint32Array | Float32Array | Float64Array;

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
    if (Object.is(a, b)) return true;
    
    if (typeof a !== typeof b) return false;

    if (Array.isArray(a) && Array.isArray(b))
        return isSameArray(a, b);

    if (a instanceof Date && b instanceof Date)
        return a.getTime() === b.getTime();

    if (a instanceof RegExp && b instanceof RegExp)
        return a.toString() === b.toString();

    if (isPlainObject(a) && isPlainObject(b))
        return isSameObject(a, b);

    if (a instanceof Map && b instanceof Map)
        return isSameMap(a, b);

    if (a instanceof Set && b instanceof Set)
        return isSameSet(a, b);

    if (a instanceof ArrayBuffer && b instanceof ArrayBuffer)
        return dataViewsAreEqual(new DataView(a), new DataView(b));

    if (a instanceof DataView && b instanceof DataView)
        return dataViewsAreEqual(a, b);

    if (isTypedArray(a) && isTypedArray(b)) {
        if (a.byteLength !== b.byteLength) return false;
        return isSameArray(a, b);
    }

    return false;
}

function isSameObject(a: PlainObject, b: PlainObject) {
    const keys1 = Object.keys(a);
    const keys2 = Object.keys(b);
    if (keys1.length !== keys2.length) return false;

    // only build a Set when the key order differs
    if (keys1.some((key, i) => key !== keys2[i])) {
        const keySet = new Set(keys2);
        if (!keys1.every(key => keySet.has(key))) return false;
    }

    return keys1.every(key => isEqual(a[key], b[key]));
}

function isSameMap(a: Map<unknown, unknown>, b: Map<unknown, unknown>) {
    if (a.size !== b.size) return false;

    const unmatched: [unknown, unknown][] = [];
    for (const [key, value] of a) {
        if (b.has(key)) {
            if (!isEqual(value, b.get(key))) return false;
        } else if (isObjectLike(key)) {
            unmatched.push([key, value]);
        } else {
            return false;
        }
    }
    if (unmatched.length === 0) return true;

    // object keys that differ by reference need a deep search
    const candidates = [...b].filter(([key]) => !a.has(key));
    return unmatched.every(([key, value]) =>
        takeMatch(candidates, ([otherKey, otherValue]) => isEqual(key, otherKey) && isEqual(value, otherValue)));
}

function isSameSet(a: Set<unknown>, b: Set<unknown>) {
    if (a.size !== b.size) return false;

    const unmatched: unknown[] = [];
    for (const value of a) {
        if (b.has(value)) continue;
        if (!isObjectLike(value)) return false;
        unmatched.push(value);
    }
    if (unmatched.length === 0) return true;

    // object values that differ by reference need a deep search
    const candidates = [...b].filter(value => !a.has(value));
    return unmatched.every(value => takeMatch(candidates, other => isEqual(value, other)));
}

function takeMatch<T>(candidates: T[], matches: (candidate: T) => boolean) {
    const index = candidates.findIndex(matches);
    if (index === -1) return false;
    candidates.splice(index, 1);
    return true;
}

function isObjectLike(value: unknown): value is object {
    return typeof value === "object" && value !== null;
}

function isSameArray(a: unknown[] | TypedArray, b: unknown[] | TypedArray) {
    if (a.length !== b.length) return false;
    return a.every((element, index) => isEqual(element, b[index]));
}

function dataViewsAreEqual(a: DataView, b: DataView) {
    if (a.byteLength !== b.byteLength) return false;
    for (let offset = 0; offset < a.byteLength; offset++) {
        if (a.getUint8(offset) !== b.getUint8(offset)) return false;
    }
    return true;
}

function isTypedArray(value: unknown): value is TypedArray {
    return ArrayBuffer.isView(value) && !(value instanceof DataView);
}
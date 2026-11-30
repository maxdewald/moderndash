import type { Paths } from '@helpers/objectPath.js'
import type { GenericObject } from '@type/GenericObject'
import type { Get } from 'type-fest'

import { pathToKeys } from '@helpers/objectPath.js'

// Only read as own properties, so a path can't reach `Object.prototype` or the constructor.
const ownOnlyKeys = new Set(['__proto__', 'constructor', 'prototype'])

/**
 * Gets the value at path of object. If the resolved value is `undefined`, the `defaultValue` is returned in its place.
 *
 * Use it for paths only known at runtime. For static paths, prefer optional chaining (`obj?.a?.b ?? defaultValue`).
 *
 * @example
 * const obj = { a: { b: [{ c: 3 }] } };
 * get(obj, 'a.b[0].c');
 * // => 3
 *
 * // the return type is inferred from the path
 * get(obj, 'a.b');
 * // => [{ c: 3 }] (type: { c: number }[])
 *
 * get(obj, 'a.d', 'default');
 * // => 'default'
 *
 * // works with dynamic paths
 * const path: string = 'a.b[0].c';
 * get(obj, path);
 * // => 3 (type: unknown)
 *
 * // numbers with dots are treated as keys
 * get({ a: { 0: 'x' } }, 'a.0');
 * // => 'x'
 *
 * @param obj The object to query.
 * @param path The path of the property to get.
 * @param defaultValue The value returned for `undefined` resolved values.
 * @template TObj The type of the object.
 * @template TPath The type of the object path.
 * @template TDefault The type of the default value.
 * @returns The resolved value.
 */

export function get<TObj extends GenericObject | null | undefined, TPath extends Paths<TObj>>(obj: TObj, path: TPath): Get<TObj, TPath>
export function get<TObj extends GenericObject | null | undefined, TPath extends Paths<TObj>, TDefault>(obj: TObj, path: TPath, defaultValue: TDefault): Exclude<Get<TObj, TPath>, undefined> | TDefault
export function get(obj: unknown, path: string, defaultValue?: unknown): unknown {
    let current = obj

    for (const key of pathToKeys(path)) {
        if (current === null || current === undefined || (ownOnlyKeys.has(key) && !Object.hasOwn(current, key)))
            return defaultValue

        current = (current as GenericObject)[key]
    }

    return current === undefined
        ? defaultValue
        : current
}

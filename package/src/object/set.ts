import type { GenericObject } from "@type/GenericObject";
import type { PlainObject } from "@type/PlainObject.js";
import type { Replace, Split, Paths as TypeFestPaths } from "type-fest";

import { isPlainObject } from "@validate/isPlainObject.js";

const validPathRegex = /^[^.[\]]+(?:\.[^.[\]]+)*(?:\[\d+])*(?:\.[^.[\]]+(?:\[\d+])*)*$/;
const pathSplitRegex = /\.|(?=\[)/g;
const matchBracketsRegex = /[[\]]/g;

// eslint-disable-next-line @typescript-eslint/ban-types
type Paths<TObj> = (TypeFestPaths<TObj, { bracketNotation: true }> & string) | (string & {});

// "a.b[0].c" => ["a", "b", "[0]", "c"]
type PathToKeys<TPath extends string> = Split<Replace<TPath, "[", ".[", { all: true }>, ".", { strict: false }>;

// Mirrors the runtime: non-arrays are replaced by `[]`, non-objects by `{}`.
type SetKeys<TObj, TKeys extends string[], TVal> = TKeys extends [infer Key extends string, ...infer Rest extends string[]]
    ? Key extends `[${infer Index}]`
        ? TObj extends readonly unknown[]
            ? Index extends keyof TObj
                ? { [K in keyof TObj]: K extends Index ? SetKeys<TObj[K], Rest, TVal> : TObj[K] }
                : (TObj[number] | SetKeys<TObj[number], Rest, TVal>)[]
            : SetKeys<unknown, Rest, TVal>[]
        : SetKey<TObj extends readonly unknown[] ? Record<never, never> : TObj extends GenericObject ? TObj : Record<never, never>, Key, Rest, TVal>
    // `infer` hides TVal from the return type's top level, so TS widens `1` to `number`.
    : TVal extends infer V ? V : never;
type SetKey<TObj, Key extends string, Rest extends string[], TVal> = {
    [P in keyof TObj | Key]: P extends Key
        ? SetKeys<P extends keyof TObj ? TObj[P] : unknown, Rest, TVal>
        : P extends keyof TObj ? TObj[P] : never
};

type UpdateObj<TObj extends PlainObject, TPath extends string, TVal> = SetKeys<TObj, PathToKeys<TPath>, TVal>;

/**
 * Sets the value at path of object. If a portion of path doesn’t exist, it’s created.
 * 
 * @example
 * const obj = { a: { b: 2 } };
 * set(obj, 'a.c', 1);
 * // => { a: { b: 2, c: 1 } }
 * 
 * // `[number]` can be used to access array elements
 * set(obj, 'a.c[0]', 'hello');
 * // => { a: { b: 2, c: ['hello'] } }
 * 
 * // numbers with dots are treated as keys
 * set(obj, 'a.c.0.d', 'world');
 * // => { a: { b: 2, c: { 0: { d: 'world' } } }
 * 
 * // supports numbers in keys
 * set(obj, 'a.e0.a', 1);
 * // => { a: { e0: { a: 1 } } }
 * 
 * @param obj The object to modify.
 * @param path The path of the property to set.
 * @param value The value to set.
 * @template TObj The type of the object.
 * @template TPath The type of the object path.
 * @template TVal The type of the value to set.
 * @returns The modified object.
 */

export function set<TObj extends GenericObject, TPath extends Paths<TObj>, TVal>(obj: TObj, path: TPath, value: TVal): UpdateObj<TObj, TPath, TVal> {
    if (!validPathRegex.test(path))
        throw new Error("Invalid path, look at the examples for the correct format.");

    const pathParts = (path as string).split(pathSplitRegex);
    let currentObj: PlainObject = obj;

    for (let index = 0; index < pathParts.length; index++) {
        const key = pathParts[index].replace(matchBracketsRegex, "");

        if (key === "__proto__")
            return obj as UpdateObj<TObj, TPath, TVal>;

        if (index === pathParts.length - 1) {
            currentObj[key] = value;
            break;
        }

        const nextElementInArray = pathParts[index + 1].startsWith("[");
        const nextElementInObject = !nextElementInArray;

        if (nextElementInArray && !Array.isArray(currentObj[key])) {
            currentObj[key] = [];
        }

        if (nextElementInObject && !isPlainObject(currentObj[key])) {
            currentObj[key] = {};
        }
        
        currentObj = currentObj[key] as PlainObject;
    }

    return obj as UpdateObj<TObj, TPath, TVal>;
}

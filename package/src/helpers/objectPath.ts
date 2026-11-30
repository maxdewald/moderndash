import type { Paths as TypeFestPaths } from 'type-fest'

const validPathRegex = /^[^.[\]]+(?:\.[^.[\]]+)*(?:\[\d+\])*(?:\.[^.[\]]+(?:\[\d+\])*)*$/
const pathSplitRegex = /\.|(?=\[)/g

// Known paths for autocompletion, but any string is accepted for dynamic paths.
export type Paths<TObj> = (TypeFestPaths<TObj, { bracketNotation: true }> & string) | (string & {})

const MAX_CACHED_PATHS = 500
const pathCache = new Map<string, readonly (string | number)[]>()

// Array indexes become numbers, dotted keys stay strings: "a.b[0].c.1" => ["a", "b", 0, "c", "1"]
export function splitPath(path: string): readonly (string | number)[] {
    let parts = pathCache.get(path)
    if (parts)
        return parts

    if (!validPathRegex.test(path))
        throw new Error('Invalid path, look at the examples for the correct format.')

    parts = path.split(pathSplitRegex).map(part => part.startsWith('[')
        ? Number(part.slice(1, -1))
        : part)
    if (pathCache.size >= MAX_CACHED_PATHS)
        pathCache.clear()
    pathCache.set(path, parts)

    return parts
}

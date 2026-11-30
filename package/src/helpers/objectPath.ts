import type { Paths as TypeFestPaths } from 'type-fest'

export const validPathRegex = /^[^.[\]]+(?:\.[^.[\]]+)*(?:\[\d+\])*(?:\.[^.[\]]+(?:\[\d+\])*)*$/
export const pathSplitRegex = /\.|(?=\[)/g
export const matchBracketsRegex = /[[\]]/g

// Known paths for autocompletion, but any string is accepted for dynamic paths.
export type Paths<TObj> = (TypeFestPaths<TObj, { bracketNotation: true }> & string) | (string & {})

const MAX_CACHED_PATHS = 500
const pathKeysCache = new Map<string, string[]>()

// "a.b[0].c" => ["a", "b", "0", "c"]
export function pathToKeys(path: string): string[] {
    let keys = pathKeysCache.get(path)
    if (keys)
        return keys

    if (!validPathRegex.test(path))
        throw new Error('Invalid path, look at the examples for the correct format.')

    keys = path.split(pathSplitRegex).map(key => key.replace(matchBracketsRegex, ''))

    if (pathKeysCache.size >= MAX_CACHED_PATHS)
        pathKeysCache.clear()
    pathKeysCache.set(path, keys)

    return keys
}

import type { GenericFunction } from '@type/GenericFunction.js'

// JSON keys always start with "[", so a lone string that doesn't can be its own key.
function defaultResolver(...args: unknown[]): string {
    if (args.length === 1) {
        const arg = args[0]
        if (typeof arg === 'string' && arg[0] !== '[')
            return arg
        if (typeof arg === 'number')
            return `[${arg}]`
    }
    return JSON.stringify(args)
}

/**
 * Creates a function that memoizes the result of a given function.
 *
 * The cache key is determined by the `resolver` or by the arguments from the function call.
 *
 * **Options:**
 * - `resolver` A function that determines the cache key based on the arguments provided.
 * - `ttl` the time to live for the cache entries in milliseconds.
 *
 * **Properties:**
 * - `cache` The cache is an instance of `Map` and can be used to clear or inspect the cache.
 * It can be replaced by a custom cache that matches the `Map` interface.
 *
 *
 * This function can be used as a decorator with {@link decMemoize}.
 *
 * @example
 * ```typescript
 * function fibonacci(n: number) {
 *   if (n <= 1) return n;
 *   return fibonacci(n - 1) + fibonacci(n - 2);
 * }
 *
 * const memoizedFib = memoize(fibonacci, { ttl: 1000 })
 *
 * memoizedFib(40) // => 102334155
 * memoizedFib(40) // => 102334155 (cache hit)
 * setTimeout(() => memoizedFib(40), 1000) // => 102334155 (cache miss)
 *
 * // Cached values are exposed as the `cache` property.
 * memoizedFib.cache.get("[40]") // => [value, timestamp]
 * memoizedFib.cache.set("[40]", [1234, Date.now()])
 * memoizedFib.cache.clear()
 *
 * // Default cache keys: a single string not starting with "[" is used as is,
 * // a single number becomes `[${n}]`, everything else is JSON.stringify(args).
 * ```
 * @param func The function to have its output memoized.
 * @param options The options object with optional `resolver` and `ttl` parameters.
 * @param options.resolver - A function that determines the cache key for storing the result based on the arguments provided.
 * @param options.ttl - The time to live for the cache in milliseconds.
 * @template TFunc The type of the function to memoize.
 * @template Cache The type of the cache storage.
 * @returns Returns the new memoized function.
 */

export function memoize<TFunc extends GenericFunction<TFunc>, Cache extends Map<string, [ReturnType<TFunc>, number]>>(
    func: TFunc,
    options: { resolver?: (...args: Parameters<TFunc>) => string, ttl?: number } = {},
): TFunc & { cache: Cache } {
    const resolver = options.resolver ?? defaultResolver
    const ttl = options.ttl
    const cache = new Map() as Cache

    const memoizedFunc = function (this: unknown, ...args: Parameters<TFunc>): ReturnType<TFunc> {
        const key = resolver(...args)
        const entry = cache.get(key)
        if (entry !== undefined && (ttl === undefined || Date.now() - entry[1] < ttl))
            return entry[0]
        const result = func.apply(this, args)
        cache.set(key, [
            result,
            Date.now(),
        ])
        return result
    }

    memoizedFunc.cache = cache
    return memoizedFunc as TFunc & { cache: Cache }
}

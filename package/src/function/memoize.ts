import type { GenericFunction } from '@helpers/GenericFunction.js'

const defaultResolver = (...args: unknown[]) => JSON.stringify(args)

/**
 * Creates a function that memoizes the result of a given function.
 *
 * The cache key is determined by the `resolver` or by the arguments from the function call.
 *
 * **Options:**
 * - `resolver` A function that determines the cache key based on the arguments provided.
 * - `ttl` the time to live for the cache entries in milliseconds.
 * - `maxSize` the maximum number of cached entries. When it is exceeded, the least recently used entry is removed.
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
 * memoizedFib.cache.get("40") // => [value, timestamp]
 * memoizedFib.cache.set("40", [1234, Date.now()])
 * memoizedFib.cache.clear()
 *
 * // Keep at most 100 entries, dropping the least recently used one.
 * const memoizedFetch = memoize(fetchUser, { maxSize: 100 })
 *
 * // This is the default way to create cache keys.
 * const defaultResolver = (...args: unknown[]) => JSON.stringify(args)
 * ```
 * @param func The function to have its output memoized.
 * @param options The options object with optional `resolver`, `ttl` and `maxSize` parameters.
 * @param options.resolver - A function that determines the cache key for storing the result based on the arguments provided.
 * @param options.ttl - The time to live for the cache in milliseconds.
 * @param options.maxSize - The maximum number of cached entries, a positive integer.
 * @template TFunc The type of the function to memoize.
 * @template Cache The type of the cache storage.
 * @returns Returns the new memoized function.
 */

export function memoize<TFunc extends GenericFunction<TFunc>, Cache extends Map<string, [ReturnType<TFunc>, number]>>(
    func: TFunc,
    options: { resolver?: (...args: Parameters<TFunc>) => string, ttl?: number, maxSize?: number } = {},
): TFunc & { cache: Cache } {
    const { resolver = defaultResolver, ttl, maxSize } = options
    if (maxSize !== undefined && !(Number.isInteger(maxSize) && maxSize > 0))
        throw new RangeError(`maxSize must be a positive integer, got ${maxSize}`)
    const cache = new Map() as Cache
    // Default keys of single string or number arguments, so cache hits skip JSON.stringify.
    // Reset once it outgrows the cache, e.g. after cache.clear(). Evicted keys may leave stale
    // entries behind, which only cause a regular cache miss, so up to twice the cache size is allowed.
    const keys = new Map<unknown, string>()

    const memoizedFunc = function (this: unknown, ...args: Parameters<TFunc>): ReturnType<TFunc> {
        const arg = (args as unknown[])[0]
        const fastKey = resolver === defaultResolver && (args as unknown[]).length === 1 && (typeof arg === 'string' || typeof arg === 'number')
        const key = (fastKey && keys.get(arg)) || resolver(...args)
        const entry = cache.get(key)
        if (entry !== undefined && (ttl === undefined || Date.now() - entry[1] < ttl)) {
            // Map keeps insertion order, so re-inserting marks the entry as most recently used.
            if (maxSize !== undefined) {
                cache.delete(key)
                cache.set(key, entry)
            }
            return entry[0]
        }
        const result = func.apply(this, args)
        if (maxSize !== undefined)
            cache.delete(key)
        cache.set(key, [
            result,
            Date.now(),
        ])
        // A loop, not an if: entries added directly through `cache.set` can push it over by more than one.
        // eslint-disable-next-line no-unmodified-loop-condition
        while (maxSize !== undefined && cache.size > maxSize)
            cache.delete(cache.keys().next().value!)
        if (keys.size > cache.size * 2)
            keys.clear()
        if (fastKey)
            keys.set(arg, key)
        return result
    }

    memoizedFunc.cache = cache
    return memoizedFunc as TFunc & { cache: Cache }
}

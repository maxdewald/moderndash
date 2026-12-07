import { decMemoize } from '@decorator/decMemoize.js'
import { memoize } from '@function/memoize'

const testFn = vi.fn((a: number, b: number) => a + b)

beforeEach(() => {
    testFn.mockClear()
})

test('memoize a function', () => {
    const memoizedFunc = memoize(testFn)

    expect(memoizedFunc(1, 2)).to.equal(3)
    expect(memoizedFunc(1, 2)).to.equal(3)
    expect(testFn).toHaveBeenCalledOnce()
})

test('return different results for different arguments', () => {
    const memoizedFunc = memoize(testFn)

    expect(memoizedFunc(1, 2)).to.equal(3)
    expect(memoizedFunc(2, 3)).to.equal(5)
    expect(testFn).toHaveBeenCalledTimes(2)
})

test('expose a cache property', () => {
    const memoizedFunc = memoize(testFn)
    expect(memoizedFunc.cache).to.be.an.instanceof(Map)
})

test('keep JSON cache keys for single string and number arguments', () => {
    const identity = vi.fn((value: unknown) => value)
    const memoizedFunc = memoize(identity)

    memoizedFunc('a')
    memoizedFunc(1)
    memoizedFunc('a')
    expect(Array.from(memoizedFunc.cache.keys())).to.deep.equal(['["a"]', '[1]'])
    expect(identity).toHaveBeenCalledTimes(2)

    memoizedFunc.cache.clear()
    memoizedFunc('a')
    expect(identity).toHaveBeenCalledTimes(3)
})

test('use a custom resolver', () => {
    const memoizedFunc = memoize(testFn, {
        resolver: (a: number, b: number) => (a + b).toString(),
    })

    expect(memoizedFunc(1, 2)).to.equal(3)
    expect(memoizedFunc(2, 1)).to.equal(3)
    expect(testFn).toHaveBeenCalledOnce()
})

test('use a custom ttl', () => {
    vi.useFakeTimers()
    const memoizedFunc = memoize(testFn, { ttl: 1000 })

    expect(memoizedFunc(1, 2)).to.equal(3)
    expect(memoizedFunc(1, 2)).to.equal(3)
    expect(testFn).toHaveBeenCalledOnce()

    vi.advanceTimersByTime(999)
    expect(memoizedFunc(1, 2)).to.equal(3)
    expect(testFn).toHaveBeenCalledOnce()

    vi.advanceTimersByTime(1)
    expect(memoizedFunc(1, 2)).to.equal(3)
    expect(testFn).toHaveBeenCalledTimes(2)
})

test('evict the least recently used entry beyond maxSize', () => {
    const identity = vi.fn((value: string) => value)
    const memoizedFunc = memoize(identity, { maxSize: 2 })

    memoizedFunc('a')
    memoizedFunc('b')
    memoizedFunc('a')
    memoizedFunc('c')
    expect(Array.from(memoizedFunc.cache.keys())).to.deep.equal(['["a"]', '["c"]'])

    memoizedFunc('a')
    memoizedFunc('b')
    expect(identity).toHaveBeenCalledTimes(4)

    memoizedFunc.cache.set('["x"]', [
        'x',
        Date.now(),
    ])
    memoizedFunc('d')
    expect(memoizedFunc.cache.size).to.equal(2)
})

test('move a refreshed expired entry to the most recently used position', () => {
    vi.useFakeTimers()
    const memoizedFunc = memoize(testFn, { ttl: 1000, maxSize: 2 })

    memoizedFunc(1, 1)
    memoizedFunc(2, 2)
    vi.advanceTimersByTime(1000)
    memoizedFunc(1, 1)
    memoizedFunc(3, 3)
    expect(Array.from(memoizedFunc.cache.keys())).to.deep.equal(['[1,1]', '[3,3]'])
    vi.useRealTimers()
})

test('keep hitting the cache while evictions reset the remembered keys', () => {
    const identity = vi.fn((value: string) => value)
    const memoizedFunc = memoize(identity, { maxSize: 1 })

    for (const value of ['a', 'b', 'c', 'd', 'd'])
        memoizedFunc(value)
    expect(Array.from(memoizedFunc.cache.keys())).to.deep.equal(['["d"]'])
    expect(identity).toHaveBeenCalledTimes(4)
})

test('reject a maxSize that is not a positive integer', () => {
    const invalidSizes = [
        0,
        -1,
        1.5,
        Number.NaN,
        Number.POSITIVE_INFINITY,
    ]
    for (const maxSize of invalidSizes)
        expect(() => memoize(testFn, { maxSize })).toThrow(RangeError)
})

test('decorator', () => {
    class TestClass {
        @decMemoize({ ttl: 1000, maxSize: 10 })
        testMethod(a: number, b: number) {
            return testFn(a, b)
        }
    }

    const instance = new TestClass()
    expect(instance.testMethod(1, 2)).toBe(3)
    expect(instance.testMethod(1, 2)).toBe(3)

    expect(testFn).toHaveBeenCalledOnce()
})

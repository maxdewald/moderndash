import { isEqual } from '@validate/isEqual'

test('numbers', () => {
    expect(isEqual(1, 1)).toBe(true)
    expect(isEqual(1, 2)).toBe(false)
})

test('strings', () => {
    expect(isEqual('a', 'a')).toBe(true)
    expect(isEqual('a', 'b')).toBe(false)
})

test('booleans', () => {
    expect(isEqual(true, true)).toBe(true)
    expect(isEqual(true, false)).toBe(false)
})

test('null', () => {
    expect(isEqual(null, null)).toBe(true)
    expect(isEqual(null, undefined)).toBe(false)
})

test('undefined', () => {
    expect(isEqual(undefined, undefined)).toBe(true)
    expect(isEqual(undefined, null)).toBe(false)
})

test('objects', () => {
    expect(isEqual({ a: 1 }, { a: 1 })).toBe(true)
    expect(isEqual({ a: 1 }, { a: 2 })).toBe(false)
})

test('objects with different key orders', () => {
    const a = { a: 1, b: 2 }
    const b = { b: 2, a: 1 }

    expect(isEqual(a, b)).toBe(true)
    expect(isEqual(b, a)).toBe(true)
})

test('dates', () => {
    expect(isEqual(new Date(1), new Date(1))).toBe(true)
    expect(isEqual(new Date(1), new Date(2))).toBe(false)
})

test('arrays', () => {
    expect(isEqual([1, 2, 3], [1, 2, 3])).toBe(true)
    expect(isEqual([1, 2, 3], [1, 2, 4])).toBe(false)
})

test('nested objects', () => {
    expect(isEqual({
        a: { b: 1 },
    }, {
        a: { b: 1 },
    })).toBe(true)
    expect(isEqual({
        a: { b: 1 },
    }, {
        a: { b: 2 },
    })).toBe(false)
})

test('nested objects with different key orders', () => {
    const a = {
        user: { id: 1, name: 'Ada' },
        active: true,
    }
    const b = {
        active: true,
        user: { name: 'Ada', id: 1 },
    }

    expect(isEqual(a, b)).toBe(true)
    expect(isEqual(b, a)).toBe(true)
})

test('nested arrays', () => {
    expect(isEqual([
        [1],
        [2],
        [3],
    ], [
        [1],
        [2],
        [3],
    ])).toBe(true)
    expect(isEqual([
        [1],
        [2],
        [3],
    ], [
        [1],
        [2],
        [4],
    ])).toBe(false)
})

test('nested objects and arrays', () => {
    expect(isEqual({
        a: {
            b: [1],
        },
    }, {
        a: {
            b: [1],
        },
    })).toBe(true)
    expect(isEqual({
        a: {
            b: [1],
        },
    }, {
        a: {
            b: [2],
        },
    })).toBe(false)
})

test('objects with different keys', () => {
    expect(isEqual({ a: 1 }, { b: 1 })).toBe(false)
    expect(isEqual({ a: undefined }, { b: undefined })).toBe(false)
    expect(isEqual({ a: undefined }, { a: undefined, b: undefined })).toBe(false)
    expect(isEqual({ a: undefined, b: undefined }, { a: undefined })).toBe(false)
    expect(isEqual({ a: 1, b: 2 }, { b: 3, a: 1 })).toBe(false)
})

test('objects with a shared key prefix', () => {
    expect(isEqual({ a: 1, b: 2, c: 3 }, { a: 1, c: 3, b: 2 })).toBe(true)
    expect(isEqual({ a: 1, b: 2, c: 3 }, { a: 1, b: 2, d: 3 })).toBe(false)
    expect(isEqual({ a: 1, b: 2, c: 3 }, { a: 1, c: 3, d: 2 })).toBe(false)
})

test('objects with different keys do not read getters', () => {
    const a = {
        get shared() { throw new Error('Unexpected property access') },
        onlyA: 0,
    }
    const b = { shared: 1, onlyB: 0 }

    expect(isEqual(a, b)).toBe(false)
    expect(isEqual(b, a)).toBe(false)
})

test('a value mismatch does not read later getters', () => {
    const a = {
        id: 1,
        get later() { throw new Error('Unexpected property access') },
    }
    const b = { id: 2, later: 0 }

    expect(isEqual(a, b)).toBe(false)
    expect(isEqual(b, a)).toBe(false)
})

test.each([
    [undefined, true],
    [2, false],
] as const)('a deleted key is still compared with %s', (second, expected) => {
    let reads = 0
    const a = {
        get first() {
            Reflect.deleteProperty(this, 'second')
            return ++reads
        },
        second: 2,
        third: 3,
    }

    expect(isEqual(a, { first: 1, second, third: 3 })).toBe(expected)
    expect(reads).toBe(1)
})

test('objects compare only their own enumerable keys', () => {
    const inherited = { b: 1 }
    Object.setPrototypeOf(inherited, { a: 1 })
    const nonEnumerable = Object.defineProperty({ b: 1 }, 'a', { value: 1 })

    for (const other of [inherited, nonEnumerable]) {
        expect(isEqual({ a: 1 }, other)).toBe(false)
        expect(isEqual(other, { a: 1 })).toBe(false)
    }
})

test('a hole in the first array does not read the other array at that index', () => {
    const other = Object.defineProperty([0], 0, {
        get() { throw new Error('Unexpected element access') },
    })
    const sparse: number[] = []
    sparse.length = 1
    expect(isEqual(sparse, other)).toBe(true)
})

test('arrays with different lengths', () => {
    expect(isEqual([1, 2, 3], [1, 2])).toBe(false)
})

test('maps', () => {
    expect(isEqual(new Map(), new Map())).toBe(true)
    expect(isEqual(new Map([
        [1, 2],
    ]), new Map([
        [1, 2],
    ]))).toBe(true)
    expect(isEqual(new Map([
        ['a', 1],
        ['b', 2],
    ]), new Map([
        ['b', 2],
        ['a', 1],
    ]))).toBe(true)
    expect(isEqual(new Map([
        [
            1,
            {
                a: [1],
            },
        ],
    ]), new Map([
        [
            1,
            {
                a: [1],
            },
        ],
    ]))).toBe(true)
    expect(isEqual(new Map([
        [Number.NaN, 1],
    ]), new Map([
        [Number.NaN, 1],
    ]))).toBe(true)

    expect(isEqual(new Map([
        [1, 2],
    ]), new Map([
        [1, 3],
    ]))).toBe(false)
    expect(isEqual(new Map([
        [1, 2],
    ]), new Map([
        [2, 2],
    ]))).toBe(false)
    expect(isEqual(new Map([
        [1, 2],
    ]), new Map([
        [1, 2],
        [2, 3],
    ]))).toBe(false)
    expect(isEqual(new Map([
        [1, 2],
    ]), new Set([1]))).toBe(false)
})

test('maps with object keys', () => {
    const key = { id: 1 }
    expect(isEqual(new Map([
        [key, 1],
    ]), new Map([
        [key, 1],
    ]))).toBe(true)
    expect(isEqual(new Map([
        [
            { id: 1 },
            1,
        ],
    ]), new Map([
        [
            { id: 1 },
            1,
        ],
    ]))).toBe(true)
    expect(isEqual(new Map([
        [
            { id: 1 },
            1,
        ],
        [
            { id: 2 },
            2,
        ],
    ]), new Map([
        [
            { id: 2 },
            2,
        ],
        [
            { id: 1 },
            1,
        ],
    ]))).toBe(true)

    expect(isEqual(new Map([
        [
            { id: 1 },
            1,
        ],
    ]), new Map([
        [
            { id: 1 },
            2,
        ],
    ]))).toBe(false)
    expect(isEqual(new Map([
        [
            { id: 1 },
            1,
        ],
    ]), new Map([
        [
            { id: 2 },
            1,
        ],
    ]))).toBe(false)
    expect(isEqual(new Map([
        [
            { id: 1 },
            1,
        ],
        [
            { id: 1 },
            1,
        ],
    ]), new Map([
        [
            { id: 1 },
            1,
        ],
        [
            { id: 2 },
            1,
        ],
    ]))).toBe(false)
})

test('sets', () => {
    expect(isEqual(new Set(), new Set())).toBe(true)
    expect(isEqual(new Set([1]), new Set([1]))).toBe(true)
    expect(isEqual(new Set([1, 2, 3]), new Set([3, 2, 1]))).toBe(true)
    expect(isEqual(new Set([Number.NaN]), new Set([Number.NaN]))).toBe(true)

    expect(isEqual(new Set([1, 2, 3, 4]), new Set([1, 2, 3, 5]))).toBe(false)
    expect(isEqual(new Set([1]), new Set([1, 2]))).toBe(false)
    expect(isEqual(new Set(['1']), new Set([1]))).toBe(false)
})

test('sets with object values', () => {
    const value = { id: 1 }
    expect(isEqual(new Set([value]), new Set([value]))).toBe(true)
    expect(isEqual(new Set([
        { id: 1 },
        [1, 2],
    ]), new Set([
        [1, 2],
        { id: 1 },
    ]))).toBe(true)
    expect(isEqual(new Set([
        value,
        { id: 2 },
    ]), new Set([
        { id: 2 },
        value,
    ]))).toBe(true)

    expect(isEqual(new Set([
        { id: 1 },
    ]), new Set([
        { id: 2 },
    ]))).toBe(false)
    expect(isEqual(new Set([
        { id: 1 },
        { id: 1 },
    ]), new Set([
        { id: 1 },
        { id: 2 },
    ]))).toBe(false)
    expect(isEqual(new Set([
        { id: 1 },
        { id: 2 },
    ]), new Set([
        { id: 1 },
        { id: 1 },
    ]))).toBe(false)
})

test('nested maps and sets', () => {
    expect(isEqual({
        a: new Map([
            [
                'x',
                new Set([1, 2]),
            ],
        ]),
    }, {
        a: new Map([
            [
                'x',
                new Set([2, 1]),
            ],
        ]),
    })).toBe(true)
    expect(isEqual({
        a: new Map([
            [
                'x',
                new Set([1, 2]),
            ],
        ]),
    }, {
        a: new Map([
            [
                'x',
                new Set([1, 3]),
            ],
        ]),
    })).toBe(false)
})

function testFunction() {
    return 1
}
test('functions', () => {
    expect(isEqual(() => 1, () => 2)).toBe(false)
    expect(isEqual(testFunction, testFunction)).toBe(true)
})

test('objects with functions', () => {
    expect(isEqual({
        a: () => 1,
    }, {
        a: () => 1,
    })).toBe(false)
    expect(isEqual({ a: testFunction }, { a: testFunction })).toBe(true)
})

test('regExp', () => {
    expect(isEqual(/a(.*)/, /a(.*)/)).toBe(true)
    expect(isEqual(/a/, /b.*/)).toBe(false)
})

test('deepEquals with Error objects', () => {
    const error1 = new Error('test error')
    const error2 = new Error('test error')
    expect(isEqual(error1, error1)).toBe(true)
    expect(isEqual(error1, error2)).toBe(false)
})

test('array buffers', () => {
    const buffer1 = new ArrayBuffer(2)
    const buffer1View = new Uint8Array(buffer1)
    buffer1View.set([42, 43])

    const buffer2 = new ArrayBuffer(2)
    const buffer2View = new Uint8Array(buffer2)
    buffer2View.set([42, 43])

    const buffer3 = new ArrayBuffer(2)
    const buffer3View = new Uint8Array(buffer3)
    buffer3View.set([42, 44])

    const buffer4 = new ArrayBuffer(3)

    expect(isEqual(buffer1, buffer2)).toBe(true)
    expect(isEqual(buffer1, buffer3)).toBe(false)
    expect(isEqual(buffer1, buffer4)).toBe(false)
})

test('typed arrays', () => {
    expect(isEqual(new Uint8Array([1, 2, 3]), new Uint8Array([1, 2, 3]))).toBe(true)
    expect(isEqual(new Uint8Array([1, 2, 3]), new Uint8Array([1, 2]))).toBe(false)
    expect(isEqual(new Uint8Array([1, 2, 3]), new Uint8Array([1, 2, 4]))).toBe(false)
})

test('typed arrays with the same byte length but different element counts', () => {
    expect(isEqual(new Uint16Array(2), new Uint8Array(4))).toBe(false)
    expect(isEqual(new Uint8Array(4), new Uint16Array(2))).toBe(false)
})

test('data views', () => {
    const buffer1 = new ArrayBuffer(2)
    const buffer2 = new ArrayBuffer(2)
    const buffer3 = new ArrayBuffer(3)

    const view1 = new DataView(buffer1)
    const view2 = new DataView(buffer2)
    const view3 = new DataView(buffer3)

    view1.setUint8(0, 42)
    view1.setUint8(1, 43)

    view2.setUint8(0, 42)
    view2.setUint8(1, 43)

    expect(isEqual(view1, view2)).toBe(true)
    expect(isEqual(view1, view3)).toBe(false)
})

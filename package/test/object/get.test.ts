import { get } from '@object/get.js'

test('get a nested value', () => {
    const obj = {
        a: {
            b: { c: 3 },
        },
    }

    const value = get(obj, 'a.b.c')
    expectTypeOf(value).toEqualTypeOf<number>()
    expect(value).toBe(3)

    const nested = get(obj, 'a.b')
    expectTypeOf(nested).toEqualTypeOf<{ c: number }>()
    expect(nested).toBe(obj.a.b)
})

test('get a value with array path', () => {
    const obj = {
        a: [
            {
                b: { c: 3 },
            },
        ],
    }

    const value = get(obj, 'a[0].b.c')
    expectTypeOf(value).toEqualTypeOf<number | undefined>()
    expect(value).toBe(3)

    expect(get({
        a: [
            [1, 2],
            [3],
        ],
    }, 'a[1][0]')).toBe(3)
    expect(get(obj, 'a[1].b.c')).toBeUndefined()
})

test('infer tuple element types', () => {
    const obj: { a: [number, string] } = {
        a: [1, 'hello'],
    }

    const value = get(obj, 'a[1]')
    expectTypeOf(value).toEqualTypeOf<string>()
    expect(value).toBe('hello')
})

test('include undefined for optional and nullable properties', () => {
    const obj: { a?: { b: number }, c: { d: string } | null } = { c: null }

    const optional = get(obj, 'a.b')
    expectTypeOf(optional).toEqualTypeOf<number | undefined>()
    expect(optional).toBeUndefined()

    const nullable = get(obj, 'c.d')
    expectTypeOf(nullable).toEqualTypeOf<string | undefined>()
    expect(nullable).toBeUndefined()
})

test('return default value for undefined resolved values', () => {
    const obj: { a: { b?: number, c: number | undefined, n: null } } = {
        a: { c: undefined, n: null },
    }

    const missing = get(obj, 'a.b', 'default')
    expectTypeOf(missing).toEqualTypeOf<number | string>()
    expect(missing).toBe('default')

    expect(get(obj, 'a.c', 0)).toBe(0)
    expect(get(obj, 'a.b.c' as string, 'deep')).toBe('deep')

    // only `undefined` is replaced, like lodash
    expect(get(obj, 'a.n', 'default')).toBeNull()
    expect(get({ a: 0 }, 'a', 5)).toBe(0)
})

test('support dynamic string paths', () => {
    const obj = {
        a: {
            b: [
                { c: 3 },
            ],
        },
    }
    const path: string = 'a.b[0].c'

    const value = get(obj, path)
    expectTypeOf(value).toEqualTypeOf<unknown>()
    expect(value).toBe(3)

    expect(get(obj as Record<string, unknown>, 'x.y.z')).toBeUndefined()
})

test('return undefined for nullish objects', () => {
    const obj = null as { a: number } | null

    const value = get(obj, 'a')
    expectTypeOf(value).toEqualTypeOf<number | undefined>()
    expect(value).toBeUndefined()

    expect(get(undefined as { a: number } | undefined, 'a', 1)).toBe(1)
})

test('keep dotted numeric keys as object properties', () => {
    const obj = {
        a: { 0: 'x' },
    }

    const value = get(obj, 'a.0')
    expectTypeOf(value).toEqualTypeOf<string>()
    expect(value).toBe('x')
})

test('allow _, $ and - in path', () => {
    expect(get({
        a: { c_1: 1 },
    }, 'a.c_1')).toBe(1)
    expect(get({
        a: { 'c-$1': 2 },
    }, 'a.c-$1')).toBe(2)
})

test('resolve many distinct paths correctly', () => {
    const obj: Record<string, number> = {}
    for (let index = 0; index < 1000; index++)
        obj[`k${index}`] = index

    for (let index = 0; index < 1000; index++)
        expect(get(obj, `k${index}`)).toBe(index)
})

test('throw error on incorrect path format', () => {
    const obj = {
        a: { b: 2 },
    }

    expect(() => get(obj, 'a.c[1')).toThrow()
    expect(() => get(obj, 'a.c.')).toThrow()
    expect(() => get(obj, '')).toThrow()
})

test('do not read inherited __proto__, constructor or prototype', () => {
    const obj = {
        a: { b: 2 },
        fn() {},
    }

    expect(get(obj, '__proto__')).toBeUndefined()
    expect(get(obj, 'a.__proto__.toString')).toBeUndefined()
    expect(get(obj, 'a.constructor')).toBeUndefined()
    expect(get(obj, 'a.constructor.prototype', 'safe')).toBe('safe')
    expect(get(obj, 'fn.prototype')).toBeUndefined()
})

test('allow legitimate own constructor and prototype keys', () => {
    const obj = {
        a: {
            constructor: 'val',
            prototype: { b: 'val' },
        },
    }

    expect(get(obj, 'a.constructor')).toBe('val')
    expect(get(obj, 'a.prototype.b')).toBe('val')
})

test('read from class instances and non plain values', () => {
    const map = new Map([
        ['a', 1],
    ])

    expect(get({ map }, 'map.size')).toBe(1)
    expect(get({
        list: [1, 2, 3],
    }, 'list.length')).toBe(3)
    expect(get({ s: 'hello' }, 's.length')).toBe(5)
})

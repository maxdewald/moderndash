type RandomObject = Record<string, object | number | string | boolean>

let state = 0x6D2B79F5

function random(): number {
    state ^= state << 13
    state ^= state >>> 17
    state ^= state << 5
    return (state >>> 0) / 0x100000000
}

export const fixtureInt = (min: number, max: number) => Math.floor(random() * (max - min + 1)) + min

export function fixtureString(length: number, charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'): string {
    if (!charset.length)
        return ''

    let result = ''
    for (let index = 0; index < length; index++)
        result += charset[fixtureInt(0, charset.length - 1)]
    return result
}

export function randomObject(fieldCount: number, allowNested = true): RandomObject {
    const generatedObj = {} as RandomObject

    for (let i = 0; i < fieldCount; i++) {
        let generatedObjField: object | number | string | boolean = ''

        switch (fixtureInt(0, allowNested ? 4 : 3)) {
            case 0:
                generatedObjField = fixtureInt(0, 1000)
                break

            case 1:
                generatedObjField = random()
                break

            case 2:
                generatedObjField = random() < 0.5
                break

            case 3:
                generatedObjField = fixtureString(fixtureInt(0, 3) + 4)
                break

            case 4:
                generatedObjField = randomObject(fieldCount, false)
                break
        }

        generatedObj[fixtureString(8)] = generatedObjField
    }

    return generatedObj
}

export function randomObjectArray(n: number) {
    const arr = []

    for (let i = 0; i < n; i++) {
        arr.push(randomObject(6))
    }

    return arr
}

export function randomStringArray(n: number, charSet?: string) {
    const arr = [] as string[]

    for (let i = 0; i < n; i++) {
        arr.push(fixtureString(fixtureInt(0, 4) + 4, charSet))
    }

    return arr
}

export function randomNumberArray(n: number, min = 0, max = 1000) {
    const arr = [] as number[]

    for (let i = 0; i < n; i++) {
        arr.push(fixtureInt(min, max))
    }

    return arr
}

export const casePhrases = [
    'hello world',
    'fooBar_baz-qux',
    'XMLHttpRequest',
    '  some__mixed  CASE text ',
    'user_id',
    'created-at',
    'getHTTPResponseCode',
    'Version 2 release notes',
    'Crème brûlée',
    'déjà vu façade',
    'Straße Æther',
    'naïve coöperate',
]

// Realistic API-like records, so benchmarks reflect typical usage and not only random noise.
export function apiResponse(n: number) {
    return Array.from({ length: n }, (_, id) => ({
        id,
        name: fixtureString(10),
        email: `${fixtureString(6)}@example.com`,
        active: fixtureInt(0, 1) === 1,
        tags: [
            fixtureString(4),
            fixtureString(5),
        ],
        address: {
            city: fixtureString(8),
            zip: String(fixtureInt(10000, 99999)),
        },
        createdAt: '2024-01-01T00:00:00Z',
    }))
}

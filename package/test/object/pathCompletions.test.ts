import { createTwoslasher } from 'twoslash'
import ts from 'typescript'

const packageDir = new URL('../..', import.meta.url).pathname.replace(/\/$/, '')
const { options } = ts.parseJsonConfigFileContent(ts.readConfigFile(`${packageDir}/tsconfig.json`, ts.sys.readFile).config, ts.sys, packageDir)
const twoslasher = createTwoslasher({ compilerOptions: options, vfsRoot: packageDir })

// Returns what the editor suggests at each `^|` marker, the same list a user sees in autocomplete.
function completions(code: string): string[][] {
    const { completions } = twoslasher(`import { get } from '@object/get.js'\nimport { set } from '@object/set.js'\n${code}`, 'ts', {
        handbookOptions: { noErrorValidation: true },
    })
    // The `string & {}` fallback for dynamic paths shows up as an empty entry.
    return completions.map(({ completions }) => completions.map(entry => entry.name).filter(Boolean).sort())
}

// Loading the TypeScript program is slow on a cold CI runner, so it happens once up front.
beforeAll(() => {
    completions('')
}, 60_000)

const obj = `declare const obj: { a: { b: number[], t: [string, boolean] }, c?: { d: string } | null }`
const paths = [
    'a',
    'a.b',
    'a.t',
    'a.t[0]',
    'a.t[1]',
    'c',
    'c.d',
]

test('suggest every real path in get and set', () => {
    expect(completions(`${obj}
get(obj, '')
//        ^|
get(obj, '', 'fallback')
//        ^|
set(obj, '', 1)
//        ^|
`)).toEqual([paths, paths, paths])
})

test('suggest no paths for objects with dynamic keys', () => {
    expect(completions(`declare const rec: Record<string, number>
get(rec, '')
//        ^|
`)).toEqual([[]])
})

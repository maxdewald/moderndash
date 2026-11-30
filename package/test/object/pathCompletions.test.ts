import { createTwoslasher } from 'twoslash'
import ts from 'typescript'

const packageDir = new URL('../..', import.meta.url).pathname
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

const paths = [
    'a',
    'a.b',
    'a.t',
    'a.t[0]',
    'a.t[1]',
    'c',
    'c.d',
]

// Loading the TypeScript program is slow on a cold CI runner.
test('suggest every real path in get and set, none for dynamic keys', { timeout: 60_000 }, () => {
    expect(completions(`declare const obj: { a: { b: number[], t: [string, boolean] }, c?: { d: string } | null }
declare const rec: Record<string, number>
get(obj, '')
//        ^|
get(obj, '', 'fallback')
//        ^|
set(obj, '', 1)
//        ^|
get(rec, '')
//        ^|
`)).toEqual([paths, paths, paths, []])
})

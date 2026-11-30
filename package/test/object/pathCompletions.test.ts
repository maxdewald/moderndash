import ts from 'typescript'

const packageDir = new URL('../..', import.meta.url).pathname.replace(/\/$/, '')
const probeFile = `${packageDir}/test/object/probe.ts`
const header = `import { get } from '@object/get.js'\nimport { set } from '@object/set.js'\n`
const { options } = ts.parseJsonConfigFileContent(ts.readConfigFile(`${packageDir}/tsconfig.json`, ts.sys.readFile).config, ts.sys, packageDir)

let source = header
let version = 0
function readFile(file: string) {
    return file === probeFile
        ? source
        : ts.sys.readFile(file)
}
const service = ts.createLanguageService({
    getCompilationSettings: () => options,
    getScriptFileNames: () => [probeFile],
    getScriptVersion: file => file === probeFile
        ? String(version)
        : '0',
    getScriptSnapshot: (file) => {
        const text = readFile(file)
        return text === undefined
            ? undefined
            : ts.ScriptSnapshot.fromString(text)
    },
    getCurrentDirectory: () => packageDir,
    getDefaultLibFileName: ts.getDefaultLibFilePath,
    fileExists: file => file === probeFile || ts.sys.fileExists(file),
    readFile,
}, ts.createDocumentRegistry())

// Returns what the editor suggests at `/**/`, the same list a user sees in autocomplete.
function completions(code: string): string[] {
    const position = header.length + code.indexOf('/**/')
    source = header + code.replace('/**/', '')
    version++
    const entries = service.getCompletionsAtPosition(probeFile, position, {})?.entries ?? []
    // The `string & {}` fallback for dynamic paths shows up as an empty entry.
    return entries.map(entry => entry.name).filter(Boolean).sort()
}

// Loading the TypeScript program is slow on a cold CI runner, so it happens once up front.
beforeAll(() => {
    completions(`get({}, '/**/')`)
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

test('suggest every real path in get', () => {
    expect(completions(`${obj}\nget(obj, '/**/')`)).toEqual(paths)
    expect(completions(`${obj}\nget(obj, '/**/', 'fallback')`)).toEqual(paths)
})

test('suggest every real path in set', () => {
    expect(completions(`${obj}\nset(obj, '/**/', 1)`)).toEqual(paths)
})

test('suggest no paths for objects with dynamic keys', () => {
    expect(completions(`declare const rec: Record<string, number>\nget(rec, '/**/')`)).toEqual([])
})

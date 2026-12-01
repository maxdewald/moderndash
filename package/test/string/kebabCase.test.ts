import { kebabCase } from '@string/kebabCase'

test('converts a string to kebab case', () => {
    expect(kebabCase('helloWorld')).toBe('hello-world')
    expect(kebabCase('helloCRUELWorld')).toBe('hello-cruel-world')
    expect(kebabCase('version2Beta_HTML5Parser 42')).toBe('version-2-beta-html-5-parser-42')
})

test('deburrs and drops non-latin characters', () => {
    expect(kebabCase('Crème Brûlée')).toBe('creme-brulee')
    expect(kebabCase('straße😅中Test')).toBe('strasse-test')
})

test('returns an empty string for an empty input', () => {
    expect(kebabCase('')).toBe('')
})

test('returns the original string for a single-word string', () => {
    expect(kebabCase('hello')).toBe('hello')
})

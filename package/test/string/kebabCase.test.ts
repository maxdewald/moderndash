import { kebabCase } from '@string/kebabCase'

test('converts a string to kebab case', () => {
    expect(kebabCase('helloWorld')).toBe('hello-world')
    expect(kebabCase('helloCRUELWorld')).toBe('hello-cruel-world')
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

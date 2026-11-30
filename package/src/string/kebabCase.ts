import { convertCase } from '@helpers/convertCase'

/**
 * Converts a string to kebab-case.
 *
 * @example
 * kebabCase('Foo Bar')
 * // => 'foo-bar'
 * kebabCase('fooBar')
 * // => 'foo-bar'
 * kebabCase('__FOO_BAR__')
 * // => 'foo-bar'
 *
 * @param str The string to convert.
 * @returns Returns the kebab cased string.
 */

export function kebabCase(str: string): string {
    return convertCase(str, '-', false, false)
}

import { convertCase } from '@helpers/convertCase'

/**
 * Converts a string to PascalCase.
 *
 * @example
 * pascalCase('Foo Bar')
 * // => 'FooBar'
 * pascalCase('fooBar')
 * // => 'FooBar'
 * pascalCase('__FOO_BAR__')
 * // => 'FooBar'
 *
 * @param str The string to convert.
 * @returns Returns the pascal cased string.
 */

export function pascalCase(str: string): string {
    return convertCase(str, '', true, true)
}

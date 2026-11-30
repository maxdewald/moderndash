import { deburr } from '@string/deburr'

const isDigit = (code: number) => code >= 48 && code <= 57
const isUpper = (code: number) => code >= 65 && code <= 90
const isLower = (code: number) => code >= 97 && code <= 122

/**
 * Splits `str` into words and joins them with `separator`, lower casing each word.
 * The first letter is upper cased for the first word if `capitalizeFirst`, for the rest if `capitalizeRest`.
 * Hand-rolled scanner for the `splitWords` regex `/\d*[a-z]+|[A-Z][a-z]+|\d*[A-Z]+(?=[^a-z]|$)|\d+/g`.
 */
export function convertCase(str: string, separator: string, capitalizeFirst: boolean, capitalizeRest: boolean): string {
    const lower = str.toLowerCase()
    let result = ''
    let capitalize = capitalizeFirst
    let position = 0

    while (position < str.length) {
        const code = str.charCodeAt(position)
        // Non-ASCII letters left after deburring are never part of a word, so a space is equivalent.
        if (code >= 128)
            return convertCase(deburr(str).replace(/[^\0-\x7F]/g, ' '), separator, capitalizeFirst, capitalizeRest)
        if (!isLower(code) && !isUpper(code) && !isDigit(code)) {
            position++
            continue
        }

        // charCodeAt past the end is NaN, which ends every loop below.
        let cursor = position
        while (isDigit(str.charCodeAt(cursor)))
            cursor++
        const next = str.charCodeAt(cursor)
        let end = cursor

        if (isLower(next)) {
            // \d*[a-z]+
            end = cursor + 1
            while (isLower(str.charCodeAt(end)))
                end++
        }
        else if (cursor === position && isLower(str.charCodeAt(position + 1))) {
            // [A-Z][a-z]+
            end = position + 2
            while (isLower(str.charCodeAt(end)))
                end++
        }
        else if (isUpper(next)) {
            // \d*[A-Z]+(?=[^a-z]|$): the last capital starts the next word
            end = cursor + 1
            while (isUpper(str.charCodeAt(end)))
                end++
            if (isLower(str.charCodeAt(end)))
                end--
        }

        if (result !== '')
            result += separator
        if (capitalize) {
            result += (isLower(code)
                ? String.fromCharCode(code - 32)
                : str[position]) + lower.slice(position + 1, end)
        }
        else {
            result += lower.slice(position, end)
        }

        capitalize = capitalizeRest
        position = end
    }

    return result
}

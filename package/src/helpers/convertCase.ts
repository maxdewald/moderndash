import { deburr } from '@string/deburr'

const isDigit = (code: number) => code >= 48 && code <= 57
const isUpper = (code: number) => code >= 65 && code <= 90
const isLower = (code: number) => code >= 97 && code <= 122

// Deburring char by char equals deburring the whole string, so each char's ASCII form is cached.
const asciiCache: string[] = []

// Hand-rolled splitWords scanner: same word boundaries, no regex or word array.
export function convertCase(str: string, separator: string, capitalizeFirst: boolean, capitalizeRest: boolean): string {
    const lower = str.toLowerCase()
    let result = ''
    let capitalize = capitalizeFirst
    let position = 0

    while (position < str.length) {
        const code = str.charCodeAt(position)
        // Non-ASCII letters left after deburring are never part of a word, so a space is equivalent.
        if (code >= 128) {
            let ascii = str.slice(0, position)
            for (; position < str.length; position++)
                ascii += asciiCache[str.charCodeAt(position)] ??= deburr(str[position]).replace(/[^\0-\x7F]/g, ' ')
            return convertCase(ascii, separator, capitalizeFirst, capitalizeRest)
        }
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
        result += capitalize
            ? (isLower(code)
                    ? String.fromCharCode(code - 32)
                    : str[position]) + lower.slice(position + 1, end)
            : lower.slice(position, end)

        capitalize = capitalizeRest
        position = end
    }

    return result
}

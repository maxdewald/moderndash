import { words as esToolkitWords } from 'es-toolkit'
import { words } from 'lodash-es'
import { splitWords } from 'moderndash'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

test('splitWords', async ({ bench }) => {
    await bench.compare(
        bench('moderndash', () => {
            consume(splitWords('camelCase'))
            consume(splitWords('PascalCase'))
            consume(splitWords('hello_world-123'))
        }),
        bench('lodash', () => {
            consume(words('camelCase'))
            consume(words('PascalCase'))
            consume(words('hello_world-123'))
        }),
        bench('es-toolkit', () => {
            consume(esToolkitWords('camelCase'))
            consume(esToolkitWords('PascalCase'))
            consume(esToolkitWords('hello_world-123'))
        }),
        timing,
    )
})

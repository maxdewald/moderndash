import { memoize as esToolkitVersion } from 'es-toolkit'
import { memoize as lodashVersion } from 'lodash-es'
import { memoize } from 'moderndash'
import { memo as radashiVersion } from 'radashi'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'
import { randomStringArray } from '../testData.js'

// Repeated lookups of a small set of keys, so most calls are cache hits.
const keys = randomStringArray(16)
const lookups = Array.from({ length: 128 }, (_, index) => keys[index % keys.length]!)
const slugify = (value: string) => value.toLowerCase()
function run(implementation: (value: string) => string) {
    return () => {
        for (const key of lookups)
            consume(implementation(key))
    }
}

test('memoize', async ({ bench }) => {
    await bench.compare(
        bench('moderndash', run(memoize(slugify))),
        bench('es-toolkit', run(esToolkitVersion(slugify))),
        bench('lodash', run(lodashVersion(slugify))),
        bench('radashi', run(radashiVersion(slugify))),
        timing,
    )
})

// Room for all 16 keys (all hits), or for 4 (every lookup recomputes and evicts).
test('memoize: maxSize', async ({ bench }) => {
    await bench.compare(
        bench('unbounded', run(memoize(slugify))),
        bench('maxSize 16, hits', run(memoize(slugify, { maxSize: 16 }))),
        bench('maxSize 4, evictions', run(memoize(slugify, { maxSize: 4 }))),
        timing,
    )
})

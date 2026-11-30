import { memoize as esToolkitVersion } from 'es-toolkit'
import { memoize as lodashVersion } from 'lodash-es'
import { memoize } from 'moderndash'
import { memo as radashiVersion } from 'radashi'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'
import { randomStringArray } from '../testData.js'

// Repeated lookups of a small set of keys, so most calls are cache hits.
test('memoize', async ({ bench }) => {
    const keys = randomStringArray(16)
    const lookups = Array.from({ length: 128 }, (_, index) => keys[index % keys.length]!)
    const slugify = (value: string) => value.toLowerCase()
    const run = (implementation: (value: string) => string) => () => {
        for (const key of lookups)
            consume(implementation(key))
    }

    await bench.compare(
        bench('moderndash', run(memoize(slugify))),
        bench('es-toolkit', run(esToolkitVersion(slugify))),
        bench('lodash', run(lodashVersion(slugify))),
        bench('radashi', run(radashiVersion(slugify))),
        timing,
    )
})

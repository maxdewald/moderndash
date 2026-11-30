import { pick as esToolkitVersion } from 'es-toolkit'
import { pick as lodashVersion } from 'lodash-es'
import { pick } from 'moderndash'
import { pick as radashiVersion } from 'radashi'
import { pick as remedaVersion } from 'remeda'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

import { randomObjectArray } from '../testData.js'

test('pick', async ({ bench }) => {
    const objects = randomObjectArray(50)
    const objWithAField = objects.map(obj => ({
        ...obj,
        a: 'a',
        b: 'b',
        c: 'c',
        d: 'd',
        e: 'e',
    }))

    const run = (implementation: (obj: (typeof objWithAField)[number], keys: ['a', 'b', 'c', 'd', 'e']) => unknown) => () => {
        for (const obj of objWithAField)
            consume(implementation(obj, ['a', 'b', 'c', 'd', 'e']))
    }

    await bench.compare(
        bench('moderndash', run(pick)),
        bench('radashi', run(radashiVersion)),
        bench('lodash', run(lodashVersion)),
        bench('es-toolkit', run(esToolkitVersion)),
        bench('remeda', run(remedaVersion)),
        timing,
    )
})

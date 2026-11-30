import { get as esToolkitVersion } from 'es-toolkit/compat'
import { get as lodashVersion } from 'lodash-es'
import { get } from 'moderndash'
import { get as radashiVersion } from 'radashi'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

type GetPath = (object: Record<string, unknown>, path: string, defaultValue?: unknown) => unknown

test('get: nested paths', async ({ bench }) => {
    const obj = {
        a: {
            b: 2,
            c: [
                { d: 'test' },
                {
                    e: {
                        f: [1, 2, 3],
                    },
                },
            ],
        },
    }
    const paths = [
        'a.b',
        'a.c[0].d',
        'a.c[1].e.f[2]',
        'a.x.y',
    ]

    const run = (implementation: GetPath) => () => {
        for (let index = 0; index < 16; index++) {
            for (const path of paths)
                consume(implementation(obj, path, 'default'))
        }
    }

    await bench.compare(
        bench('moderndash', run(get)),
        bench('es-toolkit', run(esToolkitVersion)),
        bench('lodash', run(lodashVersion)),
        bench('radashi', run(radashiVersion)),
        timing,
    )
})

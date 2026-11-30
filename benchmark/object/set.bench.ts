import { set as esToolkitVersion } from 'es-toolkit/compat'
import { set as lodashVersion } from 'lodash-es'
import { set } from 'moderndash'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

type SetPath = (object: { a: { b: number } }, path: string, value: string) => unknown

test('set: in-place', async ({ bench }) => {
    const run = (implementation: SetPath) => () => {
        for (let index = 0; index < 16; index++) {
            const obj = {
                a: { b: 2 },
            }
            implementation(obj, 'a.c[3].d', 'test')
            implementation(obj, 'a.c[3].f', 'test3')
            implementation(obj, 'a.c[3].f', 'test5')
            implementation(obj, 'a.c[3].g.a', 'test7')
            consume(obj)
        }
    }

    await bench.compare(
        bench('moderndash', run(set)),
        bench('es-toolkit', run(esToolkitVersion)),
        bench('lodash', run(lodashVersion)),
        timing,
    )
})

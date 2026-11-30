import { debounce as esToolkitVersion } from 'es-toolkit'
import { debounce as lodashVersion } from 'lodash-es'
import { debounce } from 'moderndash'
import { debounce as radashiVersion } from 'radashi'
import { debounce as remedaVersion } from 'remeda'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

// A burst of calls, like keystrokes into a search box, where only the last one should run.
test('debounce', async ({ bench }) => {
    const onInput = (value: number) => consume(value)
    const run = (call: (value: number) => void, cancel: () => void) => () => {
        for (let index = 0; index < 64; index++)
            call(index)
        cancel()
    }

    const moderndashVersion = debounce(onInput, 50)
    const esToolkit = esToolkitVersion(onInput, 50)
    const lodash = lodashVersion(onInput, 50)
    const radashi = radashiVersion({ delay: 50 }, onInput)
    const remeda = remedaVersion(onInput, { waitMs: 50 })

    await bench.compare(
        bench('moderndash', run(moderndashVersion, moderndashVersion.cancel)),
        bench('es-toolkit', run(esToolkit, esToolkit.cancel)),
        bench('lodash', run(lodash, lodash.cancel)),
        bench('radashi', run(radashi, radashi.cancel)),
        bench('remeda', run(remeda.call, remeda.cancel)),
        timing,
    )
})

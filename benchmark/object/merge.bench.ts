import { toMerged as esToolkitVersion } from 'es-toolkit'
import { merge as lodashVersion } from 'lodash-es'
import { merge } from 'moderndash'
import { assign as radashiVersion } from 'radashi'
import { mergeDeep as remedaVersion } from 'remeda'
import { test } from 'vitest'
import { consume, timing } from '../harness.js'

// Layering user settings over defaults, the typical use of a deep merge. No library mutates `defaults`.
test('merge', async ({ bench }) => {
    const defaults = {
        theme: {
            mode: 'light',
            accent: '#1d4ed8',
            font: { family: 'Inter', size: 14 },
        },
        editor: {
            tabSize: 4,
            wordWrap: false,
            rulers: [80, 120],
        },
        telemetry: { enabled: true, level: 'error' },
        locale: 'en',
    }
    const overrides = {
        theme: {
            mode: 'dark',
            font: { size: 16 },
        },
        editor: {
            rulers: [100],
        },
        locale: 'de',
    }

    await bench.compare(
        bench('moderndash', () => consume(merge(defaults, overrides))),
        bench('es-toolkit', () => consume(esToolkitVersion(defaults, overrides))),
        bench('lodash', () => consume(lodashVersion({}, defaults, overrides))),
        bench('radashi', () => consume(radashiVersion(defaults, overrides))),
        bench('remeda', () => consume(remedaVersion(defaults, overrides))),
        timing,
    )
})

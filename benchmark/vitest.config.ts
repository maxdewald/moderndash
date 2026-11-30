import { defineConfig } from 'vitest/config'

export default defineConfig({
    test: {
        testTimeout: 60_000,
        // Load the workspace build as native ESM, like the libraries it's compared against.
        server: {
            deps: {
                external: [/\/package\/dist\//],
            },
        },
    },
})

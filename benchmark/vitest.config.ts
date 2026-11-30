import { defineConfig } from 'vitest/config'

export default defineConfig({
    test: {
        testTimeout: 60_000,
        // moderndash is a symlinked workspace package, so Vite would inline it and wrap every export in a getter.
        // Externalize it so it runs as native ESM, like the competitor libraries in node_modules.
        server: {
            deps: {
                external: [/\/package\/dist\//],
            },
        },
    },
})

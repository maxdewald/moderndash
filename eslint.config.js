import antfu from '@antfu/eslint-config'

export default antfu({
    stylistic: {
        indent: 4,
    },
    svelte: true,
    test: {
        overrides: {
            'test/consistent-test-it': [
                'error',
                { fn: 'test', withinDescribe: 'test' },
            ],
        },
    },
    typescript: true,
    yaml: {
        overrides: {
            'yaml/indent': ['error', 2],
        },
    },
}, {
    files: ['benchmark/**/*.ts'],
    rules: { 'e18e/prefer-array-fill': 'off' },
}, {
    files: ['benchmark/**/*.bench.ts'],
    rules: { 'test/consistent-test-it': 'off' },
}, {
    files: ['package/src/array/{chunk,range}.ts', 'package/src/crypto/randomElem.ts'],
    rules: { 'unicorn/no-new-array': 'off' },
}, {
    files: ['package/src/validate/isUrl.ts'],
    rules: { 'e18e/prefer-url-canparse': 'off', 'no-new': 'off' },
}, {
    files: ['package/test/promise/{queue,timeout,tryCatch}.test.ts'],
    rules: { 'prefer-promise-reject-errors': 'off' },
}, {
    files: ['website/src/components/EditButton.svelte'],
    rules: { 'svelte/no-navigation-without-resolve': 'off' },
}, {
    files: ['website/src/routes/+page.svelte', 'website/src/routes/docs/*/+page.svelte'],
    rules: { 'svelte/no-at-html-tags': 'off' },
})

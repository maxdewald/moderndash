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
}, {
    files: ['benchmark/**/*.ts'],
    rules: { 'e18e/prefer-array-fill': 'off' },
}, {
    files: ['benchmark/**/*.bench.ts'],
    rules: { 'test/consistent-test-it': 'off' },
})

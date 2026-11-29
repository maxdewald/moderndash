import antfu from '@antfu/eslint-config'

export default antfu({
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
  files: ['benchmark/**/*.bench.ts'],
  rules: { 'test/consistent-test-it': 'off' },
})

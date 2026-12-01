---
"moderndash": minor
---

`memoize` | Performance | Up to 6× faster on cache hits with a single string or number argument, and 2.8× with `ttl`. The default cache key of such arguments is remembered instead of running `JSON.stringify` on every call. Cache keys are unchanged

---
"moderndash": minor
---

`memoize` | Performance | 2.7–5× faster on cache hits with a single string argument, 2.9× with `ttl` and 1.5× with a single number. These calls skip `JSON.stringify`, so a single string is now its own cache key (`"abc"` instead of `'["abc"]'`)

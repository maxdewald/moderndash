---
"moderndash": patch
---

`retry` | Fix | A negative or `NaN` `maxRetries` now calls the function once and rethrows its error, instead of throwing a generic "should never happen" error without calling it

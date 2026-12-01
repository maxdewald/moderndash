---
"moderndash": patch
---

`retry` | Fix | A negative or `NaN` `maxRetries` now calls the function once and rethrows its error. An error thrown by `onRetry` is no longer retried

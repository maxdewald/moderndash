---
"moderndash": minor
---

`difference` | Performance | 2.6× faster on small arrays, 1.8× faster on large arrays, 2.2× faster with a compare function, and 3.3–6.3× faster with more than two arrays. Small inputs skip the Set, small integer ids use a byte table, and the input arrays are no longer copied

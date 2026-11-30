---
"moderndash": minor
---

`difference` | Performance | 2.6× faster on small arrays, 1.8× faster on large arrays, 2.1× faster with a compare function, and 3.4–7.3× faster with more than two arrays. Small inputs skip the Set, small integer ids use a byte table, and the input arrays are no longer copied

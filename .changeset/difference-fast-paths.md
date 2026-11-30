---
"moderndash": minor
---

`difference` | Performance | 2.6× faster on small arrays, 1.9× faster on large arrays, 2.2× faster with a compare function, and 3.5–5.4× faster with more than two arrays. Small inputs skip the Set, small integer ids use a byte table, and the input arrays are no longer copied

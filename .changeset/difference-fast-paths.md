---
"moderndash": minor
---

`difference` | Performance | 2.6× faster on small arrays, 2.2× faster with a compare function, 1.9× faster when filtering a few values against many, and 1.4–1.5× faster with more than two arrays. Small inputs skip the Set and the other arrays are no longer copied into one

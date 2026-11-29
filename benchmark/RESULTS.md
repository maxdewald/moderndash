# Benchmark Results

Report generated on Node v26.13.1, linux/x64, AMD Ryzen 7 5800X 8-Core Processor.

Each batch runs the workload defined by its scenario. Compare batches per second only within the same scenario. Competitor ratios are relative to ModernDash; `~` marks overlapping latency intervals. When a baseline report is supplied, ModernDash ratios are relative to that baseline.

To reproduce from the repository root, run `npm ci`, `npm run build --workspace=package`, and `npm run bench:report --workspace=benchmark`. Results vary with the runtime and hardware.

| Scenario | Implementation | Batches/s | Latency RME (%) | Samples | Relative speed |
| --- | --- | ---: | ---: | ---: | --- |
| camelCase | moderndash | 14017.5 | 0.17 | 28036 | - |
| camelCase | radash | 7276.0 | 0.25 | 14553 | 0.52x |
| camelCase | lodash | 6268.4 | 0.31 | 12537 | 0.45x |
| chunk | lodash | 157669.3 | 0.26 | 315339 | 1.41x |
| chunk | remeda | 123200.9 | 0.24 | 246402 | 1.10x |
| chunk | moderndash | 111672.6 | 0.27 | 223346 | - |
| chunk | radash | 88184.6 | 0.35 | 176370 | 0.79x |
| count | moderndash | 724.5 | 0.78 | 1449 | - |
| count | lodash | 717.9 | 0.66 | 1436 | ~0.99x (overlapping intervals) |
| count | radash | 701.1 | 0.98 | 1403 | 0.97x |
| deburr | moderndash | 43208.6 | 0.16 | 86418 | - |
| deburr | lodash | 17306.4 | 0.19 | 34613 | 0.40x |
| difference | moderndash | 2644.0 | 0.31 | 5289 | - |
| difference | radash | 2160.1 | 0.43 | 4321 | 0.82x |
| difference | remeda | 2092.1 | 0.39 | 4185 | 0.79x |
| difference | lodash | 708.5 | 0.52 | 1418 | 0.27x |
| difference 4 arrays | moderndash | 2404.9 | 0.45 | 4810 | - |
| difference 4 arrays | lodash | 1583.0 | 0.33 | 3167 | 0.66x |
| difference compareFn | remeda | 6647.6 | 0.40 | 13296 | 1.65x |
| difference compareFn | lodash | 5099.8 | 0.36 | 10200 | 1.27x |
| difference compareFn | moderndash | 4019.7 | 0.37 | 8040 | - |
| dropRightWhile | moderndash | 2720294.1 | 0.37 | 5440589 | - |
| dropRightWhile | lodash | 1271255.4 | 1.12 | 2542511 | 0.47x |
| dropWhile | moderndash | 2941481.3 | 0.36 | 5882963 | - |
| dropWhile | lodash | 1203084.8 | 0.87 | 2406170 | 0.41x |
| escapeHtml | moderndash | 47337.1 | 0.23 | 94675 | - |
| escapeHtml | lodash | 29711.9 | 0.19 | 59424 | 0.63x |
| flatKeys | moderndash | 27093.7 | 0.16 | 54188 | - |
| flatKeys | radash | 9848.7 | 0.16 | 19698 | 0.36x |
| group | moderndash | 741494.0 | 0.41 | 1482988 | - |
| group | radash | 445225.2 | 0.67 | 890451 | 0.60x |
| group | remeda | 346652.3 | 0.34 | 693305 | 0.47x |
| group | lodash | 273933.3 | 0.26 | 547867 | 0.37x |
| hash | moderndash | 2811.8 | 0.56 | 5626 | - |
| intersection | remeda | 1071.1 | 0.42 | 2143 | 1.08x |
| intersection | moderndash | 988.4 | 0.52 | 1977 | - |
| intersection | lodash | 209.9 | 0.59 | 420 | 0.21x |
| intersectionWith | moderndash | 28.0 | 1.30 | 64 | - |
| intersectionWith | lodash | 26.5 | 1.50 | 64 | 0.95x |
| isEmpty: maps and sets | moderndash | 506802.6 | 0.13 | 1013606 | - |
| isEmpty: maps and sets | lodash | 5129.6 | 0.35 | 10260 | 0.01x |
| isEmpty: plain objects | moderndash | 764411.2 | 0.47 | 1528823 | - |
| isEmpty: plain objects | lodash | 362053.3 | 0.10 | 724107 | 0.47x |
| isEmpty: plain objects | radash | 225706.7 | 0.13 | 451414 | 0.30x |
| isEqual | moderndash | 515675.7 | 0.26 | 1031352 | - |
| isEqual | remeda | 405244.7 | 0.20 | 810490 | 0.79x |
| isEqual | radash | 166760.7 | 0.22 | 333522 | 0.32x |
| isEqual | lodash | 151523.8 | 0.20 | 303048 | 0.29x |
| isEqual: maps and sets | moderndash | 68548.0 | 0.15 | 137097 | - |
| isEqual: maps and sets | remeda | 44290.6 | 0.16 | 88582 | 0.65x |
| isEqual: maps and sets | lodash | 3188.3 | 0.40 | 6377 | 0.05x |
| isPlainObject | remeda | 591939.3 | 0.17 | 1183879 | 1.53x |
| isPlainObject | moderndash | 387495.4 | 0.10 | 774991 | - |
| isPlainObject | lodash | 75713.6 | 0.21 | 151428 | 0.20x |
| kebabCase | moderndash | 13755.3 | 0.25 | 27511 | - |
| kebabCase | lodash | 7639.3 | 0.25 | 15279 | 0.56x |
| kebabCase | radash | 7503.8 | 0.28 | 15008 | 0.55x |
| median | remeda | 78950.6 | 0.14 | 157902 | 1.02x |
| median | moderndash | 77392.3 | 0.19 | 154785 | - |
| move | moderndash | 6836.3 | 0.21 | 13673 | - |
| omit | moderndash | 90961.9 | 0.22 | 181924 | - |
| omit | remeda | 54792.6 | 0.30 | 109586 | 0.60x |
| omit | radash | 53554.1 | 0.21 | 107109 | 0.59x |
| omit | lodash | 20018.8 | 0.27 | 40038 | 0.22x |
| pascalCase | radash | 24051.9 | 0.25 | 48104 | 1.92x |
| pascalCase | moderndash | 12513.1 | 0.31 | 25027 | - |
| pick | moderndash | 163710.3 | 0.09 | 327429 | - |
| pick | radash | 122397.5 | 0.17 | 244796 | 0.75x |
| pick | remeda | 121912.7 | 0.15 | 243826 | 0.74x |
| pick | lodash | 19463.2 | 0.27 | 38927 | 0.12x |
| randomFloat: cryptographically secure | moderndash | 10193.3 | 0.50 | 20387 | - |
| randomInt: cryptographically secure | moderndash | 10110.0 | 0.49 | 20221 | - |
| range: consume prefix | radash | 88331.5 | 0.18 | 176663 | 6.43x |
| range: consume prefix | moderndash | 13735.8 | 0.85 | 27473 | - |
| range: consume prefix | lodash | 11636.6 | 0.55 | 23274 | 0.85x |
| range: materialize | moderndash | 12491.3 | 3.53 | 24983 | - |
| range: materialize | lodash | 7436.4 | 2.23 | 14873 | 0.60x |
| range: materialize | radash | 585.2 | 1.91 | 1171 | 0.05x |
| set: in-place | lodash | 43864.0 | 0.22 | 87728 | 1.43x |
| set: in-place | moderndash | 30725.9 | 0.25 | 61452 | - |
| shuffle | moderndash | 303060.9 | 0.18 | 606122 | - |
| shuffle | lodash | 240120.1 | 0.43 | 480241 | 0.79x |
| shuffle | radash | 20379.8 | 0.19 | 40760 | 0.07x |
| snakeCase | moderndash | 14628.3 | 0.28 | 29257 | - |
| snakeCase | radash | 5768.2 | 0.16 | 11537 | 0.39x |
| sort | radash | 52.0 | 1.20 | 105 | 1.18x |
| sort | moderndash | 43.9 | 1.69 | 88 | - |
| sort | lodash | 30.3 | 2.82 | 64 | 0.69x |
| splitWords | moderndash | 2102396.3 | 0.18 | 4204793 | - |
| splitWords | lodash | 913062.0 | 0.17 | 1826124 | 0.43x |
| takeRightWhile | moderndash | 4559.3 | 0.28 | 9119 | - |
| takeRightWhile | lodash | 2628.0 | 0.09 | 5256 | 0.58x |
| takeWhile | remeda | 7646.7 | 0.27 | 15294 | 1.30x |
| takeWhile | moderndash | 5886.8 | 0.25 | 11774 | - |
| takeWhile | lodash | 2540.4 | 0.35 | 5081 | 0.43x |
| titleCase | moderndash | 11091.9 | 0.28 | 22185 | - |
| titleCase | radash | 9473.2 | 0.23 | 18947 | 0.85x |
| titleCase | lodash | 6502.9 | 0.24 | 13006 | 0.59x |
| trim | moderndash | 56187.1 | 0.23 | 112375 | - |
| trim | radash | 13947.0 | 0.16 | 27895 | 0.25x |
| trim | lodash | 12062.0 | 0.30 | 24124 | 0.21x |
| trimStart | moderndash | 23901.2 | 0.16 | 47803 | - |
| trimStart | lodash | 5141.3 | 0.33 | 10283 | 0.22x |
| truncate | moderndash | 41292.6 | 0.18 | 82586 | - |
| truncate | lodash | 10109.6 | 0.22 | 20220 | 0.24x |
| unescapeHtml | moderndash | 37729.1 | 0.18 | 75459 | - |
| unescapeHtml | lodash | 25977.0 | 0.16 | 51954 | 0.69x |
| unique | moderndash | 55799.5 | 0.20 | 111600 | - |
| unique | remeda | 55360.2 | 0.25 | 110721 | 0.99x |
| unique | lodash | 48241.5 | 0.20 | 96484 | 0.86x |
| unique | radash | 16157.1 | 0.24 | 32315 | 0.29x |
| unique | rambda | 11731.0 | 0.25 | 23463 | 0.21x |
| unique with custom compare function | moderndash | 1981.3 | 0.41 | 3963 | - |
| unique with custom compare function | lodash | 1793.6 | 0.41 | 3588 | 0.91x |
| unique with custom compare function | rambda | 1678.7 | 0.30 | 3358 | 0.85x |
| unique with custom compare function | remeda | 1078.7 | 0.45 | 2158 | 0.54x |

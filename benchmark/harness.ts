const smoke = import.meta.env.VITE_BENCH_SMOKE === '1'
export const timing = smoke
    ? {
            time: 10,
            warmupTime: 5,
            iterations: 5,
            warmupIterations: 2,
        }
    : {
            time: Number(import.meta.env.VITE_BENCH_TIME ?? 2000),
            warmupTime: 500,
        }

const sink: unknown[] = Array.from({ length: 8 })
let cursor = 0

export function consume(value: unknown): void {
    sink[cursor++ & 7] = value
}

import type { MinimumLengthArray } from 'type-fest'

export type CompareFunction<TArrays extends MinimumLengthArray<unknown[], 2>> = (a: TArrays[0][number], b: ArrayTail<TArrays>[number][number]) => boolean
export type ArrayTail<TArray extends unknown[]> = TArray extends [unknown, ...infer U] ? U : never

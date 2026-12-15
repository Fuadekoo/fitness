/** The Amharic bundle must have exactly the same keys as the English one. */
export type Shape<T> = { [K in keyof T]: T[K] extends string ? string : Shape<T[K]> };

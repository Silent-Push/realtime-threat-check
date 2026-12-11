
// Sequence generator function (commonly referred to as "range", cf. Python, Clojure, etc.)
export const range = (start = 0, stop = 99, step = 1) =>
    Array.from(
        {length: Math.ceil((stop - start) / step)},
        (_, i) => start + i * step,
    );
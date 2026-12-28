export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export const nDays = (n: number) => plural(n, "dia", "dias");

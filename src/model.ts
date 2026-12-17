export const base = {
  price: 40,
  income: 4,
  gain: 2,
  factor: 1.35,
  step: 15,
  multiplier: 1,
  rebirth: 0,
  bonus: 50,
  activity: 100,
  levels: 12,
  linear: false,
};
export type Config = typeof base;
export type Field = Exclude<keyof Config, "linear">;
export const fields: Record<Field, [string, number, number]> = {
  price: ["First price", 1, 100000],
  income: ["Coins / sec", 0.1, 10000],
  gain: ["Gain / level", 0, 10000],
  factor: ["Price ratio", 1, 3],
  step: ["Price step", 0, 10000],
  levels: ["Target level", 2, 40],
  multiplier: ["Multiplier", 0.1, 50],
  activity: ["Active %", 1, 100],
  rebirth: ["Rebirths", 0, 20],
  bonus: ["Bonus % each", 0, 500],
};
export const keys = Object.keys(fields) as Field[];
export function valid(c: any): c is Config {
  return (
    !!c &&
    Object.keys(c).length === keys.length + 1 &&
    typeof c.linear === "boolean" &&
    keys.every((k) => {
      const v = c[k],
        [, min, max] = fields[k];
      return (
        Number.isFinite(v) &&
        v >= min &&
        v <= max &&
        (!["levels", "rebirth"].includes(k) || Number.isInteger(v))
      );
    })
  );
}
export function cost(c: Config, n: number) {
  return c.linear ? c.price + c.step * n : c.price * c.factor ** n;
}
export function rate(c: Config, n: number) {
  return (
    ((c.income + n * c.gain) *
      c.multiplier *
      (1 + (c.rebirth * c.bonus) / 100) *
      c.activity) /
    100
  );
}
export function project(c: Config) {
  let total = 0;
  return Array.from({ length: c.levels }, (_, n) => {
    const price = cost(c, n),
      income = rate(c, n),
      wait = price / income;
    total += wait;
    return { price, income, wait, total };
  });
}
export const examples: Record<string, Config> = {
  "Lunar foundry": base,
  "Paper mill": { ...base, linear: true, step: 12, price: 30 },
  "Deep orbit": { ...base, factor: 1.9 },
  "Sun orchard": { ...base, gain: 12, factor: 1.05 },
  "Second wind": { ...base, rebirth: 1 },
  "Night shift": { ...base, activity: 40 },
};

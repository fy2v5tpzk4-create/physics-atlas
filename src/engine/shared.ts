import type { Field, Metric, Model, Values } from "../core/types";

export const field = (
  key: string,
  en: string,
  zh: string,
  unit: string,
  min: number,
  max: number,
  step: number,
  value: number,
): Field => ({ key, label: [en, zh], unit, min, max, step, value });
export const metric = (
  key: string,
  en: string,
  zh: string,
  unit: string,
): Metric => ({
  key,
  label: [en, zh],
  unit,
});
export const gravity = field(
  "gravity",
  "Gravity",
  "重力加速度",
  "m/s²",
  1,
  20,
  0.01,
  9.81,
);
export function checked(model: Model): Model {
  function guard(p: Values) {
    for (const { key, min, max, step } of model.fields) {
      if (
        !Number.isFinite(p[key]) ||
        p[key] < min ||
        p[key] > max ||
        (min === 0 && max === 1 && step === 1 && !Number.isInteger(p[key]))
      )
        throw new RangeError(key);
    }
  }
  return {
    ...model,
    init(p) {
      guard(p);
      return model.init(p);
    },
    step(s, p, dt) {
      guard(p);
      if (!(dt > 0 && dt <= 1 / 30)) throw new RangeError("dt");
      return s.done ? s : model.step(s, p, dt);
    },
    read(s, p) {
      guard(p);
      return model.read(s, p);
    },
  };
}

export const tick = (s: Values, _p: Values, h: number) => ({ t: s.t + h });

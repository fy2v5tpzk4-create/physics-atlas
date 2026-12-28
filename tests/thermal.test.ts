import { expect, it } from "vitest";
import { models, profile } from "../src/modules/thermal/models";
import type { Values } from "../src/core/types";

function observe(id: keyof typeof models, t: number, input: Values = {}) {
  const m = models[id];
  const p = {
    ...Object.fromEntries(m.fields.map((f) => [f.key, f.value])),
    ...input,
  };
  return m.read({ t }, p);
}
it("C01 gives 10 K after 900 J in aluminium and a larger rise in copper", () => {
  const r = observe("heat", 10);
  expect(r.temperature).toBe(30);
  expect(r.gain).toBe(900);
  expect(r.lost).toBe(0);
  expect(observe("heat", 10, { copper: 1 }).temperature).toBeCloseTo(
    20 + 900 / 38.5,
    10,
  );
});
it("C01 energy closes with heat leak and terminal clipping", () => {
  const r = observe("heat", 90, { loss: 1 });
  expect(r.gain + r.lost).toBeCloseTo(8100, 9);
  expect(r.temperature).toBeCloseTo(20 + 90 * (1 - 1 / Math.E), 10);
  const m = models.heat,
    p = { mass: 0.1, heater: 90, loss: 0, copper: 0 };
  let s = m.init(p);
  for (let i = 0; i < 75 * 240; i++) s = m.step(s, p, 1 / 240);
  expect(s).toMatchObject({ t: 75, done: 1 });
  expect(m.read(s, p).temperature).toBe(95);
  expect(m.step({ t: 1800, done: 0 }, { ...p, loss: 2 }, 1 / 240).done).toBe(0);
});
it("C02 reduces excess temperature by exp(−1) after one time constant", () => {
  const a = observe("cooling", 50),
    b = observe("cooling", 50, { jacket: 1 });
  expect(a.temperature).toBeCloseTo(20 + 60 / Math.E, 11);
  expect(a.temperature).toEqual(b.other);
  expect(a.other).toEqual(b.temperature);
  expect(a.logRatio).toBe(-1);
  expect(b.tau / a.tau).toBe(4);
  expect(b.lost).toBeCloseTo((80 - b.temperature) * 200, 9);
});
it("C03 constant-temperature fusion and boiling plateaus conserve mass", () => {
  const a = observe("phase", 3.34);
  expect(a.temperature).toBe(0);
  expect(a.ice).toBeCloseTo(50, 10);
  const b = observe("phase", 6.68 + 8.36 + 22.56);
  expect(b.temperature).toBe(100);
  expect(b.steam).toBeCloseTo(50, 10);
  for (const t of [0, 3, 6.68, 10, 15.04, 25, 60.16]) {
    const f = observe("phase", t),
      r = observe("phase", 60.16 - t, { reverse: 1 });
    expect(f.ice + f.liquid + f.steam).toBeCloseTo(100, 11);
    for (const k of ["temperature", "ice", "liquid", "steam"])
      expect(f[k]).toBeCloseTo(r[k], 9);
  }
});
it("C03 clips the last energy step on either path", () => {
  for (const reverse of [0, 1]) {
    const m = models.phase,
      p = { rate: 500, mass: 0.01, reverse };
    const s = m.step({ t: 60.159, done: 0 }, p, 1 / 240);
    expect(s.done).toBe(1);
    const r = m.read(s, p);
    expect(r.energy).toBeCloseTo(reverse ? -30080 : 30080, 9);
    expect(r.steam).toBe(reverse ? 0 : 100);
  }
});
it("C04 verifies fixed T, fixed V and fixed pressure transformations", () => {
  const base = observe("gas", 0);
  expect(base.pressure).toBe(100);
  expect(observe("gas", 0, { volume: 2 }).pressure).toBe(50);
  expect(observe("gas", 0, { temperature: 450 }).pressure).toBe(150);
  const c = observe("gas", 0, { loaded: 1, temperature: 450 });
  expect(c.volume).toBe(1.5);
  expect(c.ratio).toBeCloseTo(base.ratio, 12);
});
it("C05 steady gradient and heat flow satisfy Fourier’s law", () => {
  const s = observe("conduction", 0);
  expect(s.temperature).toBe(50);
  expect(s.gradient).toBe(-600);
  expect(s.flow).toBeCloseTo(12.3, 11);
  expect(observe("conduction", 0, { copper: 1 }).flow).toBeCloseTo(24, 11);
});
it("C05 transient satisfies both reservoirs and the heat balance of a rod slice", () => {
  const p = { hot: 80, cold: 20, copper: 1, transient: 1, length: 0.1 };
  for (const t of [0, 3, 30]) {
    expect(profile(p, t, 0).temperature).toEqual(80);
    expect(profile(p, t, 1).temperature).toBeCloseTo(20, 11);
  }
  const x = 0.33,
    t = 6,
    dt = 0.0001,
    dx = 0.00001;
  const rate =
    (profile(p, t + dt, x).temperature - profile(p, t - dt, x).temperature) /
    (2 * dt);
  const net =
    (profile(p, t, x - dx).flow - profile(p, t, x + dx).flow) /
    (2 * dx * p.length);
  expect(net).toBeCloseTo(3450000 * 1e-4 * rate, 5);
});
it("thermodynamic models validate field ranges and finite corner outputs", () => {
  for (const m of Object.values(models)) {
    for (let i = 0; i < 2 ** m.fields.length; i++) {
      const p = Object.fromEntries(
        m.fields.map((f, j) => [f.key, (i >> j) & 1 ? f.max : f.min]),
      );
      const s = m.step(m.init(p), p, 1 / 240);
      const r = m.read(s, p);
      expect(m.metrics.every((k) => Number.isFinite(r[k.key]))).toBe(true);
      expect(() => m.init({ ...p, [m.fields[0].key]: NaN })).toThrow();
    }
  }
});

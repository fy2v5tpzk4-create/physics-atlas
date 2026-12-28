import { describe, expect, it } from "vitest";
import { models, railEnd } from "../src/modules/electromagnetism/models";
import type { Values } from "../src/core/types";

function trial(
  id: keyof typeof models,
  overrides: Values = {},
  seconds = 0,
  hz = 240,
) {
  const model = models[id];
  const p = {
    ...Object.fromEntries(model.fields.map((f) => [f.key, f.value])),
    ...overrides,
  };
  let state = model.init(p);
  for (let n = 0; n < Math.round(seconds * hz) && !state.done; n++)
    state = model.step(state, p, 1 / hz);
  return { ...model.read(state, p), ...state };
}
describe("B04 electric power", () => {
  it("balances matched-load power against internal losses", () => {
    expect(trial("power", {}, 10)).toMatchObject({
      power: 3,
      loss: 3,
      efficiency: 50,
      voltage: 3,
      current: 1,
    });
    expect(trial("power", {}, 10).energy).toBeCloseTo(30, 10);
  });
  it("reaches the maximum at R = r and satisfies Joule heating identities", () => {
    for (const internal of [0.5, 3, 10])
      for (const emf of [1, 6, 12]) {
        const peak = emf ** 2 / (4 * internal);
        for (const load of [0.5, 1, 2, 3, 4, 9, 10, 20]) {
          const a = trial("power", { load, internal, emf });
          expect(a.power).toBeCloseTo(a.current ** 2 * load, 12);
          expect(a.power).toBeCloseTo(a.voltage ** 2 / load, 12);
          expect(a.input).toBeCloseTo(a.loss + a.power, 12);
          if (load === internal) expect(a.power).toBeCloseTo(peak, 12);
          else expect(a.power).toBeLessThan(peak);
        }
      }
  });
});
describe("B05 RC circuit", () => {
  it("tracks complementary capacitor voltages and opposite currents", () => {
    const a = trial("rc", {}, 1),
      b = trial("rc", { discharge: 1 }, 1);
    expect(a.tau).toBe(1);
    expect(b.vc).toBeCloseTo(6 / Math.E, 11);
    expect(a.vc + b.vc).toBeCloseTo(6, 12);
    expect(a.current + b.current).toBeCloseTo(0, 12);
    expect(a.current).toBeCloseTo((6 - a.vc) / 1000, 12);
    expect(b.current).toBeLessThan(0);
  });
  it("balances work, stored energy and Joule heat for limiting times and component values", () => {
    for (const capacitance of [0.5, 3])
      for (const resistance of [1, 5])
        for (const t of [0, 0.05, 2, 80]) {
          const p = { capacitance, resistance, voltage: 12 };
          const a = trial("rc", p, t),
            b = trial("rc", { ...p, discharge: 1 }, t);
          expect(a.stored + a.heat).toBeCloseTo(a.work, 12);
          expect(b.stored + b.heat).toBeCloseTo((72 * capacitance) / 1000, 12);
          expect(b.work).toBe(0);
        }
  });
});
describe("B06 local magnetic field", () => {
  it("uses the right-hand rule and inverse radius for a wire", () => {
    expect(trial("magnet", { wire: 1 }).bx).toBeCloseTo(-20, 12);
    const q = trial("magnet", { wire: 1, x: 4, y: 3 });
    expect(q.strength).toBeCloseTo(12, 12);
    expect(q.bx * 4 + q.by * 3).toBeCloseTo(0, 12);
    expect(q.by).toBeGreaterThan(0);
    expect(trial("magnet", { wire: 1, y: 6 }).strength).toBeCloseTo(10, 12);
  });
  it("reproduces B = μ₀m/(4πr³) on the equatorial plane with 5 cm pole distance", () => {
    const eq = trial("magnet");
    expect(eq.bx).toBeCloseTo(-80, 11);
    expect(eq.by).toBe(0);
    const a = trial("magnet", { x: 5 }),
      b = trial("magnet", { x: -5 });
    expect(a.by).toBeGreaterThan(0);
    expect(a.by).toBeCloseTo(-b.by, 12);
    expect(a.bx).toBeCloseTo(b.bx, 12);
  });
  it("reverses both field components when polarity switches", () => {
    for (const wire of [0, 1]) {
      const a = trial("magnet", { x: 7, wire }),
        b = trial("magnet", { x: 7, wire, reverse: 1 });
      expect(a.bx + b.bx).toBeCloseTo(0, 12);
      expect(a.by + b.by).toBeCloseTo(0, 12);
      expect(a.strength).toBeCloseTo(b.strength, 12);
    }
  });
});
describe("B07 Faraday induction", () => {
  it("zero emf at maximum flux and for a stationary magnet", () => {
    const centre = trial("induction", {}, 2);
    expect(centre.flux).toBeCloseTo(20e-6, 12);
    expect(centre.linkage).toBeCloseTo(0.004, 12);
    expect(centre.emf).toBeCloseTo(0, 12);
    expect(trial("induction", { speed: 0 }, 5).emf).toBeCloseTo(0, 12);
  });
  it("the signed induced voltage integrates to the negative change of flux linkage", () => {
    for (const speed of [0.05, -0.05])
      for (const reverse of [0, 1]) {
        const p = {
          speed,
          reverse,
          initial: -speed * 2,
          turns: 500,
          field: 40,
        };
        const h = 1 / 480;
        const model = models.induction;
        let s = model.init(p),
          a = model.read(s, p),
          area = 0;
        const initial = a.linkage;
        for (let i = 0; i < 960; i++) {
          s = model.step(s, p, h);
          const b = model.read(s, p);
          area += (h * (a.emf + b.emf)) / 2;
          a = b;
        }
        expect(Math.abs(area + a.linkage - initial)).toBeLessThan(1e-8);
      }
  });
  it("resolves Lenz's sign, speed, winding count and polarity", () => {
    const a = trial("induction").emf;
    expect(a).toBeLessThan(0);
    expect(trial("induction", { speed: -0.05 }).emf).toBeCloseTo(-a, 12);
    expect(trial("induction", { turns: 400 }).emf).toBeCloseTo(2 * a, 12);
    expect(trial("induction", { reverse: 1 }).emf).toBeCloseTo(-a, 12);
    expect(trial("induction", { speed: 0.1 }).emf).toBeCloseTo(2 * a, 12);
  });
  it("shortens the last step for either rail endpoint", () => {
    for (const hz of [30, 240, 480])
      for (const speed of [-0.13, 0.13]) {
        const r = trial("induction", { initial: 0, speed }, 3, hz);
        expect(r.done).toBe(1);
        expect(r.x).toBeCloseTo(Math.sign(speed) * railEnd, 12);
        expect(r.t).toBeCloseTo(railEnd / Math.abs(speed), 12);
      }
  });
});
it("rejects invalid electrical settings", () => {
  for (const id of Object.keys(models) as (keyof typeof models)[]) {
    for (const f of models[id].fields)
      expect(() => trial(id, { [f.key]: f.max + f.step })).toThrow(RangeError);
  }
});

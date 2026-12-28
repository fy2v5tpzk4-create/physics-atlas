import { describe, it, expect } from "vitest";
import { ids, type Id, type Values } from "../src/core/types";
import { models, hydrostatic, refract, resistors } from "../src/engine";

function simulate(
  id: Id,
  overrides: Values = {},
  duration = 0,
  frequency = 240,
) {
  const model = models[id];
  const p: Values = {
    ...Object.fromEntries(model.fields.map((f) => [f.key, f.value])),
    ...overrides,
  };
  let s = model.init(p);
  for (let i = 0; i < Math.round(duration * frequency); i++)
    s = model.step(s, p, 1 / frequency);
  return { ...model.read(s, p), ...s };
}

describe("reference cases in SI", () => {
  it("vacuum", () =>
    expect(simulate("fall", {}, 2).displacement).toBeCloseTo(19.62, 10));
  it("pendulum small-angle limit", () =>
    expect(simulate("pendulum", { angle: 1 }).period).toBeCloseTo(2.006, 3));
  it("2 N load", () =>
    expect(
      simulate("spring", { k: 100, mass: 0.2, gravity: 10 }).equilibrium,
    ).toBeCloseTo(0.02, 12));
  it("6 V across 3 Ω", () => expect(simulate("ohm").current).toBe(2));
  it("series", () => expect(resistors(2, 3).series).toBe(5));
  it("parallel", () => expect(resistors(2, 3).parallel).toBeCloseTo(1.2, 12));
  it("hydrostatic pressure", () =>
    expect(hydrostatic(1000, 9.81, 1, 0.001).pressure).toBe(9810));
  it("buoyancy", () =>
    expect(hydrostatic(1000, 9.81, 1, 0.001).buoyancy).toBeCloseTo(9.81, 12));
  it("refraction", () =>
    expect(refract(1, 1.5, 30).angle).toBeCloseTo(19.47, 2));
  it("critical angle", () =>
    expect(refract(1.5, 1, 50).critical).toBeCloseTo(41.81, 2));
});

for (const id of ids)
  describe(id, () => {
    const m = models[id];
    it("rejects invalid fields and time steps", () => {
      const defaults = Object.fromEntries(
        m.fields.map((f) => [f.key, f.value]),
      );
      for (const f of m.fields)
        for (const value of [NaN, Infinity, f.min - 1, f.max + 1]) {
          expect(() => m.init({ ...defaults, [f.key]: value })).toThrow(
            RangeError,
          );
        }
      for (const dt of [NaN, -0.1, 0, 1])
        expect(() => m.step(m.init(defaults), defaults, dt)).toThrow(
          RangeError,
        );
    });
    it("parameter corners produce finite or explicitly optional readings", () => {
      // Preserve exhaustive corner coverage for small models. Builder slots
      // are topology codes. Test both extremes and vary each slot separately
      // here. Connectivity and component combinations have a dedicated suite.
      const n = m.fields.length;
      const masks =
        n <= 10
          ? Array.from({ length: 2 ** n }, (_, i) => i)
          : [
              0,
              2 ** n - 1,
              ...m.fields.flatMap((_, j) => [2 ** j, 2 ** n - 1 - 2 ** j]),
            ];
      for (const i of masks) {
        const p = Object.fromEntries(
          m.fields.map((f, j) => [f.key, i & (1 << j) ? f.max : f.min]),
        );
        const r = simulate(id, p, 1);
        expect(
          m.metrics.every(
            ({ key, optional }) =>
              Number.isFinite(r[key]) ||
              (optional === true && Number.isNaN(r[key])),
          ),
        ).toBe(true);
      }
    });
    it("stable across time steps for default parameters", () => {
      const a = simulate(id, {}, 2, 120),
        b = simulate(id, {}, 2, 480);
      for (const { key, optional } of m.metrics) {
        if (optional && Number.isNaN(a[key])) expect(b[key]).toBeNaN();
        else expect(a[key]).toBeCloseTo(b[key], 5);
      }
    });
  });

describe("independent checks", () => {
  it("vacuum impact event, mass independence and mechanical energy", () => {
    const a = simulate("fall", { mass: 0.1, velocity: -10 }, 10);
    const b = simulate("fall", { mass: 5, velocity: -10 }, 10);
    expect(a.t).toBeCloseTo((10 + Math.sqrt(100 + 2 * 9.81 * 30)) / 9.81, 10);
    expect(a.t).toBe(b.t);
    expect(b.kinetic).toBeCloseTo(5 * (9.81 * 30 + 50), 8);
    expect(b.y).toBe(0);
    expect(b.done).toBe(1);
  });
  it("quadratic drag from rest agrees with tanh; drag opposes upward motion", () => {
    const p = { air: 1, density: 2, cd: 2, mass: 0.1, area: 0.1, height: 100 };
    const a = simulate("fall", p, 0.25),
      terminal = Math.sqrt(9.81 / 2);
    expect(a.velocity).toBeCloseTo(
      terminal * Math.tanh((0.25 * 9.81) / terminal),
      7,
    );
    expect(a.kinetic + a.potential).toBeLessThan(0.1 * 9.81 * 100);
    expect(simulate("fall", { ...p, velocity: -10 }).drag).toBeGreaterThan(0);
  });
  it("nonlinear period agrees with interpolated quarter swing", () => {
    const p = { angle: 85 };
    const initial = simulate("pendulum", p);
    const i = Math.floor((initial.period * 240) / 4);
    const a = simulate("pendulum", p, i / 240),
      b = simulate("pendulum", p, (i + 1) / 240);
    expect(a.theta).toBeGreaterThan(0);
    expect(b.theta).toBeLessThan(0);
    expect((4 * (i + a.theta / (a.theta - b.theta))) / 240).toBeCloseTo(
      initial.period,
      6,
    );
    expect(initial.period).toBeGreaterThan(2.25);
  });
  it("undamped pendulum conserves energy over 100 s; damping removes it", () => {
    const e = simulate("pendulum").potential;
    const a = simulate("pendulum", {}, 100),
      b = simulate("pendulum", { damping: 0.1 }, 100);
    expect(a.kinetic + a.potential).toBeCloseTo(e, 7);
    expect(b.kinetic + b.potential).toBeLessThan(0.001 * e);
  });
  it("spring conserves energy and stops at the elastic limit before overextension", () => {
    const a = simulate("spring", {}, 0.24);
    expect(a.elastic + 0.5 * 0.5 * a.velocity ** 2).toBeCloseTo(
      a.weight * a.extension,
      10,
    );
    const b = simulate("spring", { k: 20, mass: 1, gravity: 20 }, 2);
    expect(b.done).toBe(1);
    expect(b.extension).toBe(0.4);
    expect(b.force).toBe(8);
    expect(b.t).toBeLessThan(0.3);
  });
  it("lever equilibrium and both loads on same side", () => {
    const a = simulate("lever", { mass2: 2, right: 1.3 });
    expect(a.balanced).toBe(1);
    expect(a.reaction).toBeCloseTo(3 * 9.81, 10);
    const b = simulate("lever", { pivot: 0, left: 1, right: 1 });
    expect(b.net).toBeCloseTo(-19.62, 10);
    expect(b.ccw).toBe(0);
    expect(simulate("lever", { left: 1, right: 1 }).net).toBe(0);
  });
  it("open switch disconnects load; source energy equals dissipated energy", () => {
    expect(simulate("ohm", { closed: 0 }, 5)).toMatchObject({
      voltage: 0,
      current: 0,
      power: 0,
      energy: 0,
    });
    const a = simulate("ohm", {}, 5);
    expect(a.energy).toBeCloseTo(5 * 6 * a.current, 10);
    expect(a.power).toBe(a.current ** 2 * a.resistance);
  });
  it("reference kernels handle boundaries", () => {
    expect(() => resistors(0, 1)).toThrow();
    expect(() => hydrostatic(1000, 10, -1, 1)).toThrow();
    expect(refract(1.5, 1, 45).angle).toBeNull();
    expect(() => refract(1, 1, 91)).toThrow();
  });
});

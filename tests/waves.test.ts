import { describe, expect, test } from "vitest";
import { models, lightAt, shape, offset } from "../src/modules/waves/models";
import { catalog } from "../src/modules/waves/catalog";
import { lessons } from "../src/modules/waves/lessons";
import type { Values } from "../src/core/types";
type Id = keyof typeof models;
function read(id: Id, settings: Values = {}, t = 0) {
  const model = models[id];
  const p = {
    ...Object.fromEntries(model.fields.map((f) => [f.key, f.value])),
    ...settings,
  };
  return model.read({ ...model.init(p), t }, p);
}
for (const id of Object.keys(models) as Id[]) {
  test(id + " catalog, units, field bounds and lessons", () => {
    const m = models[id],
      l = lessons[id];
    expect(l.steps).toHaveLength(4);
    expect(l.check[0]).toMatch(/[0-9]/);
    expect(l.check[1]).toMatch(/[\u4e00-\u9fff]/);
    const keys = [
      "t",
      ...m.fields.map((f) => "p." + f.key),
      ...m.metrics.map((f) => f.key),
    ];
    for (const k of catalog[id].axes) expect(keys).toContain(k);
    for (const f of m.fields) {
      expect(() => read(id, { [f.key]: f.min - 1 })).toThrow(RangeError);
      expect(() => read(id, { [f.key]: f.max + 1 })).toThrow(RangeError);
      expect(() => read(id, { [f.key]: NaN })).toThrow(RangeError);
    }
    for (let mask = 0; mask < 2 ** m.fields.length; mask++) {
      const p = Object.fromEntries(
        m.fields.map((f, i) => [f.key, mask & (1 << i) ? f.max : f.min]),
      );
      const s = m.init(p);
      const row = m.read(m.step(s, p, 1 / 240), p);
      expect(Object.values(row).every(Number.isFinite)).toBe(true);
      expect(Object.keys(row).sort()).toEqual(
        m.metrics.map((f) => f.key).sort(),
      );
    }
  });
}
describe("E01 travelling wave", () => {
  test("crest moves one wavelength in one period", () => {
    const r = read("wave");
    expect(r.speed).toBe(2);
    expect(r.period).toBe(0.5);
    expect(read("wave", { probe: 1.5 }, 0.25).displacement).toBeCloseTo(
      r.displacement,
      12,
    );
    expect(read("wave", { longitudinal: 1 }, 0.25).displacement).toBeCloseTo(
      -0.04,
      12,
    );
  });
  test("particle velocity is the derivative, not propagation speed", () => {
    const p = { frequency: 2, wavelength: 1, amplitude: 0.04 };
    expect(read("wave", {}, 0.125).velocity).toBeCloseTo(
      (offset(p, 0.125001, 1) - offset(p, 0.124999, 1)) / 2e-6,
      9,
    );
  });
});
describe("E02 superposition", () => {
  test("in phase, quadrature and cancellation", () => {
    expect(read("interference", { phase: 0 }).resultant).toBeCloseTo(0.06, 14);
    expect(read("interference").resultant).toBeCloseTo(0.03 * Math.SQRT2, 14);
    expect(read("interference", { phase: 180 }, 0.041).resultant).toBe(0);
    expect(read("interference", { phase: 180, b: 0.02 }).resultant).toBeCloseTo(
      0.01,
      14,
    );
  });
  test("unequal waves sum at all positions", () => {
    for (const probe of [0.2, 1, 4]) {
      const r = read("interference", { probe, a: 0.015, phase: 55 }, 0.71);
      expect(r.displacement).toBeCloseTo(r.first + r.second, 14);
      expect(Math.abs(r.displacement)).toBeLessThanOrEqual(r.resultant);
    }
  });
});
describe("E03 forced mode", () => {
  test("fixed ends, nodes, natural frequency and damped peak", () => {
    const r = read("standing");
    expect(r.natural).toBe(2);
    expect(r.amplitude).toBeCloseTo(0.015, 13);
    expect(read("standing", { drive: r.peak }).amplitude).toBeGreaterThan(
      r.amplitude,
    );
    for (const position of [0, 50, 100])
      expect(read("standing", { position }, 0.03).displacement).toBeCloseTo(
        0,
        13,
      );
  });
  test("fixed-free boundary changes mode spectrum and slope", () => {
    const p = { mode: 2, free: 1 };
    expect(read("standing", p).natural).toBe(1.5);
    expect(shape(p, 1)).toBe(-1);
    expect(shape(p, 1 - 1e-6)).toBeCloseTo(shape(p, 1 + 1e-6), 12);
    expect(() => read("standing", { mode: 2.5 })).toThrow();
  });
});
describe("E04 diffraction", () => {
  test("on-axis limit, first dark fringe, symmetry and scale", () => {
    const r = read("diffraction");
    expect(r.intensity).toBe(1);
    expect(r.central).toBeCloseTo(10, 3);
    expect(read("diffraction", { offset: r.minimum }).intensity).toBeLessThan(
      1e-28,
    );
    expect(read("diffraction", { distance: 2 }).central).toBeCloseTo(
      r.central * 2,
      12,
    );
    expect(read("diffraction", { offset: -7 }).intensity).toEqual(
      read("diffraction", { offset: 7 }).intensity,
    );
  });
  test("a half-order offset gives 4/π²", () => {
    const p = { light: 500, distance: 1, width: 0.1 };
    const x = 1000 * Math.tan(Math.asin(0.0025));
    expect(lightAt(p, x)).toBeCloseTo(4 / Math.PI ** 2, 13);
  });
});
describe("E05 sound with moving endpoints", () => {
  test("passing a stationary observer", () => {
    expect(read("doppler").received).toBeCloseTo(1.7, 12);
    expect(read("doppler", {}, 8.5).received).toBeNaN();
    expect(read("doppler", {}, 9).received).toBeCloseTo((1.5 * 340) / 380, 12);
    expect(read("doppler", { observer: 40 }, 40).received).toBe(1.5);
  });
  test("reception repeats at the observed period on each side", () => {
    for (const t of [1, 12]) {
      const p = { observer: -15 };
      const r = read("doppler", p, t);
      expect(read("doppler", p, t + 1 / r.received).signal).toBeCloseTo(
        r.signal,
        11,
      );
    }
  });
});

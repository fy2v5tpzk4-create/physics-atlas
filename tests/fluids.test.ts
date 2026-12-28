import { describe, it, expect } from "vitest";
import { models, hydrostatic } from "../src/modules/fluids/models";
import type { Values } from "../src/core/types";

function read(id: keyof typeof models, fields: Values = {}) {
  const model = models[id];
  const p = {
    ...Object.fromEntries(model.fields.map((f) => [f.key, f.value])),
    ...fields,
  };
  return model.read(model.init(p), p);
}

describe("F01 pressure", () => {
  it("distinguishes gauge and absolute pressure at the surface and at depth", () => {
    expect(read("pressure", { depth: 0 })).toEqual({
      gauge: 0,
      absolute: 101325,
    });
    expect(read("pressure")).toEqual({ gauge: 9810, absolute: 111135 });
    expect(read("pressure", { surface: 70000 })).toEqual({
      gauge: 9810,
      absolute: 79810,
    });
  });
  it("matches weight per unit area for a column of oil", () => {
    const area = 0.1,
      volume = 0.3,
      weight = volume * 800 * 10;
    expect(
      read("pressure", { density: 800, gravity: 10, depth: 3 }).gauge,
    ).toBeCloseTo(weight / area, 10);
  });
  it("rejects invalid domains", () => {
    expect(() => hydrostatic(0, 9.81, 1, 0.01)).toThrow(RangeError);
    expect(() => read("pressure", { depth: -1 })).toThrow(RangeError);
  });
});

describe("F02 buoyancy", () => {
  it("has partial immersion, neutral, and mesh-supported regimes", () => {
    expect(read("buoyancy", { mass: 0.5 })).toMatchObject({
      fraction: 50,
      support: 0,
      displaced: 0.5,
      objectDensity: 500,
    });
    expect(read("buoyancy")).toMatchObject({
      fraction: 100,
      buoyancy: 9.81,
      weight: 9.81,
      support: 0,
    });
    expect(read("buoyancy", { mass: 2 })).toMatchObject({
      fraction: 100,
      buoyancy: 9.81,
      weight: 19.62,
      support: 9.81,
    });
  });
  it("balances all vertical forces and displaces the measured volume", () => {
    for (const mass of [0.1, 0.28, 0.75, 1, 1.35, 2.4, 3])
      for (const density of [600, 800, 1000, 1500])
        for (const volume of [0.25, 1, 1.5, 2]) {
          const r = read("buoyancy", { mass, density, volume });
          expect(r.buoyancy + r.support).toBeCloseTo(r.weight, 11);
          expect(r.fraction).toBeCloseTo(
            Math.min(1, r.objectDensity / density) * 100,
            10,
          );
          expect(r.buoyancy).toBeCloseTo(
            (9.81 * density * volume * r.fraction) / 1e5,
            10,
          );
        }
  });
});

describe("F03 deterministic resolution", () => {
  it("reports two independent scale readings and the conservative interval", () => {
    const r = read("density");
    expect(r).toMatchObject({
      reading: 54,
      before: 50,
      after: 70,
      displaced: 20,
    });
    expect(r.corrected).toBeCloseTo(2700, 9);
    expect(r.low).toBeCloseTo((1000 * 53.95) / 21, 9);
    expect(r.high).toBeCloseTo((1000 * 54.05) / 19, 9);
  });
  it("distinguishes a systematic offset from rounding, including half divisions", () => {
    const r = read("density", {
      mass: 54.5,
      zero: 2,
      balanceStep: 1,
      initial: 30.5,
      volume: 20.6,
    });
    expect(r).toMatchObject({
      reading: 57,
      before: 31,
      after: 51,
      displaced: 20,
    });
    expect(r.apparent).toBeCloseTo(2850, 9);
    expect(r.corrected).toBeCloseTo(2750, 9);
  });
  it("bounds true density across different step sizes and offsets", () => {
    for (const cylinderStep of [0.5, 1, 1.5, 2])
      for (const balanceStep of [0.1, 0.3, 0.9, 1])
        for (let i = 0; i <= 100; i++) {
          const mass = 20 + 1.7 * i,
            volume = 10 + 0.3 * i,
            initial = 30 + 0.1 * i,
            zero = (i % 5) - 2;
          const r = read("density", {
            mass,
            volume,
            initial,
            zero,
            cylinderStep,
            balanceStep,
          });
          const rho = (mass * 1e3) / volume;
          expect(r.low).toBeLessThanOrEqual(rho + 1e-9);
          expect(r.high).toBeGreaterThanOrEqual(rho - 1e-9);
        }
  });
});

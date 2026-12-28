import { describe, expect, test } from "vitest";
import {
  models,
  objectHeight,
  aperture,
  refract,
} from "../src/modules/optics/models";
import type { Values } from "../src/core/types";

function measure(id: keyof typeof models, changes: Values = {}) {
  const model = models[id];
  const p = {
    ...Object.fromEntries(model.fields.map((f) => [f.key, f.value])),
    ...changes,
  };
  return model.read(model.init(p), p);
}

describe("D01 specular reflection", () => {
  test.each([0, 15, 45, 70, 89.9])(
    "vector reversal of the normal component, i = %d°",
    (angle) => {
      const radians = Math.PI / 180,
        x = Math.sin(angle * radians),
        y = Math.cos(angle * radians);
      const r = measure("reflection", { angle });
      const out = [
        Math.sin(r.reflected * radians),
        -Math.cos(r.reflected * radians),
      ];
      expect(out[0]).toBeCloseTo(x, 13);
      expect(out[1]).toBeCloseTo(-y, 13);
      expect(Math.cos(r.turn * radians)).toBeCloseTo(
        x * out[0] + y * out[1],
        13,
      );
      expect(Math.cos(r.separation * radians)).toBeCloseTo(
        -x * out[0] - y * out[1],
        13,
      );
    },
  );
});
describe("D02 Snell refraction", () => {
  test("air to glass and back", () => {
    const r = measure("refraction");
    expect(r.transmitted).toBeCloseTo(19.47122063449, 9);
    expect(r.critical).toBeNaN();
    expect(r.sinT).toBeCloseTo(1 / 3, 13);
    const back = measure("refraction", {
      n1: 1.5,
      n2: 1,
      angle: r.transmitted,
    });
    expect(back.critical).toBeCloseTo(41.81031489578, 9);
    expect(back.transmitted).toBeCloseTo(30, 11);
  });
  test("critical incidence is distinct from total internal reflection", () => {
    const glass = { n1: 2, n2: 1 };
    const boundary = measure("refraction", glass);
    expect(boundary.critical).toBeCloseTo(30, 12);
    expect(boundary.transmitted).toBe(90);
    expect(boundary.tir).toBe(0);
    expect(
      measure("refraction", { ...glass, angle: 29.99999999 }).transmitted,
    ).toBeLessThan(90);
    const tir = measure("refraction", { ...glass, angle: 30.00000001 });
    expect(tir.tir).toBe(1);
    expect(tir.transmitted).toBeNaN();
    expect(tir.sinT).toBeNaN();
  });
  test("equal indices and normal incidence", () => {
    expect(refract(1.333, 1.333, 89.99)).toEqual({
      critical: null,
      angle: 89.99,
    });
    expect(refract(2.5, 1, 0).angle).toEqual(0);
    expect(refract(1, 2, 90).angle).toBeCloseTo(30, 12);
  });
  test("Snell invariant and failure of a real transmission direction", () => {
    for (const n1 of [1, 1.333, 1.5, 2.5])
      for (const n2 of [1, 1.333, 1.5, 2.5])
        for (const angle of [0, 1, 5, 30, 60, 89.9]) {
          const r = measure("refraction", { n1, n2, angle });
          if (r.tir) expect(n1 * r.sinI).toBeGreaterThan(n2);
          else expect(n1 * r.sinI).toBeCloseTo(n2 * r.sinT, 12);
        }
  });
  test("invalid optical inputs", () => {
    for (const args of [
      [0, 1, 20],
      [1, Infinity, 40],
      [1, 2, NaN],
      [1, 1, -10],
      [1, 2, 91],
    ])
      expect(() => refract(args[0], args[1], args[2])).toThrow(RangeError);
  });
});
describe("D04 paraxial imaging", () => {
  test("real image of a 5 mm arrow", () => {
    const r = measure("lens");
    expect(r.image).toBeCloseTo(0.15, 13);
    expect(r.height).toBeCloseTo(-0.0025, 13);
    expect(r.magnification).toBeCloseTo(-0.5, 13);
    expect(r.blur).toBe(0);
    expect(measure("lens", { screen: 0.3 }).blur).toBeCloseTo(aperture, 13);
  });
  test("exact and near collimation", () => {
    const r = measure("lens", { object: 0.1 });
    for (const key of ["image", "height", "magnification"])
      expect(r[key]).toBeNaN();
    expect(r.inverseImage).toBe(0);
    expect(r.blur).toBe(aperture);
    expect(measure("lens", { object: 0.105 }).image).toBeCloseTo(2.1, 11);
    expect(measure("lens", { object: 0.095 }).image).toBeCloseTo(-1.9, 11);
  });
  test("virtual images from both lens types", () => {
    const inside = measure("lens", { object: 0.08 });
    expect(inside.image).toBeCloseTo(-0.4, 13);
    expect(inside.magnification).toBeCloseTo(5, 13);
    const diverging = measure("lens", { diverging: 1 });
    expect(diverging.image).toBeCloseTo(-0.075, 13);
    expect(diverging.magnification).toBeCloseTo(0.25, 13);
    expect(diverging.blur).toBeCloseTo(0.036, 13);
    expect(() => measure("lens", { diverging: 0.5 })).toThrow(RangeError);
  });
  test("independent slope transfer of marginal rays through the lens", () => {
    for (const object of [0.08, 0.1, 0.105, 0.2, 0.6])
      for (const focal of [0.1, 0.15, 0.25])
        for (const screen of [0.02, 0.15, 0.6])
          for (const diverging of [0, 1]) {
            const r = measure("lens", { object, focal, screen, diverging });
            const intercept = (y: number, d: number) => {
              const before = (y - objectHeight) / object;
              const after = before - y / (diverging ? -focal : focal);
              return y + d * after;
            };
            expect(r.blur).toBeCloseTo(
              Math.abs(
                intercept(-aperture / 2, screen) -
                  intercept(aperture / 2, screen),
              ),
              12,
            );
            if (Number.isFinite(r.image)) {
              for (const y of [-aperture / 2, 0, aperture / 2])
                expect(intercept(y, r.image)).toBeCloseTo(r.height, 12);
            }
          }
  });
});

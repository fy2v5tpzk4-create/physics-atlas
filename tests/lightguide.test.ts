import { test, expect } from "vitest";
import { models, walls } from "../src/modules/lightguide/models";
const read = (angle: number, core = 1.5, outside = 1, parallel = 0) =>
  models.tir.read({ t: 0 }, { angle, core, outside, parallel, input: 10 });
test("D03 four reflections, hand check and no transmitted angle", () => {
  const a = read(45);
  expect(walls(45).map((x) => Math.round(x * 1000))).toEqual([
    20, 60, 100, 140,
  ]);
  expect(a).toMatchObject({ count: 4, output: 10, leak: 0, trapped: 1 });
  expect(a.exit).toBeNaN();
  expect(a.critical).toBeCloseTo(41.81, 2);
});
test("D03 at grazing transmission there is no normal flux", () => {
  const a = read(30, 2, 1);
  expect(a.exit).toBe(90);
  expect(a.output).toBe(10);
  expect(a.trapped).toBe(0);
  expect(read(30.1, 2).trapped).toBe(1);
});
test("D03 matched glass and Brewster conditions", () => {
  expect(read(38, 1.5, 1.5)).toMatchObject({
    output: 0,
    count: 1,
    reflection: 0,
  });
  const angle = (Math.atan(1 / 1.5) * 180) / Math.PI;
  expect(read(angle, 1.5, 1, 1).reflection).toBeCloseTo(0, 12);
  expect(read(angle).reflection).toBeGreaterThan(1);
});
test("D03 repeated loss conserves power and equals sum of individual leakage", () => {
  for (const a of [10, 30, 41.8, 41.9, 55, 82]) {
    const r = read(a);
    const R = r.reflection / 100;
    const leak = Array.from(
      { length: r.count },
      (_, i) => 10 * R ** i * (1 - R),
    ).reduce((a, b) => a + b, 0);
    expect(r.output + leak).toBeCloseTo(10, 10);
    expect(r.leak).toBeCloseTo(leak, 10);
  }
});

import { expect, test } from "vitest";
import { models, endpoint } from "../src/modules/energy/models";
const ring = models.energy;
const base = { head: 2.5, mass: 0.5, radius: 1, gravity: 10 };
function lap(head: number, dt = 1 / 240, gravity = 10, radius = 1) {
  const p = { ...base, head, gravity, radius };
  let s = ring.init(p),
    maxError = 0;
  for (let j = 0; j < 10000 && !s.done; j++) {
    s = ring.step(s, p, dt);
    maxError = Math.max(
      maxError,
      Math.abs(ring.read(s, p).total - p.mass * gravity * head * radius),
    );
  }
  expect(s.done).toBe(1);
  expect(maxError).toBeLessThan(2e-6);
  return { ...s, ...ring.read(s, p) };
}
test("A09 threshold top energy and normal reaction", () => {
  const top = ring.read({ a: Math.PI, w: Math.sqrt(10), t: 0, done: 0 }, base);
  expect(top.potential).toBe(10);
  expect(top.kinetic).toBeCloseTo(2.5, 12);
  expect(top.total).toBeCloseTo(12.5, 12);
  expect(top.support).toBeCloseTo(0, 12);
  expect(top.threshold).toBeCloseTo(Math.sqrt(50), 12);
  expect(lap(2.5).angle).toBeCloseTo(360, 9);
});
test("A09 turns at the energy height below the centre line", () => {
  for (const head of [0.1, 0.9, 1]) {
    const a = lap(head);
    expect(a.speed).toBe(0);
    expect(a.height).toBeCloseTo(head, 10);
    expect(a.support).toBeCloseTo(5 * (1 - head), 10);
  }
});
test("A09 loss of support before reaching the top", () => {
  const a = lap(2);
  expect(a.height).toBeCloseTo(5 / 3, 10);
  expect(a.support).toBe(0);
  expect(a.speed ** 2).toBeCloseTo(20 / 3, 7);
  expect(endpoint(2.45).outcome).toBe(2);
  expect(lap(2.45).angle).toBeLessThan(180);
});
test("A09 energy and timing at the limits of the controls", () => {
  for (const head of [0.1, 1, 1.05, 2.45, 2.5, 4]) {
    for (const [g, R] of [
      [20, 0.5],
      [1, 2],
    ]) {
      const a = lap(head, 1 / 120, g, R),
        b = lap(head, 1 / 960, g, R);
      expect(a.t).toBeCloseTo(b.t, 6);
    }
  }
});
test("A09 full loop time agrees with a separate quadrature of ds / v", () => {
  const N = 2000;
  const step = (2 * Math.PI) / N;
  let time = 0;
  for (let i = 0; i < N; i++)
    time += step / Math.sqrt(20 * (1.5 + Math.cos((i + 0.5) * step)));
  expect(lap(2.5).t).toBeCloseTo(time, 8);
  expect(() => ring.init({ ...base, head: 0 })).toThrow();
});

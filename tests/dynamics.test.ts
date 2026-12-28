import { expect, test } from "vitest";
import { models, ballAt, flight } from "../src/modules/dynamics/models";
import { catalog } from "../src/modules/dynamics/catalog";
import { lessons } from "../src/modules/dynamics/lessons";
import type { Values } from "../src/core/types";

function sample(
  id: keyof typeof models,
  overrides: Values = {},
  duration = 0,
  hz = 240,
) {
  const m = models[id];
  const p = {
    ...Object.fromEntries(m.fields.map((f) => [f.key, f.value])),
    ...overrides,
  };
  let s = m.init(p);
  for (let i = 0; i < Math.round(hz * duration) && !s.done; i++)
    s = m.step(s, p, 1 / hz);
  return { ...s, ...m.read(s, p) };
}

test("A02 hand example and complementary angles", () => {
  const r = sample("projectile", { gravity: 10 }, 2);
  expect(r.range).toBeCloseTo(10, 10);
  expect(r.peak).toBeCloseTo(2.5, 10);
  expect(r.t).toBeCloseTo(Math.SQRT2, 10);
  expect(r.vy).toBeCloseTo(-5 * Math.SQRT2, 10);
  expect(r.done).toBe(1);
  const other = sample("projectile", { angle: 60, reference: 30 });
  expect(other.range).toBeCloseTo(other.comparison, 10);
});
test("A02 vertical, ground and horizontal release limits", () => {
  expect(sample("projectile", { angle: 90 }, 10).x).toBe(0);
  expect(sample("projectile", { angle: 0 })).toMatchObject({
    range: 0,
    flightTime: 0,
    done: 1,
  });
  expect(
    sample("projectile", { angle: 0, height: 5, gravity: 10 }, 1),
  ).toMatchObject({ height: 0, done: 1 });
});
test("A02 without resistance, mechanical energy remains constant", () => {
  const start = sample("projectile", { height: 2 });
  for (const time of [0.1, 0.5, 0.8, 1.5, 2]) {
    const r = sample("projectile", { height: 2 }, time);
    expect(9.81 * r.height + (r.vx ** 2 + r.vy ** 2) / 2).toBeCloseTo(
      9.81 * start.height + 50,
      9,
    );
  }
});
test("A02 drag agrees with independent midpoint integration", () => {
  const p = { height: 2, gravity: 9.81, speed: 10, angle: 30, drag: 0.3 };
  let x = 0,
    y = p.height,
    vx = 5 * Math.sqrt(3),
    vy = 5;
  const dt = 1e-4;
  for (let i = 0; i < 10000; i++) {
    const mx = vx - (dt * p.drag * vx) / 2,
      my = vy - (dt * (p.drag * vy + p.gravity)) / 2;
    x += dt * mx;
    y += dt * my;
    vx -= dt * p.drag * mx;
    vy -= dt * (p.drag * my + p.gravity);
  }
  const r = ballAt(p, 1);
  expect(r.x).toBeCloseTo(x, 7);
  expect(r.height).toBeCloseTo(y, 7);
  expect(r.vx).toBeCloseTo(vx, 7);
  expect(r.vy).toBeCloseTo(vy, 7);
  const f = flight(p);
  expect(ballAt(p, f.flightTime).height).toBeCloseTo(0, 10);
  expect(f.range).toBeLessThan(flight({ ...p, drag: 0 }).range);
});
test("A03 hand check, track endpoint and work-energy theorem in both directions", () => {
  for (const direction of [1, -1]) {
    const r = sample("newton", { pull: 5 * direction }, 0.5);
    expect(r.acceleration).toBe(4 * direction);
    expect(r.position).toBeCloseTo(direction * 0.5, 10);
    expect(r.velocity).toBeCloseTo(direction * 2, 10);
    const end = sample("newton", { pull: 5 * direction }, 1);
    expect(end.t).toBe(1);
    expect(end.done).toBe(1);
    expect(end.position).toBeCloseTo(direction * 2, 11);
    expect(end.work).toBeCloseTo(end.velocity ** 2 / 2, 10);
  }
});
test("A03 friction, static equality and inverse mass dependence", () => {
  for (const pull of [-1, -0.5, 0, 0.5, 1]) {
    expect(sample("newton", { pull }, 1).acceleration).toBe(0);
  }
  expect(sample("newton", { mass: 2 }).acceleration).toBe(2);
});
test("F04 hand example, volume and work in SI", () => {
  const r = sample("hydraulic");
  for (const [k, v] of Object.entries({
    output: 80,
    pressure: 4e4,
    lift: 2,
    displaced: 40,
    workIn: 1.6,
    workOut: 1.6,
  })) {
    expect(r[k]).toBeCloseTo(v, 10);
  }
});
test("F04 no work gain, even at extreme ratios and zero stroke", () => {
  for (const small of [1, 5.5, 10])
    for (const large of [10, 25, 40])
      for (const force of [0, 17, 100])
        for (const stroke of [0, 3.2, 10]) {
          const r = sample("hydraulic", { small, large, force, stroke });
          expect(r.lift * large).toBeCloseTo(stroke * small, 10);
          expect(r.workIn).toBeCloseTo(r.workOut, 10);
          expect(r.output * small).toBeCloseTo(force * large, 10);
        }
});
for (const id of Object.keys(models) as (keyof typeof models)[])
  test(id + " limits, parameter grid, time steps and lesson checks", () => {
    const m = models[id],
      l = lessons[id];
    const a = sample(id, {}, 2, 120),
      b = sample(id, {}, 2, 480);
    const keys = [
      ...m.fields.map((f) => "p." + f.key),
      ...m.metrics.map((f) => f.key),
      "t",
    ];
    for (const key of catalog[id].axes) expect(keys).toContain(key);
    expect(l.steps).toHaveLength(4);
    expect(l.check[0]).toMatch(/[A-Za-z]/);
    expect(l.check[1]).toMatch(/[一-龥]/);
    for (const f of m.fields) {
      expect((f.value - f.min) / f.step).toBeCloseTo(
        Math.round((f.value - f.min) / f.step),
        6,
      );
      expect(() => sample(id, { [f.key]: NaN })).toThrow();
      expect(() => sample(id, { [f.key]: f.min - f.step })).toThrow();
    }
    for (const { key } of m.metrics) expect(a[key]).toBeCloseTo(b[key], 8);
    for (let i = 0; i < 2 ** m.fields.length; i++) {
      const p = Object.fromEntries(
        m.fields.map((f, j) => [f.key, i & (1 << j) ? f.min : f.max]),
      );
      const r = sample(id, p, 1);
      expect(Object.values(r).every(Number.isFinite)).toBe(true);
    }
  });

import { it, describe, expect } from "vitest";
import type { Model, Values } from "../src/core/types";
import { models } from "../src/modules/mechanics/models";
function run(model: Model, overrides: Values = {}, seconds = 1, hz = 240) {
  const p: Values = {
    ...Object.fromEntries(model.fields.map((f) => [f.key, f.value])),
    ...overrides,
  };
  let s = model.init(p);
  for (let i = 0; i < Math.round(seconds * hz) && !s.done; i++)
    s = model.step(s, p, 1 / hz);
  return { ...s, ...model.read(s, p) };
}
const { collision, incline } = models;

describe("A06 one-dimensional collisions", () => {
  it("detects an elastic head-on impact exactly at 1 s", () => {
    expect(run(collision, {}, 0.9)).toMatchObject({ hit: 0, v1: 1, v2: -1 });
    expect(run(collision)).toMatchObject({
      v1: -1,
      v2: 1,
      momentum: 0,
      kinetic: 1,
      loss: 0,
      hit: 1,
    });
  });
  it("locks unequal masses together for a fully inelastic impact", () => {
    const r = run(collision, { mass2: 2, restitution: 0 }, 3);
    expect(r.v1).toBeCloseTo(-1 / 3, 12);
    expect(r.v1).toEqual(r.v2);
    expect(r.x2 - r.x1).toBeCloseTo(1, 12);
    expect(r.loss).toBeCloseTo(4 / 3, 12);
  });
  it("resolves contact between ticks once and conserves momentum", () => {
    const p = {
      mass1: 0.5,
      mass2: 5,
      velocity1: 2.9,
      velocity2: -2.8,
      restitution: 0.7,
    };
    for (const hz of [30, 120, 240, 480]) {
      const r = run(collision, p, 2, hz);
      expect(r.v2 - r.v1).toBeCloseTo(0.7 * 5.7, 11);
      expect(r.momentum).toBeCloseTo(r.initialMomentum, 11);
      expect(r.kinetic + r.loss).toBeCloseTo(r.initialEnergy, 11);
      expect(r.impulse).toBeCloseTo(-5 * (r.v2 + 2.8), 11);
      expect(r.x1).toBeCloseTo(-4.5, 11);
      expect(r.done).toBe(1);
    }
  });
  it("ends before contact if a rail end is reached first", () => {
    const r = run(collision, { velocity1: 3, velocity2: 2 }, 3);
    expect(r.t).toBeCloseTo(1.5, 10);
    expect(r.hit).toBe(0);
    expect(r.x2).toBeCloseTo(4.5, 10);
  });
  it("separating carts and stationary carts cannot collide", () => {
    expect(run(collision, { velocity1: -2, velocity2: 2 }, 12).hit).toBe(0);
    expect(run(collision, { velocity1: 0, velocity2: 0 }, 13)).toMatchObject({
      hit: 0,
      done: 1,
      t: 12,
    });
  });
  it("cuts off the track after an off-centre impact", () => {
    const r = run(collision, { velocity1: 2, velocity2: 0 }, 6);
    expect(r.t).toBeCloseTo(2.5, 11);
    expect(r.v1).toBe(0);
    expect(r.v2).toBe(2);
    expect(r.x2).toBeCloseTo(4.5, 11);
  });
});

describe("A08 friction and motion", () => {
  it("static friction adjusts to the exact threshold in either direction", () => {
    for (const force of [-4, -3, 0, 3, 4]) {
      const r = run(incline, { angle: 0, gravity: 10, force });
      expect(r.sliding).toBe(0);
      expect(r.friction).toBeCloseTo(-force, 12);
      expect(r.heat).toBe(0);
      expect(r.displacement).toBe(0);
    }
  });
  it("slides uphill or downhill and stops at the boundary with energy balance", () => {
    for (const force of [-5, 5]) {
      const r = run(incline, { angle: 0, gravity: 10, force }, 4);
      expect(r.acceleration).toBeCloseTo(Math.sign(force) * 2, 12);
      expect(r.t).toBeCloseTo(2, 12);
      expect(r.displacement).toBeCloseTo(Math.sign(force) * 4, 12);
      expect(r.kinetic + r.heat).toBeCloseTo(20, 12);
      expect(r.done).toBe(1);
    }
  });
  it("reproduces the threshold slope and default sliding acceleration", () => {
    expect(run(incline, { angle: 21.5 }).sliding).toBe(0);
    expect(run(incline, { angle: 22 }).sliding).toBe(1);
    const r = run(incline);
    expect(r.acceleration).toBeCloseTo(
      9.81 * (0.5 - (0.3 * Math.sqrt(3)) / 2),
      12,
    );
    expect(r.displacement).toBeCloseTo(0.5 * r.acceleration, 12);
  });
  it("frictionless acceleration does not depend on mass", () => {
    for (const mass of [0.5, 5]) {
      const r = run(incline, { mu: 0, mass });
      expect(r.acceleration).toBeCloseTo(9.81 / 2, 12);
      expect(r.heat).toBe(0);
    }
  });
  it("guards the independent friction and restitution ranges", () => {
    expect(() => run(incline, { ratio: 1.01 })).toThrow();
    expect(() => run(incline, { mu: -0.1 })).toThrow();
    expect(() => run(collision, { restitution: NaN })).toThrow();
  });
});

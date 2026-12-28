// Black-box cross-checks: only the public initialisation, clock and readout
// interfaces are used. The references follow independent physical arguments.
import { describe, expect, it } from "vitest";
import type { Model, Values } from "../src/core/types";
import { models as mechanics } from "../src/modules/mechanics/models";
import { models as fluids } from "../src/modules/fluids/models";
import { models as circuits } from "../src/modules/circuits/models";
import { models as optics } from "../src/modules/optics/models";

function observe(m: Model, p: Values, ticks = 0) {
  let state = m.init(p);
  for (let i = 0; i < ticks; i++) state = m.step(state, p, 1 / 240);
  return { ...state, ...m.read(state, p) };
}

describe("Independent modelling checks", () => {
  it("A06: a Galilean boost changes laboratory velocities but preserves individual impulses and energy loss", () => {
    const p = {
      mass1: 3.7,
      mass2: 0.8,
      velocity1: 1.4,
      velocity2: -1.1,
      restitution: 0.63,
    };
    const a = observe(mechanics.collision, p, 240);
    const b = observe(
      mechanics.collision,
      { ...p, velocity1: 2.6, velocity2: 0.1 },
      240,
    );
    expect(a.hit).toBe(1);
    expect(b.hit).toBe(1);
    for (const k of ["v1", "v2", "x1", "x2"])
      expect(b[k] - a[k]).toBeCloseTo(1.2, 11);
    expect(a.impulse).toBeLessThan(0);
    expect(b.impulse).toBeCloseTo(-p.mass2 * (a.v2 - p.velocity2), 11);
    expect(b.loss).toBeCloseTo(
      (p.mass1 * (1.4 ** 2 - a.v1 ** 2) + p.mass2 * (1.1 ** 2 - a.v2 ** 2)) / 2,
      11,
    );
  });
  it("A06: simultaneous contact and exit use the outgoing velocities at the end of the track", () => {
    const p = {
      mass1: 1.7,
      mass2: 1.7,
      velocity1: 2.5,
      velocity2: 1.5,
      restitution: 1,
    };
    const end = observe(mechanics.collision, p, 600);
    expect(end.done).toBe(1);
    expect(end.t).toBeCloseTo(2, 11);
    expect(end.x1).toBeCloseTo(3.5, 11);
    expect(end.x2).toBeCloseTo(4.5, 11);
    expect(end.v1).toBeCloseTo(1.5, 11);
    expect(end.v2).toBeCloseTo(2.5, 11);
  });
  it("A08: raising a load by 2 m accounts for input work, heating and kinetic energy", () => {
    const p = {
      mass: 2,
      gravity: 10,
      angle: 30,
      mu: 0.5,
      ratio: 0.6,
      force: -24,
    };
    const end = observe(mechanics.incline, p, 1200);
    expect(end.displacement).toBeCloseTo(-4, 11);
    expect(end.velocity).toBeLessThan(0);
    expect(end.friction).toBeCloseTo(3 * Math.sqrt(3), 11);
    expect(end.heat + end.kinetic + 40).toBeCloseTo(96, 10);
    const stationary = observe(
      mechanics.incline,
      { ...p, force: -10, mu: 0 },
      240,
    );
    expect(stationary.velocity).toBeCloseTo(0, 11);
    expect(stationary.heat).toBe(0);
  });
  it("F01 and F02: pressure integrated over a submerged cuboid matches its measured upthrust for any surface pressure", () => {
    // 10 cm × 8 cm × 15 cm, 1.2 L, submerged in brine.
    const liquid = { gravity: 3.71, density: 1250 };
    const block = observe(fluids.buoyancy, {
      ...liquid,
      mass: 1.6,
      volume: 1.2,
    });
    for (const surface of [74600, 107225]) {
      const at = (depth: number) =>
        observe(fluids.pressure, { ...liquid, depth, surface }).absolute;
      expect((at(2.81) - at(2.66)) * 0.1 * 0.08).toBeCloseTo(
        block.buoyancy,
        10,
      );
    }
    expect(block.support).toBeCloseTo(0.371, 11);
    const floating = observe(fluids.buoyancy, {
      ...liquid,
      mass: 0.6,
      volume: 1.2,
    });
    expect(floating.fraction).toBeCloseTo(40, 11);
    expect(floating.support).toBe(0);
  });
  it("F03: an integer instrument in tenths of g and mL agrees on adjacent marks and tie cases", () => {
    // Integer arithmetic avoids an IEEE-754 half-division ambiguity.
    const nearest = (n: number, d: number) =>
      Math.floor((2 * n + d) / (2 * d)) * d;
    for (const q of [2, 3, 6, 9, 10])
      for (const d of [5, 10, 15, 20])
        for (let j = 0; j < 30; j++) {
          const mass = 497 + j,
            offset = 12 - Math.floor(j / 2),
            start = 320 + j,
            size = 101 + 2 * j;
          const z = observe(fluids.density, {
            mass: mass / 10,
            zero: offset / 10,
            initial: start / 10,
            volume: size / 10,
            balanceStep: q / 10,
            cylinderStep: d / 10,
          });
          expect(z.reading).toBe(nearest(mass + offset, q) / 10);
          expect(z.displaced).toBe(
            (nearest(start + size, d) - nearest(start, d)) / 10,
          );
          expect(z.low).toBeLessThanOrEqual((1000 * mass) / size + 1e-9);
          expect(z.high).toBeGreaterThanOrEqual((1000 * mass) / size - 1e-9);
        }
  });
  it("B03a: a matched load receives maximum power from a source with series resistance", () => {
    const power = (r2: number) =>
      observe(circuits.series, { voltage: 11.1, r1: 37, r2, closed: 1 }).p2;
    expect(power(37)).toBeCloseTo(0.8325, 12);
    for (const r of [1, 36, 38, 100]) expect(power(r)).toBeLessThan(power(37));
  });
  it("B03a and B03b: equivalent resistances obey the series–parallel product identity, with reversed power split", () => {
    const p = { voltage: 8.7, r1: 7, r2: 89 };
    const a = observe(circuits.series, { ...p, closed: 1 });
    const b = observe(circuits.parallel, { ...p, closed1: 1, closed2: 1 });
    expect(a.resistance * b.resistance).toBeCloseTo(623, 10);
    expect(a.p1 / a.power).toBeCloseTo(b.p2 / b.power, 12);
    expect(b.current / a.current).toBeGreaterThan(4);
    const open = observe(circuits.parallel, { ...p, closed1: 0, closed2: 0 });
    expect(open.power).toBe(0);
    expect(open.resistance).toBeNaN();
  });
  it("D01: reflection reverses normal velocity and preserves the tangential component", () => {
    const rad = Math.PI / 180;
    for (const angle of [0, 14.7, 45, 77.8, 89.9]) {
      const x = Math.sin(rad * angle),
        y = Math.cos(rad * angle);
      const r = observe(optics.reflection, { angle });
      // Dot products between unit vectors point along the travel directions
      // or away from the vertex, respectively.
      expect(Math.cos(rad * r.turn)).toBeCloseTo(x * x - y * y, 12);
      expect(Math.cos(rad * r.separation)).toBeCloseTo(y * y - x * x, 12);
      expect(Math.sin(rad * r.reflected)).toBeCloseTo(x, 12);
    }
  });
  it("D02: a 3:4 right triangle gives orthogonal reflected and transmitted beams, and reversible travel", () => {
    const angle = (Math.atan2(4, 3) * 180) / Math.PI;
    const f = observe(optics.refraction, { angle, n1: 1.2, n2: 1.6 });
    expect(f.transmitted + angle).toBeCloseTo(90, 11);
    const b = observe(optics.refraction, {
      angle: f.transmitted,
      n1: 1.6,
      n2: 1.2,
    });
    expect(b.transmitted).toBeCloseTo(angle, 11);
    expect(b.sinT).toBeCloseTo(0.8, 12);
  });
  it("D04: tracing both aperture edges gives the spot and signed image height on either side of the focal point", () => {
    for (const diverging of [0, 1])
      for (const object of [0.145, 0.15, 0.155, 0.45]) {
        const r = observe(optics.lens, {
          focal: 0.15,
          object,
          screen: 0.28,
          diverging,
        });
        // 5 mm arrow tip, 12 mm aperture. Rays get a slope kick at the lens.
        const ray = (h: number, z: number) =>
          h + z * ((h - 0.005) / object + ((diverging ? 1 : -1) * h) / 0.15);
        expect(r.blur).toBeCloseTo(
          Math.abs(ray(-0.006, 0.28) - ray(0.006, 0.28)),
          12,
        );
        if (object === 0.15 && !diverging) {
          expect(r.image).toBeNaN();
          expect(r.blur).toBeCloseTo(0.012, 12);
          continue;
        }
        for (const h of [-0.006, 0, 0.006])
          expect(ray(h, r.image)).toBeCloseTo(r.height, 11);
        expect(Math.sign(r.height)).toBe(diverging || object < 0.15 ? 1 : -1);
        expect(Math.sign(r.image)).toBe(-Math.sign(r.height));
      }
  });
});

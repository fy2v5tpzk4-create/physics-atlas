import { test, expect } from "vitest";
import { models } from "../src/engine";
import { advance, record, start, valid } from "../src/core/run";
import { verifySnapshot } from "../src/core/verify";

test("touching the spring limit at the turning point does not cause a false stop", () => {
  // 2mg/k is exactly 0.4 m on the decimal parameter grid.
  for (const [mass, gravity, k] of [
    [0.4, 12, 24],
    [0.56, 12.5, 35],
    [0.8, 10.25, 41],
  ]) {
    const p = { mass, gravity, k };
    expect(models.spring.warning?.(p)).toBeUndefined();
    const r = advance(start("spring", p), 480, 60);
    expect(r.s.done).toBe(0);
    expect(r.s.x).toBeLessThan(0.4);
    const beyond = { ...p, gravity: gravity + 0.01 };
    expect(models.spring.warning?.(beyond)).toBeDefined();
    expect(advance(start("spring", beyond), 480, 60).s.done).toBe(1);
  }
});

test("the 4 m rail ends exactly on the step at 2 s for a = 2 m/s²", () => {
  const p = { ...start("incline").p, angle: 0, gravity: 10, force: 5 };
  const r = advance(start("incline", p), 480, 20);
  expect(r.s.done).toBe(1);
  expect(advance(r, 12, 20).rows).toHaveLength(41);
});

test("vacuum impact on a tick boundary yields one terminal sample and a portable save", () => {
  for (const gravity of [1, 5, 9, 10, 15, 20]) {
    for (const seconds of [1, 2, 3]) {
      const initial = start("fall");
      const height = (gravity * seconds ** 2) / 2;
      if (height < 1) continue;
      const r = advance(
        start("fall", { ...initial.p, gravity, height }),
        seconds * 240,
        60,
      );
      expect(r.s.done, `g=${gravity} t=${seconds}`).toBe(1);
      const next = advance(r, 12, 60);
      expect(next.rows).toHaveLength(seconds * 60 + 1);
      expect(next.s.y).toBe(0);
      expect(next.s.v).toBeCloseTo(gravity * seconds, 9);
      const file = {
        version: 1 as const,
        date: Date.now(),
        hz: 60,
        notes: "",
        run: next,
        marks: [record(next)],
      };
      expect(valid(file)).toBe(true);
      expect(verifySnapshot(JSON.stringify(file)).run.s).toEqual(next.s);
    }
  }
});

test("every exact spring threshold on the displayed grid is classified consistently", () => {
  // m = j/100 kg and g = n/100 m/s², so the equality is j*n = 2000*k.
  let cases = 0;
  for (let k = 20; k <= 200; k++)
    for (let j = 5; j <= 100; j++) {
      const n = (2000 * k) / j;
      if (!Number.isInteger(n) || n < 100 || n > 2000) continue;
      cases++;
      for (const delta of [-1, 0, 1]) {
        if (n + delta > 2000) continue;
        const p = { k, mass: j / 100, gravity: (n + delta) / 100 };
        expect(!!models.spring.warning?.(p)).toBe(delta > 0);
      }
    }
  expect(cases).toBe(423);
});

test("elastic impacts preserve both invariants and cart order across the velocity grid", () => {
  const model = models.collision;
  let momentumError = 0,
    energyError = 0,
    minGap = Infinity,
    contacts = 0;
  for (const [mass1, mass2] of [
    [0.5, 5],
    [5, 0.5],
    [1, 1],
  ]) {
    for (let a = -30; a <= 30; a++)
      for (let b = -30; b <= 30; b++) {
        const p = {
          mass1,
          mass2,
          velocity1: a / 10,
          velocity2: b / 10,
          restitution: 1,
        };
        // Observation time from integer units. Check whether two freely
        // translating centres can reach 1 m separation on the finite rail.
        const contact = a > b ? 20 / (a - b) : Infinity;
        const possible =
          contact <= 12 &&
          Math.abs(-1.5 + (a * contact) / 10) <= 4.5 + 1e-12 &&
          Math.abs(1.5 + (b * contact) / 10) <= 4.5 + 1e-12;
        if (!possible) continue;
        contacts++;
        const r = model.read({ t: contact }, p);
        if (!r.hit) throw new Error("Missing contact " + JSON.stringify(p));
        momentumError = Math.max(
          momentumError,
          Math.abs(r.momentum - (mass1 * a + mass2 * b) / 10),
        );
        energyError = Math.max(
          energyError,
          Math.abs(r.kinetic - (mass1 * a * a + mass2 * b * b) / 200),
        );
        minGap = Math.min(minGap, r.x2 - r.x1 - 1);
      }
  }
  expect(contacts).toBe(4470);
  expect(momentumError).toBeLessThan(1e-12);
  expect(energyError).toBeLessThan(1e-12);
  expect(minGap).toBeGreaterThan(-1e-12);
});

test("image sign and optical power on both sides of every selectable focal point", () => {
  const model = models.lens;
  let worst = 0;
  for (let focus = 20; focus <= 50; focus++)
    for (let distance = 16; distance <= 120; distance++) {
      const p = {
        focal: focus / 200,
        object: distance / 200,
        screen: 0.15,
        diverging: 0,
      };
      const r = model.read(model.init(p), p);
      if (focus === distance) {
        expect(Number.isNaN(r.image)).toBe(true);
        expect(r.inverseImage).toEqual(0);
        continue;
      }
      if (
        Math.sign(r.image) !== Math.sign(distance - focus) ||
        Math.sign(r.magnification) === Math.sign(r.image)
      )
        throw Error(JSON.stringify(p));
      worst = Math.max(
        worst,
        Math.abs(1 / r.image + 1 / p.object - 1 / p.focal),
      );
    }
  expect(worst).toBeLessThan(1e-12);
});

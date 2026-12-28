import { test, expect } from "vitest";
import { migrate, legacyHeatSample } from "../src/core/migrate";
import { advance, start, valid, type Save } from "../src/core/run";
import { verifySnapshot } from "../src/core/verify";
import { models } from "../src/engine";
import type { Id, Values } from "../src/core/types";

// The references below use physical balances, quadrature or limiting cases,
// never an alternate call to the engine's own derived-value helpers.
function settings(id: Id, patch: Values) {
  return {
    ...Object.fromEntries(models[id].fields.map((f) => [f.key, f.value])),
    ...patch,
  };
}
function observe(id: Id, patch: Values, count = 0, hz = 240) {
  const m = models[id],
    p = settings(id, patch);
  let s = m.init(p);
  for (let i = 0; i < count; i++) s = m.step(s, p, 1 / hz);
  return { ...s, ...m.read(s, p) };
}
const severeDrag = {
  air: 1,
  area: 0.1,
  mass: 0.1,
  density: 2,
  cd: 2,
  height: 100,
};

test("A01: superterminal release agrees with analytic quadratic drag at all clock rates", () => {
  // v' = 1 - 2v². With D=cosh(bt)+(v0/a)sinh(bt), y=ln(D)/2, v=D'/(2D).
  const a = Math.sqrt(1 / 2),
    b = 1 / a,
    t = 1 / 30;
  const D = Math.cosh(b * t) + (20 / a) * Math.sinh(b * t);
  const v = (b * (Math.sinh(b * t) + (20 / a) * Math.cosh(b * t))) / (2 * D);
  const errors: number[] = [];
  for (const hz of [30, 60, 120, 240, 480, 960]) {
    const r = observe(
      "fall",
      { ...severeDrag, velocity: 20, gravity: 1 },
      hz / 30,
      hz,
    );
    expect(Math.abs(r.displacement - Math.log(D) / 2)).toBeLessThan(1e-5); // m
    const error = Math.abs(r.velocity - v);
    expect(error).toBeLessThan(5e-5); // m/s
    errors.push(error);
  }
  // RK4 gives ~16× error reduction when halving an already small step.
  expect(errors[4] * 12).toBeLessThan(errors[3]);
  expect(errors[5] * 12).toBeLessThan(errors[4]);
});

test("A01: quadratic drag changes sign at the independently predicted turning point", () => {
  const p = { ...severeDrag, velocity: -10, gravity: 10 };
  const a = Math.sqrt(5),
    b = 10 / a;
  const apex = Math.atan(10 / a) / b;
  const rise = Math.log1p(100 / 5) / 4;
  const before = observe("fall", p, Math.floor(apex * 240));
  const after = observe("fall", p, 240);
  expect(before.drag).toBeGreaterThan(0);
  expect(after.drag).toBeLessThan(0);
  expect(after.displacement).toBeCloseTo(
    Math.log(Math.cosh(b * (1 - apex))) / 2 - rise,
    5,
  );
  expect(after.velocity).toBeCloseTo(a * Math.tanh(b * (1 - apex)), 5);
});

test("D03: p-polarized Brewster incidence leaves no second wall hit", () => {
  for (const [core, outside] of [
    [2, 1],
    [1.5, 1],
    [1.2, 1.8],
  ]) {
    const p = {
      core,
      outside,
      parallel: 1,
      angle: (Math.atan(outside / core) * 180) / Math.PI,
    };
    expect(observe("tir", p)).toMatchObject({
      count: 1,
      output: 0,
      reflection: 0,
    });
    expect(
      observe("tir", { ...p, angle: p.angle + 0.001 }).reflection,
    ).toBeGreaterThan(0);
  }
});

test("C01: equality of loss and supply at 95 °C is an asymptote, not a finite stop", () => {
  const m = models.heat;
  // On the classroom grid P=3n W and K=0.04n W/K imply P=75K exactly.
  for (let n = 4; n <= 50; n++) {
    const p = settings("heat", {
      heater: n * 3,
      loss: (n * 4) / 100,
      copper: 1,
      mass: 0.05,
    });
    const s = m.step({ t: 6000, done: 0 }, p, 1 / 240);
    expect(s.done).toBe(0);
    expect(m.read(s, p).power).toBeGreaterThanOrEqual(0);
  }
  const p = settings("heat", {
    heater: 123,
    loss: 1.63,
    copper: 1,
    mass: 0.05,
  });
  expect(observe("heat", p, 240 * 100).done).toBe(1);
});

// Composite Simpson quadrature on [0,1] with an even number of panels.
function integrateUnit(value: (x: number) => number, n = 100) {
  let sum = value(0) + value(1);
  for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * value(i / n);
  return sum / (3 * n);
}

test("A05: nonlinear periods match energy quadrature and damping removes the predicted work", () => {
  const base = { mass: 2, length: 0.25, gravity: 20 };
  for (const angle of [-85, -42, 1, 60, 85]) {
    const k = Math.sin((Math.PI * angle) / 360);
    // sin(theta/2) = k sin(phi) removes the turning point singularity.
    const integral = integrateUnit(
      (x) => 1 / Math.sqrt(1 - (k * Math.sin((Math.PI * x) / 2)) ** 2),
    );
    const T = 2 * Math.PI * Math.sqrt(base.length / base.gravity) * integral;
    expect(observe("pendulum", { ...base, angle }).period).toBeCloseTo(T, 11);
  }
  const m = models.pendulum,
    p = settings("pendulum", { ...base, angle: 85, damping: 0.5 });
  const start = m.init(p);
  let state = start;
  const angularSpeeds = [state.omega];
  for (let i = 0; i < 480; i++) {
    state = m.step(state, p, 1 / 480);
    angularSpeeds.push(state.omega);
  }
  const heat =
    p.mass *
    p.length ** 2 *
    p.damping *
    integrateUnit((x) => angularSpeeds[Math.round(x * 480)] ** 2, 480);
  const r = m.read(state, p);
  expect(
    Math.abs(m.read(start, p).potential - r.kinetic - r.potential - heat),
  ).toBeLessThan(1e-6); // J
});

test("A07: moving the reference pivot shifts applied moments by weight × pivot shift", () => {
  const p = { mass1: 3.7, mass2: 2.1, left: 1.98, right: 0.01, gravity: 3.71 };
  const a = observe("lever", { ...p, pivot: 0.1 }),
    b = observe("lever", { ...p, pivot: 1.99 });
  expect(b.net - a.net).toBeCloseTo(5.8 * 3.71 * 1.89, 11);
  expect(b.cw).toBe(0);
  expect(b.ccw).toBeGreaterThan(0);
  expect(a.reaction).toEqual(b.reaction);
});

test("C05: integrated net end flux equals the change in energy throughout the insulated rod", () => {
  for (const [copper, capacity] of [
    [0, 2430000],
    [1, 3450000],
  ]) {
    const p = settings("conduction", { length: 0.1, transient: 1, copper });
    const r = (t: number, probe: number) =>
      models.conduction.read({ t }, { ...p, probe });
    const energy =
      capacity *
      1e-4 *
      0.1 *
      integrateUnit(
        (x) => r(10, x * 100).temperature - r(0, x * 100).temperature,
      );
    const net =
      10 * integrateUnit((x) => r(10 * x, 0).flow - r(10 * x, 100).flow);
    expect(Math.abs(energy - net)).toBeLessThan(5e-6); // J, includes spatial and temporal quadrature errors
  }
});

test("E04: normalized diffraction agrees with a coherent sum over the entire slit", () => {
  const samples = 8192;
  for (const offset of [-50, -4.1, 0, 1.2, 22.7, 49.9]) {
    // Uniform plane wave, 150 µm slit, 450 nm light, screen 1 m away.
    const direction = Math.sin(Math.atan(offset / 1000));
    let x = 0,
      y = 0;
    for (let i = 0; i < samples; i++) {
      const pathDifference = 150e-6 * ((i + 0.5) / samples - 0.5) * direction;
      const phase = (2 * Math.PI * pathDifference) / 450e-9;
      x += Math.cos(phase);
      y += Math.sin(phase);
    }
    const r = observe("diffraction", {
      light: 450,
      width: 0.15,
      distance: 1,
      offset,
    });
    expect(Math.abs(r.intensity - (x * x + y * y) / samples ** 2)).toBeLessThan(
      1e-8,
    );
  }
});

test("E05: successive emitted crests intersect a moving observer before and after passage", () => {
  const p = settings("doppler", {
    source: 60,
    observer: -40,
    tone: 2,
    gap: 200,
  });
  const arrival = (crest: number, direction: number) => {
    // Find the arrival time by bisecting the geometric wavefront crossing.
    const emitted = crest / 2;
    let lo = emitted,
      hi = emitted + 3;
    for (let i = 0; i < 50; i++) {
      const t = (lo + hi) / 2;
      const gap =
        direction * (200 - 40 * t - 60 * emitted) - 340 * (t - emitted);
      if (gap > 0) lo = t;
      else hi = t;
    }
    return hi;
  };
  for (const [n, direction] of [
    [0, 1],
    [6, -1],
  ]) {
    const t = arrival(n, direction),
      next = arrival(n + 1, direction);
    const r = models.doppler.read({ t }, p);
    expect(r.signal).toBeCloseTo(1, 12);
    expect(r.received).toBeCloseTo(1 / (next - t), 11);
  }
  const contact = models.doppler.read({ t: 2 }, p);
  expect(contact.wavelength).toBeNaN();
  expect(contact.received).toBeNaN();
});

// Frozen preview.1 C01 observation. Decouple the regression fixture from
// future versions of the thermal readout and termination rule.
function legacyFile(): Save {
  const p = { mass: 0.05, heater: 123, loss: 1.64, copper: 1 };
  const row = {
    t: 431.2093969306611,
    temperature: 94.99999999999999,
    energy: 53038.755822471314,
    gain: 1443.7499999999998,
    lost: 51595.005822471314,
    specific: 385,
    power: 2.842170943040401e-14,
    "p.mass": 0.05,
    "p.heater": 123,
    "p.loss": 1.64,
    "p.copper": 1,
  };
  return {
    version: 1,
    date: 1,
    hz: 20,
    notes: "Cu",
    run: {
      id: "heat",
      p,
      ticks: 103491,
      s: { t: row.t, done: 1 },
      rows: [row],
    },
    marks: [{ ...row }],
  };
}
test("C01: migrate only the historical endpoint, retaining both original observations", () => {
  const file = legacyFile();
  expect(valid(file)).toBe(true);
  const result = migrate(file);
  expect(file.run.s.done).toBe(1);
  expect(result.run.s.done).toBe(0);
  expect(result.run.s.t).toBeCloseTo(431.2125, 8);
  expect(migrate(result)).toEqual(result);
  expect(result.run.rows).toEqual(file.run.rows);
  expect(result.marks).toEqual(file.marks);
  expect(verifySnapshot(JSON.stringify(file))).toEqual(result);
  const resumed = { ...result, run: advance(result.run, 60, 20) };
  expect(verifySnapshot(JSON.stringify(resumed))).toEqual(resumed);
  const reset = { ...file, run: start("heat") };
  expect(verifySnapshot(JSON.stringify(reset))).toEqual(reset);
});

test("C01: migration cannot legitimize a forged endpoint, measurement or manual mark", () => {
  for (const key of Object.keys(legacyFile().run.rows[0])) {
    const file = legacyFile();
    const row = file.run.rows[0];
    row[key] += 0.001;
    expect(legacyHeatSample(file.run.p, row)).toBe(false);
    expect(migrate(file)).toBe(file);
  }
  for (const modify of [
    (f: Save) => {
      f.marks[0].temperature -= 2;
    },
    (f: Save) => {
      f.run.rows[0].power += 0.5;
    },
    (f: Save) => {
      f.run.s.t += 0.0001;
    },
    (f: Save) => {
      f.run.ticks--;
    },
  ]) {
    const file = legacyFile();
    modify(file);
    expect(() => verifySnapshot(JSON.stringify(file))).toThrow();
  }
});

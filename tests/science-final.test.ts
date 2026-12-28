import { expect, test } from "vitest";
import { catalog } from "../src/catalog";
import { advance, columns, record, start } from "../src/core/run";
import { verifySnapshot } from "../src/core/verify";
import type { Id, Values } from "../src/core/types";

// Independent reference observations in instrument display units, derived
// in docs/science-final.md. B02 is audited separately with network solutions.
// A stop event may shorten the requested interval. The reference then
// applies at the terminal sample, including an off-tick timestamp.
type Bench = Exclude<Id, "builder">;
type Check = [
  settings: Values,
  duration: number,
  expected: Record<string, [value: number, unit: string]>,
];
const references: Record<Bench, Check> = {
  fall: [
    {
      air: 1,
      velocity: 10,
      density: 2,
      cd: 1,
      area: 0.01,
      mass: 0.1,
      gravity: 10,
    },
    1,
    { acceleration: [0, "m/s²"], drag: [-1, "N"], displacement: [10, "m"] },
  ],
  projectile: [
    { height: 5, gravity: 10, angle: 0, speed: 12 },
    2,
    { t: [1, "s"], x: [12, "m"], vy: [-10, "m/s"] },
  ],
  newton: [
    { mass: 2, pull: -4, resistance: 2 },
    3,
    { t: [2, "s"], position: [-2, "m"], work: [4, "J"] },
  ],
  spring: [
    { mass: 1, gravity: 10, k: 25 },
    1,
    { t: [Math.PI / 10, "s"], velocity: [2, "m/s"], elastic: [2, "J"] },
  ],
  pendulum: [
    { mass: 2, gravity: 10, length: 1, angle: -60 },
    0,
    { potential: [10, "J"], omega: [0, "rad/s"] },
  ],
  collision: [
    { mass1: 1, mass2: 3, velocity1: 3, velocity2: -1, restitution: 0.5 },
    0.5,
    { impulse: [-4.5, "N·s"], loss: [4.5, "J"], momentum: [0, "kg·m/s"] },
  ],
  lever: [
    { gravity: 10, left: 0, mass1: 3, pivot: 0.5, right: 2, mass2: 1 },
    0,
    {
      cw: [15, "N·m"],
      ccw: [15, "N·m"],
      reaction: [40, "N"],
      balanced: [1, ""],
    },
  ],
  incline: [
    { angle: 45, gravity: 10, mu: 1, mass: 2 },
    1,
    { friction: [-10 * Math.SQRT2, "N"], heat: [0, "J"], sliding: [0, ""] },
  ],
  energy: [
    { radius: 0.8, gravity: 10, mass: 2, head: 1.75 },
    2,
    { angle: [120, "°"], kinetic: [4, "J"], support: [0, "N"] },
  ],
  ohm: [
    { voltage: 12, resistance: 8 },
    2,
    { power: [18, "W"], energy: [36, "J"], current: [1.5, "A"] },
  ],
  series: [
    { voltage: 0, r1: 4, r2: 6, closed: 1 },
    0,
    { power: [0, "W"], resistance: [10, "Ω"], conductance: [0.1, "S"] },
  ],
  parallel: [
    { voltage: 9, r1: 6, r2: 3, closed1: 1, closed2: 0 },
    0,
    { i1: [1.5, "A"], v2: [0, "V"], power: [13.5, "W"] },
  ],
  power: [
    { emf: 10, load: 4, internal: 1 },
    0.5,
    { loss: [4, "W"], efficiency: [80, "%"], energy: [8, "J"] },
  ],
  rc: [
    { resistance: 2, capacitance: 2, voltage: 10, discharge: 1 },
    4,
    {
      tau: [4, "s"],
      current: [-0.005 / Math.E, "A"],
      stored: [0.1 / Math.E ** 2, "J"],
    },
  ],
  magnet: [
    { wire: 1, current: 5, x: -4, y: 3 },
    0,
    { strength: [20, "µT"], bx: [-12, "µT"], by: [-16, "µT"] },
  ],
  induction: [
    { initial: 0.1, field: 20, turns: 100, speed: 0.1 },
    0,
    { flux: [1e-5 / Math.SQRT2, "Wb"], emf: [0.0015 / Math.SQRT2, "V"] },
  ],
  heat: [
    { copper: 1, mass: 0.2, heater: 77, loss: 1 },
    77,
    { gain: [5929 * (1 - 1 / Math.E), "J"], power: [77 / Math.E, "W"] },
  ],
  cooling: [
    { start: 60, room: 10, jacket: 1, transfer: 10 },
    20,
    { tau: [80, "s"], other: [10 + 50 / Math.E, "°C"], logRatio: [-0.25, ""] },
  ],
  phase: [
    { mass: 0.01, rate: 600, reverse: 1 },
    18.8,
    {
      temperature: [100, "°C"],
      liquid: [50, "%"],
      steam: [50, "%"],
      energy: [-11280, "J"],
    },
  ],
  gas: [
    { temperature: 225, pressure: 150, loaded: 1 },
    0,
    { volume: [0.5, "L"], pv: [75, "J"], ratio: [1 / 3, "J/K"] },
  ],
  conduction: [
    { length: 0.1, hot: 100, cold: 0, copper: 1, transient: 1, probe: 0 },
    0,
    { gradient: [-2000, "K/m"], flow: [80, "W"] },
  ],
  reflection: [
    { angle: 89.9 },
    0,
    { reflected: [89.9, "°"], turn: [0.2, "°"], separation: [179.8, "°"] },
  ],
  refraction: [
    { n1: 2, n2: 1, angle: 30 },
    0,
    { critical: [30, "°"], transmitted: [90, "°"], tir: [0, ""] },
  ],
  tir: [
    { core: 1.5, outside: 1.5, input: 20, angle: 82 },
    0,
    { leak: [20, "mW"], count: [1, ""], critical: [NaN, "°"] },
  ],
  lens: [
    { diverging: 1, focal: 0.2, object: 0.2, screen: 0.3 },
    0,
    { image: [-0.1, "m"], magnification: [0.5, ""], blur: [0.048, "m"] },
  ],
  wave: [
    { longitudinal: 1, frequency: 1, wavelength: 2, amplitude: 0.05, probe: 0 },
    0.25,
    {
      velocity: [-0.1 * Math.PI, "m/s"],
      speed: [2, "m/s"],
      displacement: [0, "m"],
    },
  ],
  interference: [
    { phase: 90, a: 0.03, b: 0.04, probe: 0 },
    0,
    { resultant: [0.05, "m"], displacement: [0.03, "m"] },
  ],
  standing: [
    { mode: 1, free: 1, length: 2, drive: 0.25, position: 100, forceScale: 4 },
    1,
    { natural: [0.25, "Hz"], displacement: [0.02, "m"], spacing: [4, "m"] },
  ],
  diffraction: [
    { width: 0.05, light: 700, distance: 2, offset: 0 },
    0,
    { intensity: [1, ""], minimum: [28 / Math.sqrt(1 - 0.014 ** 2), "mm"] },
  ],
  doppler: [
    { gap: 120, source: 60, observer: -60 },
    1,
    { relative: [0, "m"], received: [NaN, "Hz"], wavelength: [NaN, "m"] },
  ],
  pressure: [
    { depth: 2.5, density: 1200, gravity: 10, surface: 70000 },
    0,
    { absolute: [100000, "Pa"], gauge: [30000, "Pa"] },
  ],
  buoyancy: [
    { volume: 2, mass: 3, density: 1500, gravity: 10 },
    0,
    { buoyancy: [30, "N"], support: [0, "N"], fraction: [100, "%"] },
  ],
  density: [
    {
      mass: 49.5,
      volume: 24.5,
      initial: 30,
      zero: 1,
      balanceStep: 1,
      cylinderStep: 1,
    },
    0,
    { reading: [51, "g"], displaced: [25, "mL"], corrected: [2000, "kg/m³"] },
  ],
  hydraulic: [
    { small: 1, large: 40, stroke: 10, force: 100 },
    0,
    {
      pressure: [1e6, "Pa"],
      output: [4000, "N"],
      lift: [0.25, "cm"],
      workOut: [10, "J"],
    },
  ],
};
for (const id of Object.keys(references) as Bench[]) {
  const [settings, duration, expected] = references[id];
  test(
    catalog[id].code +
      " " +
      id +
      " reference units and values from run through replay",
    () => {
      for (const hz of [20, 60]) {
        const run = advance(
          start(id, { ...start(id).p, ...settings }),
          Math.round(duration * 240),
          hz,
        );
        const mark = record(run);
        const copy = verifySnapshot(
          JSON.stringify({
            version: 1,
            date: 1,
            hz,
            run,
            marks: [mark],
            notes: "",
          }),
        );
        for (const [key, [value, unit]] of Object.entries(expected)) {
          expect(columns(id).find((c) => c.key === key)?.unit, key).toBe(unit);
          for (const row of [
            mark,
            run.rows.at(-1)!,
            copy.marks[0],
            copy.run.rows.at(-1)!,
          ]) {
            if (Number.isNaN(value)) expect(row[key], key).toBeNaN();
            else
              expect(Math.abs(row[key] - value), key).toBeLessThanOrEqual(
                1e-9 * Math.max(1, Math.abs(value)),
              );
          }
        }
      }
    },
  );
}

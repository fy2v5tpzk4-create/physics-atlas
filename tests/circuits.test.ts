import { describe, expect, it } from "vitest";
import { models, resistors } from "../src/modules/circuits/models";
import type { Values } from "../src/core/types";

function read(id: keyof typeof models, overrides: Values = {}) {
  const m = models[id];
  const p = {
    ...Object.fromEntries(m.fields.map((f) => [f.key, f.value])),
    ...overrides,
  };
  return m.read(m.init(p), p);
}

describe("B03a · series divider", () => {
  it("uses the same current at both resistors and divides the supply voltage", () => {
    const r = read("series");
    expect(r.resistance).toBeCloseTo(5, 12);
    expect(r.current).toBeCloseTo(1.2, 12);
    expect(r.v1).toBeCloseTo(2.4, 12);
    expect(r.v2).toBeCloseTo(3.6, 12);
    expect(r.power).toBeCloseTo(7.2, 12);
    expect(r.i1).toBe(r.current);
    expect(r.i2).toBe(r.current);
  });
  it("swapping unequal resistors swaps voltages only", () => {
    const a = read("series", { r1: 7, r2: 97 }),
      b = read("series", { r1: 97, r2: 7 });
    expect(a.v1).toBe(b.v2);
    expect(a.v2).toBe(b.v1);
    expect(a.current).toBe(b.current);
    expect(a.v2 / a.v1).toBeCloseTo(97 / 7, 12);
  });
});
describe("B03b · parallel branches", () => {
  it("checks analytic parallel current and conductance", () => {
    const r = read("parallel");
    expect(r.resistance).toBeCloseTo(1.2, 12);
    expect(r).toMatchObject({
      current: 5,
      i1: 3,
      i2: 2,
      v1: 6,
      v2: 6,
      power: 30,
      p1: 18,
      p2: 12,
    });
    expect(r.conductance).toBeCloseTo(5 / 6, 12);
  });
  it("opening one switch leaves the other branch untouched", () => {
    expect(read("parallel", { closed1: 0 })).toMatchObject({
      current: 2,
      i1: 0,
      v1: 0,
      p1: 0,
      i2: 2,
      v2: 6,
      power: 12,
      resistance: 3,
    });
    expect(read("parallel", { closed2: 0 })).toMatchObject({
      current: 3,
      i1: 3,
      v1: 6,
      i2: 0,
      v2: 0,
      p2: 0,
      power: 18,
      resistance: 2,
    });
  });
  it("different loads in one branch cannot change the other branch current", () => {
    const a = read("parallel", { r1: 1 }),
      b = read("parallel", { r1: 100 });
    expect(a.i2).toBe(b.i2);
    expect(a.i1 / b.i1).toBeCloseTo(100, 12);
  });
});
for (const id of ["series", "parallel"] as const) {
  describe(id, () => {
    const switches = id === "series" ? ["closed"] : ["closed1", "closed2"];
    it("distinguishes a connected unpowered circuit from a disconnected network", () => {
      const unpowered = read(id, { voltage: 0 });
      expect(unpowered.current).toBe(0);
      expect(unpowered.conductance).toBeGreaterThan(0);
      expect(unpowered.resistance).toBeCloseTo(id === "series" ? 5 : 1.2, 12);
      for (const voltage of [0, 12]) {
        const open = read(id, {
          voltage,
          ...Object.fromEntries(switches.map((k) => [k, 0])),
        });
        expect(open.resistance).toBeNaN();
        expect(open).toMatchObject({
          current: 0,
          i1: 0,
          i2: 0,
          v1: 0,
          v2: 0,
          p1: 0,
          p2: 0,
          power: 0,
          conductance: 0,
        });
      }
    });
    it("rejects negative or missing loads, fractional switch states and out-of-range supplies", () => {
      for (const key of switches)
        expect(() => read(id, { [key]: 0.5 })).toThrow(RangeError);
      for (const v of [0, -1, NaN, Infinity])
        expect(() => read(id, { r1: v })).toThrow(RangeError);
      expect(() => read(id, { voltage: 12.1 })).toThrow(RangeError);
      expect(() => models[id].init({ voltage: 6 })).toThrow(RangeError);
      expect(() => resistors(1, NaN)).toThrow(RangeError);
    });
    it("satisfies Kirchhoff and Joule checks over resistor and voltage sweeps", () => {
      for (const voltage of [0, 0.1, 4.9, 12])
        for (const r1 of [1, 7, 100])
          for (const r2 of [1, 23, 100]) {
            const r = read(id, { voltage, r1, r2 });
            const R = id === "series" ? r1 + r2 : (r1 * r2) / (r1 + r2);
            expect(r.resistance).toBeCloseTo(R, 11);
            expect(r.current).toBeCloseTo(voltage / R, 11);
            expect(r.power).toBeCloseTo(r.p1 + r.p2, 11);
            expect(r.power).toBeCloseTo(r.i1 ** 2 * r1 + r.i2 ** 2 * r2, 11);
            if (id === "series") expect(r.v1 + r.v2).toBeCloseTo(voltage, 11);
            else expect(r.current).toBeCloseTo(r.i1 + r.i2, 11);
          }
    });
    it("readings are independent of clock, including at maximum current", () => {
      const m = models[id];
      const p = {
        ...Object.fromEntries(m.fields.map((f) => [f.key, f.value])),
        r1: 1,
        r2: 1,
        voltage: 12,
      };
      const first = m.init(p);
      for (const dt of [1 / 30, 1 / 240, 1 / 480]) {
        let s = first;
        for (let i = 0; i < 300; i++) s = m.step(s, p, dt);
        expect(m.read(s, p)).toEqual(m.read(first, p));
        expect(first.t).toBe(0);
      }
    });
  });
}

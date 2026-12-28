import { expect, test } from "vitest";
import type { Values } from "../src/core/types";
import { models } from "../src/modules/builder/models";
import {
  Part as P,
  solve,
  links,
  branches,
} from "../src/modules/builder/network";
const m = models.builder;
const defaults = Object.fromEntries(m.fields.map((f) => [f.key, f.value]));
function simple(load: P, other: P = P.Wire): Values {
  return {
    ...defaults,
    ...Object.fromEntries(links.map((f) => [f.key, 0])),
    e9: P.DC,
    e0: load,
    e10: other,
    e3: P.Wire,
    probe: 0,
  };
}
const read = (p: Values) => m.read(m.init(p), p);

test("reference loop, probe polarity, power balance and mutation invalidate cache", () => {
  const p = { ...defaults };
  const res = solve(p);
  expect(res.status).toBe("ok");
  expect(res.current).toBeCloseTo(1.2, 12);
  expect(res.volts[1]).toBeCloseTo(3.6, 12);
  expect(read(p).absorbed).toBeCloseTo(4.32, 12);
  expect(read(p).power).toBeCloseTo(7.2, 12);
  p.e1 = -P.R2;
  expect(read(p).branch).toBeCloseTo(-1.2, 12);
  expect(read(p).drop).toBeCloseTo(-3.6, 12);
  expect(read(p).absorbed).toBeCloseTo(4.32, 12);
  p.voltage = 4;
  expect(read(p).current).toBeCloseTo(0.8, 12);
});
test("parallel branch obeys current division and KCL", () => {
  const p = { ...defaults, e10: P.Rheostat };
  const net = solve(p);
  expect(net.current).toBeCloseTo(39 / 28, 12);
  const flow = (slot: number) => net.flow.get(slot)!.i;
  expect(flow(1) + flow(10)).toBeCloseTo(flow(0), 12);
  expect(flow(1) / flow(10)).toBeCloseTo(10 / 3, 12);
});
test("non-series-parallel bridge detects balance and responds to a changed arm", () => {
  // Source between 0 and 4. Wires place 0,1,2 on one bus.
  // Return arm wraps around the bottom. Midpoints 5 and 6.
  const p = {
    ...simple(P.Wire),
    e1: P.Wire,
    e10: P.R1,
    e11: P.R1,
    e3: P.Empty,
    e4: P.Ammeter,
    e13: P.Wire,
    e6: P.Wire,
    e7: P.Wire,
    e14: P.R2,
    e15: P.R2,
  };
  expect(solve(p).status).toBe("ok");
  expect(solve(p).current).toBeCloseTo(2.4, 12);
  expect(solve(p).flow.get(4)!.i).toBeCloseTo(0, 12);
  p.e15 = P.R1;
  expect(solve(p).flow.get(4)!.i).toBeGreaterThan(0);
});
test("disconnected, shorted, redundant or conflicting networks reject readings", () => {
  for (const [p, issue] of [
    [{ ...defaults, e9: P.Empty }, "supply"],
    [{ ...defaults, e8: P.Lamp }, "floating"],
    [simple(P.Wire), "short"],
    [simple(P.Ammeter), "currentMeter"],
    [simple(P.Cell), "conflict"],
    [simple(P.DC), "redundant"],
  ] as const) {
    expect(solve(p).status).toBe(issue);
    expect(Object.values(read(p)).every(Number.isNaN)).toBe(true);
  }
});
test("separate open circuit, series voltmeter, meter bypass and overload diagnostics", () => {
  const open = simple(P.R1, P.Open);
  expect(solve(open).status).toBe("open");
  expect(read(open).current).toBe(0);
  expect(solve(simple(P.R1, P.Voltmeter)).status).toBe("voltageMeter");
  expect(solve({ ...defaults, e10: P.Ammeter }).status).toBe("bypass");
  const overload = { ...simple(P.R1, P.Ammeter), r1: 1, probe: 10 };
  expect(solve(overload).status).toBe("overload");
  expect(read(overload).branch).toBeNaN();
  expect(read(overload).current).toBeCloseTo(6, 12);
});
test("opposing supplies, hot lamp, DC capacitor and diode current law", () => {
  expect(solve(simple(P.R1, P.Cell)).current).toBeCloseTo(2.25, 12);
  expect(read(simple(P.Lamp)).absorbed).toBeCloseTo(3, 12);
  expect(read(simple(P.Capacitor)).charge).toBeCloseTo(600, 12);
  expect(read(simple(P.Capacitor)).current).toBe(0);
  expect(read(simple(P.Diode)).current).toBeCloseTo(1.070006, 11);
  expect(read({ ...simple(P.Diode), e0: -P.Diode }).current).toBeCloseTo(
    6e-6,
    11,
  );
  const series = read(simple(P.Diode, P.R1));
  expect(series.current).toBeCloseTo(
    (6 * 0.200001 - 0.13) / (1 + 2 * 0.200001),
    11,
  );
});
test("valid solutions preserve energy and current at every node over varying loads", () => {
  for (const voltage of [0, 0.65, 2, 6, 12])
    for (const r1 of [1, 7, 100])
      for (const part of [P.Voltmeter, P.Diode, -P.Diode, P.R1, P.Lamp]) {
        const p = { ...defaults, voltage, r1, e10: part };
        const res = solve(p);
        expect(res.flow.size).toBe(7);
        const balance = Array<number>(12).fill(0);
        let power = 0;
        for (const { a, b, i } of branches(p)) {
          const f = res.flow.get(i)!;
          balance[a] -= f.i;
          balance[b] += f.i;
          power += f.power;
        }
        expect(power).toBeCloseTo(0, 9);
        expect(Math.max(...balance.map(Math.abs))).toBeLessThan(1e-9);
      }
});
test("reject fractional/out of range slots, loads and negative dt", () => {
  const invalid: Values[] = [
    { e0: 0.1 },
    { probe: 0.1 },
    { e8: 14 },
    { variable: 0 },
    { voltage: 13 },
  ];
  for (const bad of invalid)
    expect(() => read({ ...defaults, ...bad })).toThrow(RangeError);
  expect(() => m.step(m.init(defaults), defaults, -1)).toThrow(RangeError);
});

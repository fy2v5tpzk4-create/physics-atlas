import { expect, test } from "vitest";
import { Part as P, solve } from "../src/modules/builder/network";
import { models } from "../src/modules/builder/models";
import type { Values } from "../src/core/types";

function board(p: Values): Values {
  return {
    voltage: 6,
    r1: 2,
    r2: 3,
    variable: 10,
    probe: 10,
    ...Object.fromEntries(
      Array.from({ length: 17 }, (_, i) => ["e" + i, P.Empty]),
    ),
    e9: P.DC,
    e3: P.Wire,
    ...p,
  };
}
const read = (p: Values) => models.builder.read(models.builder.init(p), p);

test("B02 | two parallel loads deliver the analytic branch currents for either terminal order", () => {
  for (const sign of [-1, 1])
    for (const voltage of [0, 6, 12]) {
      const p = board({
        voltage,
        e9: sign * P.DC,
        e0: P.Wire,
        e1: P.Wire,
        e2: P.Wire,
        e4: P.Wire,
        e5: P.Wire,
        e10: P.R1,
        e11: -P.R2,
        e12: P.Voltmeter,
      });
      const net = solve(p);
      expect(net.status).toBe("ok");
      expect(net.current).toBeCloseTo((voltage * 5) / 6, 11);
      expect(net.total).toBeCloseTo((voltage ** 2 * 5) / 6, 11);
      expect(net.flow.get(10)?.i).toBeCloseTo((sign * voltage) / 2, 11);
      expect(net.flow.get(11)?.i).toBeCloseTo((-sign * voltage) / 3, 11);
      expect(read({ ...p, probe: 12 }).drop).toBeCloseTo(sign * voltage, 11);
    }
});
test("B02 | a voltmeter in series with parallel loads blocks both paths", () => {
  for (const voltage of [0, 6]) {
    const p = board({
      voltage,
      e0: P.Voltmeter,
      e1: P.Wire,
      e4: P.Wire,
      e10: P.R1,
      e11: P.R2,
      probe: 0,
    });
    expect(solve(p).status).toBe("voltageMeter");
    expect(read(p)).toMatchObject({ current: 0, drop: voltage, branch: 0 });
    // A second, powered branch must not mask this fault.
    const q = board({
      voltage,
      e0: P.Wire,
      e10: P.R1,
      e1: P.Voltmeter,
      e4: P.Wire,
      e11: P.R2,
      e2: P.Wire,
      e5: P.Wire,
      e12: P.Lamp,
    });
    expect(solve(q).status).toBe("voltageMeter");
    expect(read(q).current).toBeCloseTo(voltage / 2, 11);
  }
});
test("B02 | a meter across a series pair bypasses both loads, even at zero bias", () => {
  for (const voltage of [0, 6]) {
    const p = board({
      voltage,
      e0: P.Rheostat,
      e10: P.Ammeter,
      e1: P.R1,
      e11: P.R2,
      e4: P.Wire,
    });
    const solved = solve(p);
    expect(solved.status).toBe("bypass");
    expect(read(p).branch).toBeCloseTo(voltage / 10, 11);
    expect(solved.flow.get(1)?.i).toBeCloseTo(0, 11);
    expect(solved.flow.get(11)?.i).toBeCloseTo(0, 11);
    const q = solve({ ...p, e10: P.Open });
    expect(q.status).toBe("ok");
    expect(q.current).toBeCloseTo(voltage / 15, 11);
  }
});
test("B02 | a balanced bridge is not a bypass and a zero-voltage probe is not a series error", () => {
  for (const voltage of [0, 6])
    for (const meter of [P.Ammeter, P.Voltmeter]) {
      const p = board({
        voltage,
        e0: P.Wire,
        e1: P.Wire,
        e3: P.Empty,
        e4: meter,
        e10: P.R1,
        e11: P.R1,
        e13: P.Wire,
        e6: P.Wire,
        e7: P.Wire,
        e14: P.R2,
        e15: P.R2,
        probe: 4,
      });
      expect(solve(p).status).toBe("ok");
      expect(read(p).current).toBeCloseTo((2 * voltage) / 5, 11);
      expect(read(p).branch).toBe(0);
      expect(read(p).drop).toBe(0);
    }
});
test("B02 | a chain that shorts the source must not expose stale numeric readings after a valid solve", () => {
  const p = board({
    e0: P.Wire,
    e1: P.Wire,
    e10: P.R1,
    e4: P.Wire,
    e11: P.Open,
  });
  expect(read(p).current).toBeCloseTo(3, 11);
  for (const [part, verdict] of [
    [P.Shut, "short"],
    [-P.Ammeter, "currentMeter"],
    [P.Cell, "conflict"],
    [P.DC, "redundant"],
  ] as const) {
    p.e11 = part;
    expect(solve(p).status).toBe(verdict);
    expect(Object.values(read(p)).every(Number.isNaN)).toBe(true);
  }
  p.e11 = P.Open;
  expect(read(p).current).toBeCloseTo(3, 11);
});
test("B02 | one overrange branch does not invalidate a distinct in-range ammeter", () => {
  // 11 V across 2 Ω and 3 Ω with one ammeter per branch.
  const p = board({
    voltage: 11,
    e0: P.Wire,
    e1: P.Wire,
    e3: P.Empty,
    e10: P.Ammeter,
    e11: -P.Ammeter,
    e13: P.Wire,
    e6: P.Wire,
    e7: P.Wire,
    e14: P.R1,
    e15: P.R2,
  });
  expect(solve(p).status).toBe("overload");
  expect(read(p).branch).toBeNaN();
  expect(read({ ...p, probe: 11 }).branch).toBeCloseTo(-11 / 3, 11);
  expect(read(p).power).toBeCloseTo((121 * 5) / 6, 11);
});

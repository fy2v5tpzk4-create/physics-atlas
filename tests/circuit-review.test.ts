import { expect, test } from "vitest";
import type { Id, Values } from "../src/core/types";
import { models } from "../src/engine";
import { Part as P, links, solve } from "../src/modules/builder/network";

function defaults(id: Id): Values {
  return Object.fromEntries(models[id].fields.map((f) => [f.key, f.value]));
}
function read(id: Id, changes: Values, t = 0) {
  const p = { ...defaults(id), ...changes };
  const m = models[id];
  return m.read({ ...m.init(p), t }, p);
}
// Supply between 0 and 4. Return wire from 5 to 4. Probe between 1 and 5.
function loop(changes: Values): Values {
  return {
    ...defaults("builder"),
    ...Object.fromEntries(links.map(({ key }) => [key, 0])),
    e9: P.DC,
    e0: P.Wire,
    e3: P.Wire,
    e10: P.Voltmeter,
    probe: 10,
    ...changes,
  };
}
test("B02 measuring open-circuit emf directly is valid, with either probe polarity", () => {
  for (const sign of [-1, 1]) {
    const p = loop({ e10: sign * P.Voltmeter });
    expect(solve(p).status).toBe("open");
    expect(read("builder", p)).toMatchObject({
      current: 0,
      power: 0,
      drop: sign * 6,
      branch: 0,
    });
  }
});
test("B02 a series voltmeter blocks its own load even when another load draws current", () => {
  const p = loop({
    e10: P.R1,
    e1: P.R2,
    e11: P.Voltmeter,
    e4: P.Wire,
    probe: 11,
  });
  const net = solve(p);
  expect(net.status).toBe("voltageMeter");
  expect(net.flow.get(1)?.i).toBeCloseTo(0, 12);
  expect(net.current).toBeCloseTo(3, 12);
  expect(read("builder", p).drop).toBeCloseTo(6, 12);
});
test("B02 zero reading alone cannot determine whether V blocks a load", () => {
  const off = loop({ e0: P.R1, voltage: 0 });
  expect(solve(off).status).toBe("voltageMeter");
  // V across an unpowered resistor, connected to the source at one end only.
  const idle = loop({
    e0: P.Wire,
    e10: P.R1,
    e3: P.Empty,
    e4: P.Wire,
    e1: P.Wire,
    e11: P.Voltmeter,
  });
  expect(solve(idle).status).toBe("open");
});
test("B02 meter endpoints are inclusive, overloaded probe values are unavailable", () => {
  for (const sign of [-1, 1]) {
    const volt = loop({ e0: -P.Cell, voltage: 10.5, e10: sign * P.Voltmeter });
    const amp = loop({ e0: P.R1, voltage: 10, e10: sign * P.Ammeter });
    expect(read("builder", volt).drop).toBeCloseTo(sign * 12, 12);
    expect(read("builder", amp).branch).toBeCloseTo(sign * 5, 12);
    for (const metered of [volt, amp]) {
      const p = { ...metered, voltage: metered.voltage + 0.1 };
      expect(solve(p).status).toBe("overload");
      const r = read("builder", p);
      for (const key of ["drop", "branch", "absorbed"])
        expect(r[key]).toBeNaN();
      expect(Number.isFinite(r.power)).toBe(true);
    }
  }
});
test("B02 a larger cell can drive power back into the variable ideal supply", () => {
  const net = solve(loop({ voltage: 0.5, e0: P.Cell, e10: P.R1 }));
  expect(net.current).toBeCloseTo(-0.5, 12);
  expect(net.flow.get(9)?.power).toBeCloseTo(0.25, 12);
  expect(net.flow.get(0)?.power).toBeCloseTo(-0.75, 12);
  expect(net.total).toBeCloseTo(0.5, 12);
});
test("B02 diode and series resistor satisfy KVL and load line on both sides of knee", () => {
  for (const voltage of [0.6, 0.7, 12]) {
    const net = solve(loop({ voltage, e0: P.Diode, e10: P.R1, r1: 100 }));
    const vd = net.flow.get(0)!.v;
    const i = net.current;
    expect(vd + 100 * i).toBeCloseTo(voltage, 11);
    expect(i - vd * 1e-6).toBeCloseTo(voltage < 0.65 ? 0 : (vd - 0.65) / 5, 11);
  }
});
test("B01 B03 B04 equivalent resistive loads and positive source losses", () => {
  const ohm = read("ohm", { voltage: 12, resistance: 4 }, 2);
  const series = read("series", { voltage: 12, r1: 1, r2: 3 });
  const parallel = read("parallel", { voltage: 12, r1: 6, r2: 12 });
  const power = read("power", { emf: 12, internal: 1, load: 3 }, 2);
  expect(ohm).toMatchObject({ current: 3, power: 36, energy: 72 });
  expect(series.v1 + series.v2).toBeCloseTo(12, 12);
  expect(parallel.i1 + parallel.i2).toBeCloseTo(3, 12);
  expect(power.energy).toBeCloseTo(54, 12);
  expect(2 * power.loss).toBeCloseTo(18, 12);
  for (const value of [series.power, parallel.power, power.input])
    expect(value).toBeCloseTo(36, 12);
});
test("B05 analytical halfway point gives signed currents, equal Joule heat, different source work", () => {
  for (const discharge of [0, 1]) {
    const r = read(
      "rc",
      { resistance: 5, capacitance: 3, voltage: 12, discharge },
      15 * Math.LN2,
    );
    expect(r.vc).toBeCloseTo(6, 12);
    expect(r.charge).toBeCloseTo(0.018, 12);
    expect(r.current).toBeCloseTo(discharge ? -0.0012 : 0.0012, 12);
    expect(r.stored).toBeCloseTo(0.054, 12);
    expect(r.heat).toBeCloseTo(0.162, 12);
    expect(r.work).toBeCloseTo(discharge ? 0 : 0.216, 12);
  }
});
test("B06 3-4-5 triangle checks transverse bar field and wire direction", () => {
  const bar = read("magnet", { moment: 0.1, x: 0, y: 3, wire: 0 });
  expect(bar.bx).toBeCloseTo(-80, 10);
  expect(bar.by).toBeCloseTo(0, 10);
  const wire = read("magnet", { wire: 1, current: 5, x: 4, y: 3 });
  expect(wire.bx).toBeCloseTo(-12, 10);
  expect(wire.by).toBeCloseTo(16, 10);
  expect(wire.angle).toBeCloseTo(126.86989765, 7);
});
test("B07 maximum prescribed emf lies inside the ±30 mV dial", () => {
  for (const direction of [-1, 1]) {
    const r = read("induction", {
      initial: direction * 0.05,
      speed: 0.15,
      turns: 500,
      field: 40,
    });
    expect(r.emf * 1000).toBeCloseTo(direction * 25.7595031, 6);
    expect(Math.abs(r.emf)).toBeLessThan(0.03);
  }
});

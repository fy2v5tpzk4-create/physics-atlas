import { describe, it, expect } from "vitest";
import { ids } from "../src/core/types";
import { models } from "../src/engine";
import {
  probes,
  defaultInstrument,
  measure,
  validInstrument,
  uncertainty,
  percentError,
  repeatInterval,
  instrumentNote,
} from "../src/measurement/noise";

const probe = {
  ...defaultInstrument("ohm"),
  range: 10,
  resolution: 0.01,
  zero: 0.1,
  noise: 0,
};
describe("manual probe", () => {
  for (const id of ids)
    it(id + " · mapped numeric signals and valid defaults", () => {
      const model = models[id];
      const p = Object.fromEntries(model.fields.map((f) => [f.key, f.value]));
      const v = model.read(model.init(p), p);
      for (const m of probes(id)) {
        expect(m).toBeDefined();
        const preset = defaultInstrument(id, m.key);
        expect(validInstrument(preset, id)).toBe(true);
        expect(m.label.every((s) => s.length > 0)).toBe(true);
        expect(
          m.key.startsWith("p.") ? p[m.key.slice(2)] : v[m.key],
        ).toBeTypeOf("number");
      }
      const first = defaultInstrument(id);
      const source = first.key.startsWith("p.")
        ? p[first.key.slice(2)]
        : v[first.key];
      expect(Number.isFinite(measure(first, source, 0))).toBe(true);
    });
  it("rejects status columns, double measurement and invalid metadata", () => {
    expect(validInstrument({ ...probe, key: "hit" }, "collision")).toBe(false);
    expect(validInstrument({ ...probe, key: "reading" }, "density")).toBe(
      false,
    );
    for (const patch of [
      { seed: 1.5 },
      { seed: -1 },
      { seed: 2 ** 32 },
      { channel: 2 },
      { range: 0 },
      { range: Infinity },
      { zero: 11 },
      { noise: -2 },
      { noise: 11 },
      { resolution: 0 },
      { resolution: 11 },
      { resolution: 1e-9 },
      { resolution: NaN },
      { resolution: "1" },
    ]) {
      expect(validInstrument({ ...probe, ...patch }, "ohm")).toBe(false);
    }
    expect(validInstrument(null, "ohm")).toBe(false);
    expect(validInstrument({ ...probe, seed: 0 }, "ohm")).toBe(true);
    expect(validInstrument({ ...probe, seed: 0xffffffff }, "ohm")).toBe(true);
  });
  it("offset, calibration and symmetric rounding about the origin", () => {
    const calibrated = { ...probe, zero: 0 };
    expect(measure(probe, 2, 0)).toBe(2.1);
    expect(measure(calibrated, 2, 0)).toBe(2);
    expect(measure(calibrated, 0.145, 0)).toBe(0.15);
    expect(measure(calibrated, -0.145, 0)).toBe(-0.15);
    expect(measure(calibrated, -0.004, 0)).toBe(0);
    expect(measure(calibrated, 10, 0)).toBe(10);
    expect(measure(calibrated, -10, 0)).toBe(-10);
    expect(measure({ ...probe, range: 0.3 }, 0.2, 0)).toBe(0.3);
    expect(measure({ ...probe, range: 0.3 }, 0.20000001, 0)).toBeNaN();
  });
  it("rejects unavailable sources and overload before and after digitisation", () => {
    for (const v of [NaN, -Infinity, Infinity, 10, -10.05])
      expect(measure(probe, v, 0)).toBeNaN();
    expect(measure({ ...probe, zero: 0, resolution: 0.06 }, 10, 0)).toBeNaN();
    expect(measure(probe, 5, -1)).toBeNaN();
    expect(measure(probe, 5, 2 ** 32)).toBeNaN();
  });
  it("repeatable noise independent of replay order, with bounded support and near-uniform moments", () => {
    const i = { ...probe, zero: 0, resolution: 0.0001, noise: 1 };
    const samples = Array.from({ length: 10000 }, (_, n) => measure(i, 0, n));
    // Python integer reference with explicit 2³² moduli at each multiply.
    expect([0, 1, 2, 39, 2 ** 32 - 1].map((n) => measure(i, 0, n))).toEqual([
      -0.5623, 0.8388, -0.8504, -0.111, -0.9336,
    ]);
    expect(samples[39]).toBe(measure(JSON.parse(JSON.stringify(i)), 0, 39));
    expect(samples[0]).not.toBe(measure({ ...i, seed: 43 }, 0, 0));
    expect(samples.every((v) => v >= -1 && v <= 1)).toBe(true);
    // Uniform(−1,1), E[x]=0, E[x²]=1/3. For 10000 independent samples
    // the SEs are 0.00577 and 0.00298. Check within about five SEs.
    expect(
      Math.abs(samples.reduce((a, b) => a + b, 0) / samples.length),
    ).toBeLessThan(0.03);
    expect(
      Math.abs(samples.reduce((a, b) => a + b * b, 0) / samples.length - 1 / 3),
    ).toBeLessThan(0.015);
  });
  it("separates known systematic bias, per-reading standard uncertainty and percent error", () => {
    expect(uncertainty(probe)).toBeCloseTo(0.00288675134594813, 14);
    expect(
      uncertainty({ ...probe, resolution: 2, noise: 1, zero: 5 }) ** 2,
    ).toBeCloseTo(2 / 3, 13);
    expect(percentError(-2.1, -2, "V")).toBeCloseTo(5, 12);
    expect(percentError(1, 0, "V")).toBeNull();
    expect(percentError(NaN, 1, "V")).toBeNull();
    expect(percentError(29.85, 26.85, "°C")).toBeCloseTo(1, 12);
    expect(instrumentNote(probe, 1)).toContain("零偏 0.1");
    expect(instrumentNote(probe, 0)).toContain("seed 42");
  });
  it("only gives a large-sample interval for unfiltered repeats with nonzero spread", () => {
    const rows = Array.from({ length: 100 }, () => ({ current: 2, "p.V": 6 }));
    expect(repeatInterval(rows, "current", 100, 2, 0.1)).toEqual([
      1.9804, 2.0196,
    ]);
    expect(repeatInterval(rows, "current", 99, 2, 0.1)).toBeNull();
    expect(repeatInterval(rows, "current", 100, 2, 0)).toBeNull();
    expect(repeatInterval(rows.slice(0, 29), "current", 29, 2, 0.1)).toBeNull();
    rows[1].current = 1;
    expect(repeatInterval(rows, "current", 100, 2, 0.1)).toBeNull();
    rows[1] = { current: 2, "p.V": 7 };
    expect(repeatInterval(rows, "current", 100, 2, 0.1)).toBeNull();
  });
});

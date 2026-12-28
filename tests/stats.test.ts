import { describe as group, it, expect } from "vitest";
import { describe, envelope } from "../src/core/stats";
group("descriptive statistics and ordinary least squares", () => {
  it("does not invent data for empty, constant or underdetermined cases", () => {
    expect(describe([])).toBeNull();
    const p = { x: 0, y: 3 };
    expect(describe([p])?.sd).toBeNull();
    expect(describe([p, { x: 0, y: 0 }])?.fit).toBeNull();
    expect(describe([p, { x: 1, y: 3 }])?.fit?.r2).toBeNull();
  });
  it("fits shifted data and gives sample SD", () => {
    const s = describe([1, 2, 3].map((x) => ({ x: x + 1e9, y: 2 * x + 3 })))!;
    expect(s).toMatchObject({
      mean: 7,
      min: 5,
      max: 9,
      sd: 2,
      range: 4,
      fit: { slope: 2, intercept: 3 - 2e9, r2: 1 },
    });
    expect(s.fit?.predict(1e9 + 4)).toBe(11);
  });
  it("reports residuals and R² for non-collinear samples", () => {
    const s = describe([1, 0, 2].map((y, x) => ({ x, y })))!;
    expect(s.fit?.r2).toBeCloseTo(0.25);
    expect(s.fit?.predict(1)).toBe(1);
  });
  it("retains spikes, acquisition order and end points in downsampled lines", () => {
    const p = Array.from({ length: 1003 }, (_, x) => ({
      x,
      y: x === 718 ? 2 : x === 747 ? -3 : 0,
    }));
    const q = envelope(p, 50);
    expect(q.length).toBeLessThanOrEqual(102);
    for (const i of [0, 718, 747, 1002]) expect(q).toContain(p[i]);
    expect(q.every(({ x }, i) => !i || x > q[i - 1].x)).toBe(true);
  });
});
import { quadratic } from "../src/core/stats";
it("fits constant acceleration, detects rank loss and declines invalid inputs", () => {
  const trial = [0, 0.5, 1, 1.5, 2].map((x) => ({
    x,
    y: 1 + 2 * x + 4.905 * x * x,
  }));
  const fit = quadratic(trial)!;
  expect(2 * fit.curvature).toBeCloseTo(9.81, 11);
  expect(fit.slope).toBeCloseTo(2, 11);
  expect(fit.intercept).toBeCloseTo(1, 11);
  expect(fit.predict(1.25)).toBeCloseTo(11.1640625, 11);
  expect(
    quadratic(trial.map((p) => ({ ...p, x: p.x + 1e9 })))?.predict(1e9 + 1.25),
  ).toBeCloseTo(11.1640625, 11);
  expect(quadratic([trial[0], trial[1], trial[0]])).toBeNull();
  expect(quadratic([...trial, { x: 1, y: NaN }])).toBeNull();
  expect(describe([...trial, { x: 1, y: NaN }])).toBeNull();
});

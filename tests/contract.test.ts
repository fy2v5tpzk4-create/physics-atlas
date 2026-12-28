import { test, expect } from "vitest";
import { catalog } from "../src/catalog";
import { lessons } from "../src/education";
import { models } from "../src/engine";
import { columns, start, record } from "../src/core/run";
import { ids } from "../src/core/types";
test("catalog has one code for every registered investigation", () => {
  expect(new Set(ids.map((id) => catalog[id].code)).size).toBe(ids.length);
  for (const registry of [catalog, models, lessons])
    expect(Object.keys(registry).sort()).toEqual([...ids].sort());
});
for (const id of ids)
  test(id + " units, axes and bilingual teaching contract", () => {
    const m = models[id],
      lesson = lessons[id];
    const cols = columns(id);
    const keys = cols.map((a) => a.key);
    expect(new Set(keys).size).toBe(cols.length);
    expect(Object.keys(record(start(id))).sort()).toEqual([...keys].sort());
    for (const key of catalog[id].axes) expect(keys).toContain(key);
    for (const metric of cols) {
      expect(typeof metric.unit).toBe("string");
      expect(metric.label.every(Boolean)).toBe(true);
    }
    for (const f of m.fields) {
      expect(f.step).toBeGreaterThan(0);
      expect(f.max).toBeGreaterThan(f.min);
      expect((f.value - f.min) / f.step).toBeCloseTo(
        Math.round((f.value - f.min) / f.step),
        6,
      );
    }
    expect(lesson.formula.length).toBeGreaterThan(3);
    expect(lesson.steps.length).toBeGreaterThan(2);
    for (const l of [
      lesson.objective,
      lesson.assumptions,
      lesson.error,
      lesson.check,
      ...lesson.steps,
    ]) {
      expect(l[0]).toMatch(/[A-Za-z]/);
      expect(l[1]).toMatch(/[\u4e00-\u9fff]/);
    }
  });

import { expect, test } from "vitest";
import { ids } from "../src/core/types";
import { start, advance, record, valid, decodeSnapshot } from "../src/core/run";
for (const id of ids)
  test(id + " saved state resumes deterministically", () => {
    const r = advance(start(id), 120, 20);
    const file = {
      version: 1 as const,
      run: r,
      date: Date.now(),
      marks: [record(r)],
      notes: "",
      hz: 20,
    };
    expect(valid(file)).toBe(true);
    expect(valid({ ...file, run: { ...r, p: {} } })).toBe(false);
    expect(valid({ ...file, hz: 0 })).toBe(false);
    expect(valid({ ...file, marks: [{ t: 2 }] })).toBe(false);
    expect(advance(decodeSnapshot(JSON.stringify(file)).run, 360, 20)).toEqual(
      advance(start(id), 480, 20),
    );
  });
test("parameter keys survive collisions and terminal sample is included", () => {
  const r = advance(start("fall"), 1200, 20);
  expect(r.rows.at(-1)).toEqual(record(r));
  expect(record(r)["p.velocity"]).toBe(0);
  expect(record(r).velocity).toBeGreaterThan(20);
});

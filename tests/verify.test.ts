import { test, expect } from "vitest";
import { verifySnapshot } from "../src/core/verify";
import { start, record, advance, type Save } from "../src/core/run";
import { ids, type Id } from "../src/core/types";
import { models } from "../src/engine";
function session(id: Id): Save {
  const baseline = start(id);
  const marks = [record(baseline), record(advance(baseline, 221, 20))];
  const f = models[id].fields[0];
  const run = advance(start(id, { ...baseline.p, [f.key]: f.max }), 1421, 20);
  return {
    version: 1,
    date: Date.now(),
    hz: 20,
    run,
    marks: [...marks, record(run)],
    notes: "<b>π</b>",
  };
}
for (const id of ids)
  test("portable replay " + id, () => {
    const data = session(id);
    const file = verifySnapshot(JSON.stringify(data));
    expect(JSON.stringify(file)).toBe(JSON.stringify(data));
  });
test("invalid schema, parameters, times and forged readings are rejected", () => {
  for (const alter of [
    (s: Save) => (s.run.s.theta = 1e6),
    (s: Save) => (s.run.p.length = 1.003),
    (s: Save) => (s.run.rows[1].angle = 12),
    (s: Save) => (s.marks[0].kinetic = 1234),
    (s: Save) => (s.run.ticks = 2 ** 51),
    (s: Save) => (s.marks[0].t = 0.006),
    (s: Save) => (s.run.rows[1].t = 999),
    (s: Save) => (s.marks[0]["p.angle"] = 0.03),
    (s: Save) => (s.notes = "x".repeat(5001)),
    (s: Save) => Object.assign(s, { extra: "x" }),
  ]) {
    const data = session("pendulum");
    alter(data);
    expect(() => verifySnapshot(JSON.stringify(data))).toThrow();
  }
});
test("missing optical reading must have a physical reason", () => {
  const data = session("refraction");
  data.marks[0].transmitted = NaN;
  expect(() => verifySnapshot(JSON.stringify(data))).toThrow();
});
test("a reset keeps later manual measurements without overriding the new clock or accepting forged data", () => {
  const initial = start("pendulum");
  const f: Save = {
    version: 1,
    date: Date.now(),
    hz: 20,
    notes: "",
    run: advance(initial, 12, 20),
    marks: [record(advance(initial, 480, 20))],
  };
  expect(verifySnapshot(JSON.stringify(f))).toEqual(f);
  const forged = structuredClone(f);
  forged.run.s.theta += 0.01;
  expect(() => verifySnapshot(JSON.stringify(forged))).toThrow();
  f.marks[0].angle += 1;
  expect(() => verifySnapshot(JSON.stringify(f))).toThrow();
});

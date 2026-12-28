import { test, expect } from "vitest";
import { start, advance, record, type Save } from "../src/core/run";
import { verifySnapshot } from "../src/core/verify";
import { tasks, starters, type StarterId } from "../src/core/starter";
function file(id: StarterId): Save {
  const run = start(id);
  const marks = {
    series: [3, 6, 9],
    collision: [0, 0.5, 1],
    lens: [0.2, 0.3, 0.5],
  }[id].map((value) => {
    const trial = start(id, { ...run.p, [tasks[id].key]: value });
    return record(id === "collision" ? advance(trial, 360, 20) : trial);
  });
  return {
    version: 1,
    date: Date.now(),
    run,
    hz: 20,
    marks,
    notes: "Three observations",
    lesson: {
      step: 4,
      prediction: "Before the test",
      parallel: id === "series",
    },
  };
}
const replay = (f: Save) => verifySnapshot(JSON.stringify(f));
for (const id of starters) {
  test(id + " completed lesson replays with its graph data", () => {
    const data = file(id);
    expect(replay(data)).toEqual(data);
  });
  test(
    id + " cannot claim completion with duplicate settings or empty reasoning",
    () => {
      const f = file(id);
      expect(() =>
        replay({ ...f, marks: [f.marks[0], f.marks[0], f.marks[2]] }),
      ).toThrow();
      expect(() => replay({ ...f, notes: " " })).toThrow();
      expect(() =>
        replay({ ...f, lesson: { ...f.lesson!, prediction: " " } }),
      ).toThrow();
      expect(() =>
        replay({ ...f, lesson: { ...f.lesson!, step: 5 } }),
      ).toThrow();
    },
  );
}
test("the collision comparison must include elastic contact and only post-contact observations", () => {
  const f = file("collision");
  const p = { ...f.run.p, restitution: 0.8 };
  f.marks[2] = record(advance(start("collision", p), 360, 20));
  expect(() => replay(f)).toThrow();
  f.marks[2] = record(f.run);
  expect(() => replay(f)).toThrow();
});
test("a change to fixed conditions and a lens at the focus are invalid in a starter lesson", () => {
  const f = file("lens");
  const changes: Record<string, number>[] = [
    { focal: 0.15 },
    { object: 0.1 },
    { screen: 0.45 },
  ];
  for (const patch of changes) {
    f.marks[0] = record(start("lens", { ...f.run.p, ...patch }));
    expect(() => replay(f)).toThrow();
  }
});
test("the v1 format still accepts normal work and blocks an incompatible lesson", () => {
  const f = { ...file("series"), run: start("pendulum"), marks: [] };
  expect(() => replay(f)).toThrow();
  delete f.lesson;
  expect(replay(f)).toEqual(f);
});

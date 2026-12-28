import { expect, test } from "vitest";
import { verifySnapshot } from "../src/core/verify";
import { start, record, type Save } from "../src/core/run";
import { template } from "../src/editor/template";
import { beginAssessment } from "../src/assessment/state";
import { defaultInstrument } from "../src/measurement/noise";
import { ids } from "../src/core/types";
function sample(id: Save["run"]["id"]): Save {
  const run = start(id);
  return {
    version: 1,
    date: Date.now(),
    hz: id === "spring" ? 60 : 20,
    run,
    marks: [record(run), record(run)],
    notes: "Context",
    report: { method: "Repeated", evaluation: "限制" },
  };
}
test("verify all three notebook extensions on every model, including optional readings", () => {
  for (const id of ids) {
    const base = sample(id);
    for (const file of [
      { ...base, assessment: beginAssessment(id) },
      { ...base, activity: template(id, 0) },
      { ...base, instrument: defaultInstrument(id), sampleIds: [1, 3] },
    ])
      expect(verifySnapshot(JSON.stringify(file))).toEqual(file);
  }
});
test("reject inconsistent activity settings and malformed instrument metadata", () => {
  const base = sample("pendulum"),
    activity = template("pendulum", 1);
  delete activity.ranges.angle;
  const incompatible = sample("pendulum");
  incompatible.marks[0] = record(
    start("pendulum", { ...base.run.p, angle: 35 }),
  );
  const instrument = defaultInstrument("pendulum");
  for (const file of [
    { ...base, activity, hz: 60 },
    { ...incompatible, activity },
    { ...base, activity, assessment: beginAssessment("pendulum") },
    { ...base, assessment: beginAssessment("spring") },
    { ...base, report: { method: "", evaluation: "", extra: true } },
    { ...base, instrument, sampleIds: [1.5, 3] },
    { ...base, instrument, sampleIds: [2, 2] },
    { ...base, instrument, sampleIds: [0] },
    { ...base, instrument: { ...instrument, key: "t" }, sampleIds: [0, 1] },
    { ...base, sampleIds: [0, 1] },
  ])
    expect(() => verifySnapshot(JSON.stringify(file))).toThrow();
});

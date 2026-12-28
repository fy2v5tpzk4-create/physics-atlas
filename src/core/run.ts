import {
  isStarter,
  tasks,
  lessonReady,
  admissible,
  type LessonState,
} from "./starter";
import { models } from "../engine";
import { ids, type Id, type Values, type Metric } from "./types";
import { rates, limit } from "./constants";
export { rates, limit };
import { migrate } from "./migrate";
import { allowed, validActivity, type Activity } from "../editor/config";
import { validInstrument, type Instrument } from "../measurement/noise";
import { validAssessment, type AssessmentState } from "../assessment/state";
export function columns(id: Id): Metric[] {
  const m = models[id];
  return [
    { key: "t", label: ["Time", "时间"], unit: "s" },
    ...m.metrics,
    ...m.fields.map((f) => ({ ...f, key: "p." + f.key })),
  ];
}
export function start(id: Id, params?: Values) {
  const m = models[id];
  const p = params ?? Object.fromEntries(m.fields.map((f) => [f.key, f.value]));
  const s = m.init(p);
  return { id, p, s, ticks: 0, rows: [sample(id, p, s)] };
}
function sample(id: Id, p: Values, s: Values): Values {
  return {
    t: s.t,
    ...models[id].read(s, p),
    ...Object.fromEntries(Object.entries(p).map(([k, v]) => ["p." + k, v])),
  };
}
export type Run = ReturnType<typeof start>;
export const record = (run: Run) => sample(run.id, run.p, run.s);
export function advance(run: Run, n: number, hz: number) {
  const { id, p } = run;
  let { s, ticks } = run;
  const extra: Values[] = [];
  for (let i = 0; i < n && !s.done; i++) {
    s = models[id].step(s, p, 1 / 240);
    if (++ticks % (240 / hz) === 0 || s.done) extra.push(sample(id, p, s));
  }
  return {
    id,
    p,
    s,
    ticks,
    rows: extra.length ? [...run.rows, ...extra].slice(-limit) : run.rows,
  };
}
export type ChartOptions = {
  xKey: string;
  yKey: string;
  scatter: boolean;
  fit: boolean;
  quadratic?: boolean;
};
export type NotebookView = {
  speed: number;
  guideStep: number;
  manual: boolean;
  group: string;
  autoPlot: ChartOptions;
  manualPlot: ChartOptions;
};
export type Save = {
  lesson?: LessonState;
  assessment?: AssessmentState;
  activity?: Activity;
  instrument?: Instrument;
  sampleIds?: number[];
  report?: { method: string; evaluation: string };
  view?: NotebookView;
  version: 1;
  date: number;
  run: Run;
  marks: Values[];
  notes: string;
  hz: number;
};
export function valid(file: Save) {
  try {
    const { id, p, s, rows, ticks } = file.run;
    if (
      file.version !== 1 ||
      !ids.includes(id) ||
      !rates.includes(file.hz) ||
      !Number.isSafeInteger(file.date) ||
      typeof file.notes !== "string" ||
      file.notes.length > 5000 ||
      !Number.isSafeInteger(ticks) ||
      ticks < 0
    )
      return false;
    if (
      Object.keys(file).some(
        (k) =>
          ![
            "version",
            "date",
            "run",
            "marks",
            "notes",
            "hz",
            "view",
            "lesson",
            "activity",
            "assessment",
            "instrument",
            "sampleIds",
            "report",
          ].includes(k),
      ) ||
      !Array.isArray(file.marks) ||
      file.marks.length > limit ||
      [file.lesson, file.activity, file.assessment, file.instrument].filter(
        (v) => v !== undefined,
      ).length > 1
    )
      return false;
    if (
      file.report !== undefined &&
      (Object.keys(file.report).length !== 2 ||
        [file.report.method, file.report.evaluation].some(
          (v) => typeof v !== "string" || v.length > 1600,
        ))
    )
      return false;
    const { activity, instrument, sampleIds, assessment } = file;
    if (
      assessment !== undefined &&
      (!validAssessment(assessment, id) || (file.view?.guideStep ?? -1) !== -1)
    )
      return false;
    if (
      activity !== undefined &&
      (!validActivity(activity) ||
        activity.id !== id ||
        activity.hz !== file.hz ||
        !allowed(activity, p) ||
        file.marks.some(
          (row) =>
            !allowed(
              activity,
              Object.fromEntries(
                models[id].fields.map((f) => [f.key, row["p." + f.key]]),
              ),
            ),
        ))
    )
      return false;
    if (instrument !== undefined) {
      if (
        !validInstrument(instrument, id) ||
        !Array.isArray(sampleIds) ||
        sampleIds.length !== file.marks.length ||
        sampleIds.some(
          (n, i) =>
            !Number.isInteger(n) ||
            n < 0 ||
            n > 0xffffffff ||
            (i > 0 && sampleIds[i - 1] >= n),
        )
      )
        return false;
    } else if (sampleIds !== undefined) return false;
    const init = start(id, p);
    const keys = Object.keys(init.rows[0]);
    if (file.lesson !== undefined) {
      if (!isStarter(id) || Object.keys(file.lesson).length !== 3) return false;
      const { step, prediction, parallel } = file.lesson;
      const controls = models[id].fields.filter((f) => f.key !== tasks[id].key);
      if (
        !Number.isInteger(step) ||
        step < 0 ||
        step > 4 ||
        typeof prediction !== "string" ||
        prediction.length > 1200 ||
        (step > 0 && !prediction.trim()) ||
        typeof parallel !== "boolean" ||
        (parallel && id !== "series") ||
        !Array.isArray(file.marks) ||
        file.marks.length > limit ||
        controls.some((f) => p[f.key] !== f.value) ||
        file.marks.some(
          (row) =>
            controls.some((f) => row["p." + f.key] !== f.value) ||
            (id === "collision" && row.hit !== 1) ||
            (id === "lens" &&
              !admissible(id, {
                object: row["p.object"],
                focal: row["p.focal"],
              })),
        ) ||
        (step >= 3 && !lessonReady(id, file.marks)) ||
        (step === 4 && !file.notes.trim())
      )
        return false;
    }
    if (file.view !== undefined) {
      const { speed, guideStep, manual, group, autoPlot, manualPlot } =
        file.view;
      if (
        Object.keys(file.view).length !== 6 ||
        ![0.25, 0.5, 1, 2, 4].includes(speed) ||
        !Number.isInteger(guideStep) ||
        guideStep < (activity ? 0 : -1) ||
        guideStep >= (activity?.steps.length ?? 4) ||
        typeof manual !== "boolean" ||
        typeof group !== "string" ||
        group.length > 180
      )
        return false;
      for (const settings of [autoPlot, manualPlot]) {
        const plotKeys =
          settings === manualPlot && instrument ? [...keys, "observed"] : keys;
        if (
          Object.keys(settings).length !==
            (settings.quadratic === undefined ? 4 : 5) ||
          (settings.quadratic !== undefined &&
            typeof settings.quadratic !== "boolean") ||
          !plotKeys.includes(settings.xKey) ||
          !plotKeys.includes(settings.yKey) ||
          settings.xKey === settings.yKey ||
          typeof settings.scatter !== "boolean" ||
          typeof settings.fit !== "boolean"
        )
          return false;
      }
    }
    const model = models[id];
    const optional = new Set(
      model.metrics.filter((m) => m.optional).map((m) => m.key),
    );
    const ok = (obj: Values, k: string[], row = false) =>
      Object.keys(obj).length === k.length &&
      k.every(
        (x) =>
          (Number.isFinite(obj[x]) && Math.abs(obj[x]) < 1e12) ||
          (row && optional.has(x) && Number.isNaN(obj[x])),
      );
    return (
      ok(
        p,
        models[id].fields.map((f) => f.key),
      ) &&
      ok(s, Object.keys(init.s)) &&
      s.t >= 0 &&
      file.date > 0 &&
      file.date <= 8640000000000000 &&
      Math.abs(s.t - ticks / 240) <
        (s.done ? 1 / 240 + 1e-7 : Math.max(1e-7, ticks * 1e-10)) &&
      (!("done" in s) || s.done === 0 || s.done === 1) &&
      [rows, file.marks].every(
        (a) =>
          Array.isArray(a) &&
          a.length <= limit &&
          a.every(
            (r) =>
              ok(r, keys, true) &&
              r.t >= 0 &&
              model.fields.every((f) => {
                const value = r["p." + f.key];
                return (
                  value >= f.min &&
                  value <= f.max &&
                  (f.min !== 0 ||
                    f.max !== 1 ||
                    f.step !== 1 ||
                    Number.isInteger(value)) &&
                  (a !== rows || value === p[f.key])
                );
              }),
          ),
      ) &&
      rows.length > 0 &&
      rows.at(-1)!.t <= s.t + 1e-7 &&
      rows.every((r, i) => i === 0 || r.t > rows[i - 1].t)
    );
  } catch {
    return false;
  }
}

// Optional readings are stored as NaN by IndexedDB. JSON has null instead.
// Only explicitly declared fields may be missing for physical reasons.
export function decodeSnapshot(json: string): Save {
  const file: Save = JSON.parse(json);
  const model = ids.includes(file?.run?.id) && models[file.run.id];
  if (!model) throw new Error("Unknown experiment");
  const optional = model.metrics.filter((m) => m.optional);
  for (const series of [file.run.rows, file.marks]) {
    if (!Array.isArray(series) || series.length > limit)
      throw new Error("Invalid size");
    for (const row of series)
      for (const { key } of optional)
        if (row[key] === null) row[key] = Number.NaN;
  }
  if (!valid(file)) throw new Error("Invalid snapshot");
  return migrate(file);
}

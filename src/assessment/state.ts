import { ids, type Id, type Metric, type Values } from "../core/types";
import type { ChartOptions } from "../core/run";
import { models } from "../engine";
import { tasks } from "./tasks";

export function variables(id: Id): Metric[] {
  const model = models[id];
  return [
    { key: "t", label: ["Time", "时间"], unit: "s" },
    ...model.metrics,
    ...model.fields
      .filter((f) => !f.hidden)
      .map((f) => ({ ...f, key: "p." + f.key })),
  ];
}

export function controls(id: Id) {
  return models[id].fields.filter(
    (f) => f.key !== tasks[id].vary && !(id === "builder" && f.key === "probe"),
  );
}

// Equipment lists are chosen from the available kits, not a free hardware simulator.
export function kits(id: Id) {
  const i = ids.indexOf(id);
  const alternatives = new Set([
    id,
    ids[(i + 3) % ids.length],
    ids[(i + 10) % ids.length],
    ids[(i + 17) % ids.length],
  ]);
  return ids.filter((key) => alternatives.has(key));
}

export interface AssessmentState {
  version: 1;
  id: Id;
  kit: Id | "";
  independent: string;
  dependent: string;
  evaluation: string;
  checked: boolean;
  explained: boolean;
  evaluated: boolean;
}

export function beginAssessment(id: Id): AssessmentState {
  return {
    version: 1,
    id,
    kit: "",
    independent: "",
    dependent: "",
    evaluation: "",
    checked: false,
    explained: false,
    evaluated: false,
  };
}

export function validAssessment(s: unknown, id: Id): s is AssessmentState {
  if (!s || typeof s !== "object" || Array.isArray(s) || !ids.includes(id))
    return false;
  const a = s as Partial<AssessmentState>;
  const keys = Object.keys(beginAssessment(id));
  if (
    Object.keys(a).length !== keys.length ||
    !keys.every((key) => Object.hasOwn(a, key))
  )
    return false;
  const axisKeys = ["", ...variables(id).map((v) => v.key)];
  return (
    a.version === 1 &&
    a.id === id &&
    (a.kit === "" || (!!a.kit && kits(id).includes(a.kit))) &&
    typeof a.independent === "string" &&
    axisKeys.includes(a.independent) &&
    typeof a.dependent === "string" &&
    axisKeys.includes(a.dependent) &&
    typeof a.evaluation === "string" &&
    a.evaluation.length <= 1800 &&
    typeof a.checked === "boolean" &&
    typeof a.explained === "boolean" &&
    typeof a.evaluated === "boolean"
  );
}

// Recompute from the visible manual plot; no score is trusted from a file.
// A valid observation can be flat (e.g. acceleration against mass in vacuum).
export function evidence(
  state: AssessmentState,
  marks: Values[],
  options: ChartOptions,
  manual: boolean,
) {
  const { id } = state;
  const task = tasks[id];
  const fixed = controls(id);
  const usable = manual && marks.length > 0;
  const errors = usable
    ? marks.findIndex(
        (r) =>
          !Number.isFinite(r[task.x]) ||
          !Number.isFinite(r[task.y]) ||
          !task.valid(r),
      )
    : -1;
  const changed = usable
    ? marks.findIndex((r) =>
        fixed.some((f) => {
          const key = "p." + f.key;
          return !Number.isFinite(r[key]) || r[key] !== marks[0][key];
        }),
      )
    : -1;
  const distinct = usable
    ? new Set(marks.map((r) => r[task.x]).filter(Number.isFinite)).size
    : 0;
  const coverage = task.spans(marks);
  const readings = usable && errors === -1 && distinct >= 3 && coverage;
  const rubric = {
    equipment: state.kit === id,
    variables: state.independent === task.x && state.dependent === task.y,
    readings,
    controls: readings && changed === -1,
    plot: readings && options.xKey === task.x && options.yKey === task.y,
  };
  return { rubric, errors, changed, distinct, coverage };
}

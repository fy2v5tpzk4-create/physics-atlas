import { models } from "../engine";
import { ids, type Id, type Field, type Values } from "../core/types";
import { rates } from "../core/constants";

export type Activity = {
  version: 1;
  id: Id;
  title: string;
  initial: Values;
  ranges: Record<string, { min: number; max: number }>;
  steps: string[];
  question: string;
  theory: string;
  hz: number;
  minRecords: number;
};

export const maxActivityBytes = 64 * 1024;
export const lengths = {
  title: 100,
  step: 500,
  steps: 10,
  question: 1000,
  theory: 1500,
  records: 100,
};

const plain = (v: unknown): v is Record<string, unknown> =>
  v !== null &&
  typeof v === "object" &&
  Object.getPrototypeOf(v) === Object.prototype;
const exact = (v: Record<string, unknown>, keys: string[]) =>
  Object.keys(v).length === keys.length &&
  keys.every((key) => Object.hasOwn(v, key));
const text = (v: unknown, max: number): v is string =>
  typeof v === "string" &&
  v.length <= max &&
  v.trim().length > 0 &&
  !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(v);

function onGrid(f: Field, v: unknown): v is number {
  if (typeof v !== "number" || !Number.isFinite(v) || v < f.min || v > f.max)
    return false;
  // The workbench itself rounds to six places. Avoid a tolerance that
  // would admit subtly different settings in a saved control group.
  const n = Math.round((v - f.min) / f.step);
  return Number((f.min + n * f.step).toFixed(6)) === v;
}

export function fieldError(
  f: Field,
  initial: unknown,
  range: unknown,
  lang: 0 | 1,
) {
  const name = f.label[lang];
  if (!onGrid(f, initial))
    return (
      name +
      (lang
        ? " 的初值超出范围或不符合步长。"
        : " needs an initial value on its allowed scale.")
    );
  if (
    !plain(range) ||
    !exact(range, ["min", "max"]) ||
    !onGrid(f, range.min) ||
    !onGrid(f, range.max) ||
    range.min >= range.max
  )
    return (
      name +
      (lang
        ? " 的上下限必须在量程内、符合步长，且下限小于上限。"
        : " needs two limits on the allowed scale, lower before upper.")
    );
  if (initial < range.min || initial > range.max)
    return (
      name +
      (lang
        ? " 的初值不在设定的范围内。"
        : " starts outside the selected limits.")
    );
  return "";
}

function reachable(key: string, initial: Values, ranges: Activity["ranges"]) {
  // A circuit edit also moves the probe to the target slot.
  if (initial.probe !== undefined && /^e\d+$/.test(key)) {
    const i = Number(key.slice(1));
    const probe = ranges.probe;
    return probe ? i >= probe.min && i <= probe.max : i === initial.probe;
  }
  if (initial.air === 0 && ["density", "area", "cd"].includes(key))
    return !!ranges.air;
  if (
    initial.loaded !== undefined &&
    key === (initial.loaded ? "volume" : "pressure")
  )
    return !!ranges.loaded;
  if (
    initial.wire !== undefined &&
    key === (initial.wire ? "moment" : "current")
  )
    return !!ranges.wire;
  return true;
}

// Never merge untrusted keys into an existing object. Validate exact shapes,
// including non-sidebar fields such as the B02 component slots.
export function activityError(v: unknown, lang: 0 | 1): string {
  const bad = lang
    ? "配置与当前实验模板不兼容，请检查文件版本和字段。"
    : "Unsupported activity. Check the template, file version and fields.";
  if (
    !plain(v) ||
    !exact(v, [
      "version",
      "id",
      "title",
      "initial",
      "ranges",
      "steps",
      "question",
      "theory",
      "hz",
      "minRecords",
    ]) ||
    v.version !== 1 ||
    !ids.includes(v.id as Id)
  )
    return bad;
  if (
    !text(v.title, lengths.title) ||
    !text(v.question, lengths.question) ||
    !text(v.theory, lengths.theory)
  )
    return lang
      ? "请填写标题、原理和问题，并检查字数。"
      : "Check the title, theory and question for missing or too much text.";
  if (
    !Array.isArray(v.steps) ||
    v.steps.length < 1 ||
    v.steps.length > lengths.steps ||
    Array.from(v.steps).some((s) => !text(s, lengths.step))
  )
    return lang
      ? "请提供 1–10 个非空步骤，每步不超过 500 字。"
      : "Provide 1–10 nonempty steps with up to 500 characters each.";
  if (
    !rates.includes(v.hz as number) ||
    typeof v.minRecords !== "number" ||
    !Number.isInteger(v.minRecords) ||
    v.minRecords < 1 ||
    v.minRecords > lengths.records
  )
    return lang
      ? "请选择采样频率，最低记录数须为 1–100 的整数。"
      : "Choose a sampling rate and an integer record count from 1 to 100.";
  const { initial, ranges } = v;
  const fields = models[v.id as Id].fields;
  const keys = fields.map((f) => f.key);
  if (
    !plain(initial) ||
    !plain(ranges) ||
    !exact(initial, keys) ||
    Object.keys(ranges).some((k) => !keys.includes(k))
  )
    return bad;
  let editable = false;
  for (const f of fields) {
    const key = f.key;
    const active = Object.hasOwn(ranges, key);
    const problem = fieldError(
      f,
      initial[key],
      active ? ranges[key] : { min: f.min, max: f.max },
      lang,
    );
    if (problem) return problem;
    if (
      active &&
      reachable(key, initial as Values, ranges as Activity["ranges"])
    )
      editable = true;
  }
  if (!editable)
    return lang
      ? "至少保留一个可操作的变量，检查是否锁定了关联开关。"
      : "Allow at least one usable variable. Check any locked switches.";
  return "";
}

export function validActivity(v: unknown): v is Activity {
  return !activityError(v, 0);
}

// Use after validating the activity. Check the entire proposed parameter
// vector so simultaneous component moves are either accepted or rejected.
export function allowed(a: Activity, p: Values): boolean {
  const fields = models[a.id].fields;
  return (
    plain(p) &&
    Object.keys(p).length === fields.length &&
    fields.every((f) => {
      const value = p[f.key];
      if (!Object.hasOwn(p, f.key) || !onGrid(f, value)) return false;
      const range = a.ranges[f.key];
      return range
        ? value >= range.min && value <= range.max
        : value === a.initial[f.key];
    })
  );
}
export function decodeActivity(json: string): Activity {
  if (
    json.length > maxActivityBytes ||
    new TextEncoder().encode(json).length > maxActivityBytes
  )
    throw Error("Size");
  const data: unknown = JSON.parse(json);
  if (!validActivity(data)) throw Error("Invalid activity");
  return data;
}

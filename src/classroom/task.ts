import { catalog } from "../catalog";
import { columns } from "../core/run";
import type { Id, Metric } from "../core/types";
import {
  activityError,
  maxActivityBytes,
  type Activity,
} from "../editor/config";
import { template } from "../editor/template";
import { defaultInstrument, probes } from "../measurement/noise";

// This is the complete, public interchange schema. Answer notes never enter it.
export type Sheet = {
  version: 1;
  activity: Activity;
  prediction: string;
  controls: string;
  xKey: string;
  yKey: string;
  repeats: number;
  resolution: number;
  figures: number;
};

export const maxSheetBytes = maxActivityBytes;
export const maxPrompt = 600;
export function label(m: Metric, lang: 0 | 1) {
  return m.label[lang] + (m.unit ? " (" + m.unit + ")" : "");
}

export function resolutionFor(id: Id, key: string) {
  return probes(id).some((m) => m.key === key)
    ? defaultInstrument(id, key).resolution
    : 0.001;
}

export function sheet(id: Id, lang: 0 | 1): Sheet {
  const t = (en: string, zh: string) => (lang ? zh : en);
  const [xKey, yKey] =
    id === "series" || id === "parallel"
      ? ["p.voltage", "current"]
      : id === "lens"
        ? ["p.object", "image"]
        : catalog[id].axes;
  const activity = template(id, lang);
  // The regular activity contains theory and worked steps. Replace both
  // rather than distributing the teacher's hints with the student file.
  activity.theory = t(
    "Record your own prediction before collecting data.",
    "请在采样前写下自己的预测。",
  );
  activity.steps = [
    t(
      "Check the starting values and the quantities you will keep fixed.",
      "确认初始条件和需保持不变的量。",
    ),
    t(
      "Change one condition at a time. Take repeated readings for each setting.",
      "每次只改变一个条件。在同一条件下重复读数。",
    ),
    t(
      "Plot the means and use your measurements to explain the pattern.",
      "用均值作图，根据测量结果解释变化规律。",
    ),
  ];
  activity.question = t(
    "What relationship does your graph suggest? Cite two measurements and discuss one limitation.",
    "图像反映了怎样的关系？请引用两组数据，并说明一项实验局限。",
  );
  return {
    version: 1,
    activity,
    xKey,
    yKey,
    repeats: 3,
    figures: 3,
    resolution: resolutionFor(id, yKey),
    prediction: t(
      "How do you expect Y to change as X increases? Explain your reasoning.",
      "随着自变量 X 增大，你预测因变量 Y 会怎样变化？请说明理由。",
    ),
    controls: t(
      "Which quantities must stay fixed? How will you keep each one constant?",
      "哪些量需要保持不变？你将如何控制这些量？",
    ),
  };
}

const schema: (keyof Sheet)[] = [
  "version",
  "activity",
  "prediction",
  "controls",
  "xKey",
  "yKey",
  "resolution",
  "repeats",
  "figures",
];
function within(n: number, min: number, max: number) {
  return Number.isInteger(n) && n >= min && n <= max;
}
export function sheetError(s: Sheet, lang: 0 | 1) {
  const t = (en: string, zh: string) => (lang ? zh : en);
  if (
    !s ||
    typeof s !== "object" ||
    Object.getPrototypeOf(s) !== Object.prototype ||
    s.version !== 1 ||
    Object.keys(s).length !== schema.length ||
    !schema.every((k) => Object.hasOwn(s, k))
  )
    return t("Unsupported sheet format.", "不支持的任务单格式。");
  const err = activityError(s.activity, lang);
  if (err) return err;
  if (
    ![s.prediction, s.controls].every(
      (v) =>
        typeof v === "string" &&
        v.trim() &&
        v.length <= maxPrompt &&
        !/[\0-\x08\x0B\x0C\x0E-\x1F\x7F]/.test(v),
    )
  )
    return t(
      "Complete the prediction and variable-control prompts.",
      "请填写预测题和变量控制题。",
    );
  const metrics = columns(s.activity.id);
  if (
    s.xKey === s.yKey ||
    ![s.xKey, s.yKey].every((k) => metrics.some((m) => m.key === k))
  )
    return t(
      "Select two different quantities from this experiment.",
      "请选择本实验中两个不同的量。",
    );
  if (!within(s.repeats, 1, 8) || !within(s.figures, 2, 8))
    return t(
      "Use 1–8 repeats and 2–8 significant figures.",
      "重复次数为 1–8 次，有效数字为 2–8 位。",
    );
  if (
    !Number.isFinite(s.resolution) ||
    s.resolution < 1e-9 ||
    s.resolution > 1e6
  )
    return t(
      "Resolution must be between 10⁻⁹ and 10⁶.",
      "分辨率须在 10⁻⁹ 到 10⁶ 之间。",
    );
  return "";
}
export function decodeSheet(json: string): Sheet {
  if (
    json.length > maxSheetBytes ||
    new TextEncoder().encode(json).length > maxSheetBytes
  )
    throw Error("Size");
  const s: Sheet = JSON.parse(json);
  const err = sheetError(s, 0);
  if (err) throw Error(err);
  return s;
}

import { catalog } from "../catalog";
import { columns, type ChartOptions } from "../core/run";
import { describe } from "../core/stats";
import type { Id, Metric, Values } from "../core/types";
import { measure, uncertainty, type Instrument } from "../measurement/noise";
import { sheet, decodeSheet, type Sheet } from "./task";

export type Locale = 0 | 1;
export type Source = {
  id: Id;
  rows: Values[];
  xKey: string;
  yKey: string;
};
export type Cell = {
  raw: string;
  flag: boolean;
  model?: number;
  time?: number;
};
export type Entry = { x: string; cells: Cell[]; conditions?: string };
export type Book = {
  version: 1;
  task: Sheet | null;
  names: [string, string, string, string];
  repeats: number;
  q: number;
  digits: number;
  rows: Entry[];
  prediction: string;
  controls: string;
  conclusion: string;
  bars: boolean;
  options: ChartOptions;
};
export const maxRows = 100;
export const cell = (): Cell => ({ raw: "", flag: false });
export const row = (n: number): Entry => ({
  x: "",
  cells: Array.from({ length: n }, cell),
});
export const hasData = (b: Book) =>
  b.rows.some((r) => r.x || r.cells.some((c) => c.raw)) ||
  !!(b.prediction || b.controls || b.conclusion);
export const hasSample = (b: Book) =>
  b.rows.some((r) => r.cells.some((c) => c.model !== undefined));
export const lessonKey = (k: string) => "atlas.classroom.student.v1." + k;
export const defaultPlot = (lens = false): ChartOptions => ({
  xKey: lens ? "inverseX" : "x",
  yKey: lens ? "inverseY" : "mean",
  fit: true,
  scatter: true,
});
export function practice(id: Id, l: Locale) {
  const s = sheet(id, l),
    t = (en: string, zh: string) => (l ? zh : en);
  const lens = id === "lens";
  if (!lens && id !== "series" && id !== "parallel") return s;
  const key = lens ? "object" : "voltage";
  s.activity.ranges = {
    [key]: { ...s.activity.ranges[key], min: lens ? 0.15 : 0 },
  };
  if (lens) {
    s.activity.title = t(
      "Converging lens · reciprocal plot",
      "凸透镜 · 倒数图像",
    );
    s.prediction = t(
      "How will the image move as the object moves away from the lens?",
      "物体远离凸透镜时，实像会怎样移动？",
    );
    s.controls = t(
      "Keep f = 0.10 m. Try u = 0.20, 0.25, 0.30 and 0.50 m. Measure v from the ray intersection.",
      "固定焦距 0.10 m。试取物距 0.20、0.25、0.30、0.50 m，从光线交点读取像距。",
    );
    s.activity.question = t(
      "Plot 1/v against 1/u. Use the slope and intercept to test the thin lens equation.",
      "以 1/u 为横轴、1/v 为纵轴。用斜率和截距检验薄透镜公式，估计焦距。",
    );
  } else {
    s.prediction = t(
      "Which connection draws more current at the same voltage?",
      "在相同电压下，哪种接法的总电流更大？",
    );
    s.controls = t(
      "Keep 2 Ω and 3 Ω connected. Try 3, 6 and 9 V for both circuits. Use separate tabs for the two fits.",
      "固定 2 Ω 和 3 Ω，保持开关闭合。两种接法都试取 3、6、9 V，在各自的表中分别拟合。",
    );
    s.activity.question = t(
      "Compare the slopes of the I–V graphs. How do they relate to equivalent resistance?",
      "比较两张 I–V 图像的斜率，说明它们与等效电阻的关系。",
    );
  }
  return s;
}
export function createBook(task: Sheet | null, lens = false): Book {
  const repeats = task?.repeats ?? 3;
  return {
    version: 1,
    task,
    names: ["X", "", "Y", ""],
    repeats,
    q: task?.resolution ?? 0.01,
    digits: task?.figures ?? 3,
    rows: Array.from({ length: task?.activity.minRecords ?? 4 }, () =>
      row(repeats),
    ),
    prediction: "",
    controls: "",
    conclusion: "",
    bars: true,
    options: defaultPlot(lens),
  };
}
export const number = (s: string) => {
  const raw = s.trim();
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(raw)) return NaN;
  const v = Number(raw);
  return Math.abs(v) <= 1e15 &&
    (Math.abs(v) >= 1e-15 || (v === 0 && !/[1-9]/.test(raw.split(/e/i)[0])))
    ? v
    : NaN;
};
export function sig(v: number, digits: number) {
  return Number.isFinite(v) ? v.toPrecision(digits) : "—";
}
export function summarize(r: Entry, q: number) {
  const points = r.cells
    .map((c, i) => ({ x: i, y: c.flag ? NaN : number(c.raw) }))
    .filter((p) => Number.isFinite(p.y));
  const stats = describe(points);
  // Keep resolution as a single Type B floor even for repeated identical readings.
  const floor = uncertainty({
    key: "",
    noise: 0,
    zero: 0,
    range: 1e15,
    resolution: q,
    seed: 0,
  });
  const u = stats
    ? Math.hypot(floor, (stats.sd ?? 0) / Math.sqrt(stats.n))
    : NaN;
  return { n: points.length, mean: stats?.mean ?? NaN, u, floor };
}
export function variables(b: Book): [Metric, Metric] {
  const s = b.task;
  if (s) {
    const cols = columns(s.activity.id);
    return [
      cols.find((c) => c.key === s.xKey)!,
      cols.find((c) => c.key === s.yKey)!,
    ];
  }
  const [a, au, d, du] = b.names;
  return [
    { key: "x", unit: au, label: [a || "X", a || "X"] },
    { key: "mean", unit: du, label: [d || "Y", d || "Y"] },
  ];
}
function inverse(unit: string) {
  return !unit ? "" : unit === "m" ? "m⁻¹" : "(" + unit + ")⁻¹";
}
export const ratio = (y: string, x: string) =>
  y === x
    ? "1"
    : (y || "1") + "/" + (x.includes("/") ? "(" + x + ")" : x || "1");
const reciprocal = (v: number) => (v === 0 ? NaN : 1 / v);
export function graph(b: Book) {
  const [a, d] = variables(b);
  const metrics: Metric[] = [
    { ...a, key: "x" },
    { ...d, key: "mean", label: ["Mean " + d.label[0], d.label[1] + "均值"] },
    ...Array.from({ length: b.repeats }, (_, i): Metric => ({
      key: "r" + i,
      label: [d.label[0] + " #" + (i + 1), d.label[1] + " #" + (i + 1)],
      unit: d.unit,
    })),
    {
      key: "inverseX",
      label: ["1 / " + a.label[0], "1 / " + a.label[1]],
      unit: inverse(a.unit),
    },
    {
      key: "inverseY",
      label: ["1 / mean " + d.label[0], "1 / " + d.label[1] + "均值"],
      unit: inverse(d.unit),
    },
  ];
  const mx = metrics.find((m) => m.key === b.options.xKey)!,
    my = metrics.find((m) => m.key === b.options.yKey)!;
  const rows = b.rows.map((r): Values => {
    const x = number(r.x),
      { mean, u, floor } = summarize(r, b.q);
    const out: Values = {
      x,
      mean,
      inverseX: reciprocal(x),
      inverseY: reciprocal(mean),
    };
    r.cells.forEach((c, i) => (out["r" + i] = c.flag ? NaN : number(c.raw)));
    out.u =
      my.key === "mean"
        ? u
        : my.key === "inverseY"
          ? u / mean ** 2
          : my.key.startsWith("r")
            ? floor
            : NaN;
    // No invented points from rows missing the independent setting.
    if (!Number.isFinite(x)) for (const key of Object.keys(out)) out[key] = NaN;
    return out;
  });
  const stats = describe(
    rows
      .map((v) => ({ x: v[mx.key], y: v[my.key] }))
      .filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y)),
  );
  return { metrics, mx, my, unit: ratio(my.unit, mx.unit), rows, stats };
}
export function resize(b: Book, n: number) {
  if (
    !Number.isInteger(n) ||
    n < 1 ||
    n > 8 ||
    b.rows.some((r) => r.cells.slice(n).some((c) => c.raw))
  )
    return b;
  const invalid = [b.options.xKey, b.options.yKey].some(
    (k) => k.startsWith("r") && Number(k.slice(1)) >= n,
  );
  return {
    ...b,
    repeats: n,
    options: invalid ? defaultPlot() : b.options,
    rows: b.rows.map((r) => ({
      ...r,
      cells: Array.from({ length: n }, (_, i) => r.cells[i] ?? cell()),
    })),
  };
}
export function append(b: Book, rows: Values[]) {
  const s = b.task;
  if (!s) throw Error("No model");
  const next = b.rows.map((r) => ({ ...r, cells: r.cells.slice() }));
  const meter: Instrument = {
    key: s.yKey,
    range: 1e15,
    resolution: b.q,
    zero: 0,
    noise: 0,
    seed: 0,
  };
  for (const v of rows) {
    const x = v[s.xKey],
      model = v[s.yKey],
      y = measure(meter, model, 0);
    if (
      !Number.isFinite(v.t) ||
      ![x, model, y].every((k) => Number.isFinite(number(String(k))))
    )
      throw Error("missing");
    const conditions = JSON.stringify(
      Object.fromEntries(
        Object.entries(v).filter(
          ([key]) =>
            (key.startsWith("p.") ||
              (key === "t" && !catalog[s.activity.id].static)) &&
            key !== s.xKey,
        ),
      ),
    );
    const empty = (r: Entry) => r.cells.some((c) => !c.raw);
    let target =
      next.find(
        (r) => number(r.x) === x && r.conditions === conditions && empty(r),
      ) ?? next.find((r) => !r.x.trim() && r.cells.every((c) => !c.raw));
    if (!target) {
      if (next.length >= maxRows) throw Error("full");
      target = row(b.repeats);
      next.push(target);
    }
    target.x = String(x);
    target.conditions = conditions;
    target.cells[target.cells.findIndex((c) => !c.raw)] = {
      raw: String(y),
      flag: false,
      model,
      time: v.t,
    };
  }
  return { ...b, rows: next };
}
export function readBook(raw: string): Book {
  if (raw.length > 2000000) throw Error("size");
  const b: Book = JSON.parse(raw);
  const text = (v: unknown, max = 1600) =>
    typeof v === "string" && v.length <= max;
  const valid = (v: number, max: number) =>
    Number.isInteger(v) && v >= 1 && v <= max;
  if (
    !b ||
    b.version !== 1 ||
    !Array.isArray(b.rows) ||
    !valid(b.rows.length, maxRows) ||
    !valid(b.repeats, 8) ||
    !valid(b.digits, 8) ||
    b.digits < 2 ||
    !Number.isFinite(b.q) ||
    b.q < 1e-9 ||
    b.q > 1e6 ||
    typeof b.bars !== "boolean" ||
    !Array.isArray(b.names) ||
    b.names.length !== 4 ||
    !b.names.every((s) => text(s, 40)) ||
    ![b.prediction, b.controls, b.conclusion].every((v) => text(v))
  )
    throw Error("schema");
  if (b.task !== null) b.task = decodeSheet(JSON.stringify(b.task));
  for (const r of b.rows) {
    if (
      !text(r.x, 40) ||
      !Array.isArray(r.cells) ||
      r.cells.length !== b.repeats ||
      (r.conditions !== undefined && !text(r.conditions, 4096))
    )
      throw Error("row");
    for (const c of r.cells)
      if (
        !text(c.raw, 40) ||
        typeof c.flag !== "boolean" ||
        (c.model !== undefined &&
          (!Number.isFinite(c.model) || !Number.isFinite(c.time)))
      )
        throw Error("reading");
  }
  const o = b.options;
  if (
    !o ||
    typeof o.fit !== "boolean" ||
    typeof o.scatter !== "boolean" ||
    o.xKey === o.yKey ||
    ![o.xKey, o.yKey].every((k) =>
      [
        "x",
        "mean",
        "inverseX",
        "inverseY",
        ...b.rows[0].cells.map((_, i) => "r" + i),
      ].includes(k),
    )
  )
    throw Error("graph");
  return b;
}

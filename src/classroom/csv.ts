import {
  type Book,
  type Locale,
  graph,
  summarize,
  variables,
  number,
} from "./book";
import { label } from "./task";

function quote(v: unknown) {
  const s = typeof v === "number" && !Number.isFinite(v) ? "" : String(v ?? "");
  const safe =
    /^[\s]*[=+@-]/.test(s) && !Number.isFinite(number(s)) ? "'" + s : s;
  return '"' + safe.replaceAll('"', '""') + '"';
}
export function classroomCsv(b: Book, l: Locale) {
  const t = (en: string, zh: string) => (l ? zh : en);
  const g = graph(b),
    [a, d] = variables(b);
  const linear = b.options.fit && !b.options.quadratic ? g.stats?.fit : null;
  const records: unknown[][] = [
    [
      "Physics Atlas",
      t("Classroom · simulated or hand-entered", "课堂记录 · 虚拟采样或手填"),
      b.task?.activity.title,
    ],
    [
      t("Independent", "自变量"),
      label(a, l),
      t("Dependent", "因变量"),
      label(d, l),
    ],
    [
      t("Resolution", "分辨率"),
      b.q,
      d.unit,
      t("Significant figures (display)", "显示有效数字"),
      b.digits,
    ],
    ["X", label(g.mx, l), "Y", label(g.my, l)],
    [t("Prediction", "预测"), b.prediction],
    [t("Controls", "变量控制"), b.controls],
    [t("Conclusion", "结论"), b.conclusion],
  ];
  if (linear)
    records.push([
      t("Slope", "斜率"),
      linear.slope,
      g.unit,
      t("Intercept", "截距"),
      linear.intercept,
      g.my.unit,
    ]);
  records.push([
    t("Row", "行"),
    label(a, l),
    ...b.rows[0].cells.flatMap((_, i) => [
      label(d, l) + " #" + (i + 1),
      t("Flagged", "标记异常"),
      t("Model", "模型值"),
      t("Time (s)", "时间 (s)"),
    ]),
    "n",
    t("Mean", "均值"),
    "u",
    label(g.mx, l),
    label(g.my, l),
    "u(Y)",
    t("Model settings", "模型条件"),
  ]);
  b.rows.forEach((r, i) => {
    if (!r.x && !r.cells.some((c) => c.raw)) return;
    const { mean, n, u } = summarize(r, b.q);
    const p = g.rows[i];
    records.push([
      i + 1,
      r.x,
      ...r.cells.flatMap((c) => [c.raw, c.flag ? 1 : 0, c.model, c.time]),
      n,
      mean,
      u,
      p[g.mx.key],
      p[g.my.key],
      p.u,
      r.conditions,
    ]);
  });
  return "\ufeff" + records.map((r) => r.map(quote).join(",")).join("\r\n");
}

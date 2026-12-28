import type { Comparison } from "../core/groups";
import project from "../../package.json";
import { catalog } from "../catalog";
import { isStarter, tasks as starters } from "../core/starter";
import { limit } from "../core/constants";
import { names as componentNames } from "../modules/builder/network";
import { tasks } from "../assessment/tasks";
import { lessons } from "../education";
import { describe, quadratic } from "../core/stats";
import type { Values, Id, Metric } from "../core/types";
import type { Save, ChartOptions } from "../core/run";

export type ReportInput = {
  file: Save;
  rows: Values[];
  comparison?: Comparison;
  metrics: Metric[];
  options: ChartOptions;
  lang: 0 | 1;
  displayId: Id;
  manual: boolean;
  frozen: boolean;
  uncertainty?: number;
  measurementNote?: string;
  objective?: string;
  worksheet?: {
    prediction: string;
    apparatus: string;
    method: string;
    limits: string;
    error: string;
    title: string;
  };
};
export type StudentFields = NonNullable<Save["report"]>;
export function clean(value: string) {
  // Preserve supplementary characters and exact student line breaks. Both
  // formats must treat student text as data, including XML control bytes.
  return value
    .replace(
      /[^\x09\x0A\x0D\x20-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu,
      "�",
    )
    .replace(/\r\n?/g, "\n");
}
export function escape(value: string) {
  return clean(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
export const raw = (n: number) => (Number.isFinite(n) ? String(n) : "—");
const rounded = (n: number | null) =>
  n === null ? "—" : raw(Number(n.toPrecision(8)));

export function reportData(
  input: ReportInput,
  fields: StudentFields = input.file.report ?? { method: "", evaluation: "" },
) {
  const {
    file,
    rows,
    metrics,
    lang,
    options,
    displayId,
    manual,
    frozen,
    uncertainty,
    measurementNote,
  } = input;
  if (!rows.length || rows.length > limit) throw Error("Invalid sample count");
  const t = (en: string, zh: string) => (lang ? zh : en);
  const { activity, assessment } = file;
  const entry = catalog[displayId],
    lesson = lessons[displayId];
  const x = metrics.find((m) => m.key === options.xKey),
    y = metrics.find((m) => m.key === options.yKey);
  if (!x || !y || x === y) throw Error("Invalid axes");
  const label = (m: Metric) =>
    m.label[lang] + (m.unit ? " (" + m.unit + ")" : "");
  const { comparison } = input;
  const pairs = rows.map((row) => ({
    x: row[x.key],
    y: row[y.key],
    series: comparison?.index.get(row),
  }));
  const points = pairs.filter(
    (p) => Number.isFinite(p.x) && Number.isFinite(p.y),
  );
  const stats = describe(points);
  const fit =
    options.fit && stats
      ? options.quadratic
        ? quadratic(points)
        : stats.fit
      : null;
  const u =
    uncertainty !== undefined && Number.isFinite(uncertainty) && uncertainty > 0
      ? uncertainty
      : undefined;
  const fixed: string[] = [],
    changed: string[] = [];
  // The displayed controls may have changed after a manual reading, or the
  // graph might be frozen. Conditions must be recovered from the selected rows.
  for (const m of metrics.filter((m) => m.key.startsWith("p."))) {
    const v = rows[0][m.key];
    if (rows.every((row) => row[m.key] === v))
      fixed.push(label(m) + " = " + raw(v));
    else changed.push(label(m));
  }
  const mode = manual
    ? t("Manual readings", "手动记录")
    : frozen
      ? t("Frozen automatic series", "已冻结自动序列")
      : t("Automatic series", "自动采样");
  const date =
    new Date(file.date).toISOString().slice(0, 19).replace("T", " ") + " UTC";
  const caption =
    "X · " +
    label(x) +
    "    /    Y · " +
    label(y) +
    (comparison
      ? "   ·   " +
        (comparison.labels.join("   /   ") ||
          t(
            "More than six conditions, pooled points.",
            "超过六组条件，合并显示散点。",
          ))
      : "");
  const selection =
    mode +
    "   ·   " +
    rows.length +
    t(rows.length === 1 ? " row" : " rows", " 条记录") +
    "   ·   " +
    points.length +
    t(points.length === 1 ? " finite pair" : " finite pairs", " 个有效数据对") +
    (manual
      ? ""
      : "   ·   " +
        t("Rate setting at export", "导出时采样设置") +
        " " +
        file.hz +
        " Hz");
  const { worksheet } = input;
  const method =
    worksheet?.method ??
    t(
      "This report uses the selected rows in acquisition order. Time is simulation time and may restart between trials.",
      "本报告按采集顺序使用当前选中的记录。时间为模拟时间，不同试次可重新计时。",
    );
  const paired = file.run.id === "series" && displayId === "parallel";
  const starter =
    file.lesson && isStarter(file.run.id) ? starters[file.run.id] : undefined;
  const steps =
    activity?.steps ??
    (starter ? [starter.change[lang], starter.measure[lang]] : []);
  const chosen = (key: string) => {
    const metric = metrics.find((m) => m.key === key);
    return metric ? label(metric) : "—";
  };
  const initial = [
    [
      t("Investigation", "实验目标"),
      activity?.question ||
        input.objective ||
        starter?.question[lang] ||
        (assessment ? tasks[displayId].question[lang] : lesson.objective[lang]),
    ],
    [t("Activity theory", "活动原理"), activity?.theory ?? ""],
    [
      t("Assigned steps", "活动步骤"),
      steps.map((s, i) => String(i + 1) + ". " + s).join("\n"),
    ],
    [
      t("Apparatus", "实验器材"),
      assessment ? "" : (worksheet?.apparatus ?? lesson.apparatus[lang]),
    ],
    [
      t("Student kit selection", "学生选择的器材组"),
      assessment
        ? assessment.kit
          ? catalog[assessment.kit].name[lang]
          : "—"
        : "",
    ],
    [
      t(
        "Student variables · Independent / dependent",
        "学生选择的变量 · 自变量 / 因变量",
      ),
      assessment
        ? chosen(assessment.independent) + " / " + chosen(assessment.dependent)
        : "",
    ],
    [
      t("Circuit slot codes", "电路插槽编码"),
      displayId === "builder"
        ? componentNames
            .map((names, i) => i + " " + names[lang])
            .join("  ·  ") +
          t(
            ". Negative values reverse terminal order.",
            "。负值表示反转端子顺序。",
          )
        : "",
    ],
    [
      t("Student prediction", "学生预测"),
      worksheet?.prediction ?? file.lesson?.prediction ?? "",
    ],
    [
      t("Method", "实验方法"),
      method +
        (paired
          ? t(
              " Both branches are closed. Parallel results are recalculated at the recorded voltage and resistances.",
              " 两条支路均闭合，并联结果按所记录的电压和电阻重算。",
            )
          : ""),
    ],
    [t("Student procedure", "学生操作说明"), fields.method],
    [
      t("Fixed settings in these records", "本组记录中的固定条件"),
      fixed.join("    ·    "),
    ],
    [
      t("Varying settings in the data tables", "数据表中变化的条件"),
      changed.join("    ·    "),
    ],
  ];
  const facts = [
    stats
      ? t("Vertical values for finite pairs", "有效数据对的纵轴统计量") +
        " (" +
        (y.unit || "1") +
        ")    " +
        [
          [t("Mean", "均值"), rounded(stats.mean)],
          [t("Min", "最小值"), rounded(stats.min)],
          [t("Max", "最大值"), rounded(stats.max)],
          [t("Range", "极差"), rounded(stats.range)],
          [t("Sample SD", "样本标准差"), rounded(stats.sd)],
        ]
          .map((a) => a.join(" "))
          .join("    ·    ")
      : t(
          "No finite pairs. No statistics or curve can be drawn.",
          "没有有效数据对，无法计算统计量或绘制曲线。",
        ),
    options.quadratic && options.fit
      ? fit && "curvature" in fit && typeof fit.curvature === "number"
        ? t("Quadratic least squares", "最小二乘二次拟合") +
          " · y = ax² + bx + c · R² = " +
          rounded(fit.r2) +
          "\na = " +
          rounded(fit.curvature) +
          " (" +
          (y.unit || "1") +
          ")/(" +
          (x.unit || "1") +
          ")² · b = " +
          rounded(fit.slope) +
          " (" +
          (y.unit || "1") +
          ")/(" +
          (x.unit || "1") +
          ") · c = " +
          rounded(fit.intercept) +
          " " +
          y.unit
        : t(
            "Use three distinct, well-spaced X values or more.",
            "至少需要三个不同且充分分开的横坐标。",
          )
      : fit
        ? t("Least squares, dashed line", "最小二乘拟合，虚线") +
          "    y = " +
          rounded(fit.slope) +
          " x " +
          (fit.intercept < 0 ? "− " : "+ ") +
          rounded(Math.abs(fit.intercept)) +
          "    ·    R² = " +
          rounded(fit.r2) +
          "\n" +
          t("Slope", "斜率") +
          " " +
          rounded(fit.slope) +
          " (" +
          (y.unit || "1") +
          ")/(" +
          (x.unit || "1") +
          ")    ·    " +
          t("Intercept", "截距") +
          " " +
          rounded(fit.intercept) +
          " " +
          y.unit
        : options.fit
          ? t(
              "Fit unavailable. At least two distinct finite X values with finite Y values are required.",
              "无法拟合。至少需要两组横坐标不同且纵坐标有效的数据。",
            )
          : t("Fitting switched off in the graph.", "图表未开启拟合。"),
    manual && file.view?.group === "all"
      ? t(
          "Conditions are mixed. Check whether a common fit has physical meaning.",
          "当前包含多组条件，请检查统一拟合是否有物理意义。",
        )
      : "",
  ].filter(Boolean);
  const ending = [
    [t("Calculated analysis", "系统计算的分析结果"), facts.join("\n")],
    [
      t("Measurement and uncertainty", "测量与不确定度"),
      [
        measurementNote,
        u === undefined
          ? t(
              "No vertical standard uncertainty has been specified.",
              "未指定纵轴标准不确定度。",
            )
          : t(
              "Vertical bars represent one standard uncertainty on each Y reading, ±",
              "纵向误差棒表示各纵轴读数的一个标准不确定度，±",
            ) +
            raw(u) +
            " " +
            y.unit,
        t(
          "The sample SD describes spread across the selected values. It can include a changing signal. It is not a confidence interval. Rounding in the display does not set instrument accuracy.",
          "样本标准差描述所选读数的离散程度，可能包含信号变化。不能据此直接给出置信区间，也不能从显示位数推断仪器精度。",
        ),
        assessment ? "" : (worksheet?.error ?? lesson.error[lang]),
      ]
        .filter(Boolean)
        .join("\n"),
    ],
    [
      t("Student observations and conclusion", "学生观察与结论"),
      file.notes.trim()
        ? file.notes
        : t("No student conclusion entered.", "学生尚未填写结论。"),
    ],
    [
      t("Student evaluation", "学生评价与改进"),
      [assessment?.evaluation, fields.evaluation]
        .filter((v) => v?.trim())
        .join("\n") ||
        t("No student evaluation entered.", "学生尚未填写评价。"),
    ],
    [
      t("Model limits", "模型限制"),
      assessment ? "" : (worksheet?.limits ?? lesson.assumptions[lang]),
    ],
    [t("Reference", "参考资料"), lesson.reference],
  ];
  const title =
    worksheet?.title ??
    (activity ? activity.title + " · " : "") +
      entry.code +
      "   " +
      entry.name[lang];
  const stamp =
    "Physics Atlas   ·   " +
    t("Virtual lab · Simulated data", "虚拟实验 · 模拟数据");
  const metadata =
    t("Report generated", "报告生成时间") +
    "   " +
    date +
    "    ·    " +
    t("Model", "模型版本") +
    " " +
    project.version;
  const tableNote = t(
    "Each table follows the same row numbers. Values retain export precision. A dash denotes an unavailable value. Only finite pairs enter the graph and statistics.",
    "各表按相同行号对应。数值保留导出精度，破折号表示无有效值。图表和统计仅使用有效数据对。",
  );
  const columns = [x, y, ...metrics.filter((m) => m !== x && m !== y)].map(
    (m) => ({ key: m.key, label: label(m) }),
  );
  return {
    lang,
    stamp,
    title,
    metadata,
    selection,
    initial,
    ending,
    caption,
    xLabel: label(x),
    yLabel: label(y),
    pairs,
    points,
    fit,
    u,
    seriesCount: comparison?.labels.length ?? 0,
    scatter:
      options.scatter ||
      (!!comparison &&
        (!comparison.labels.length || points.length !== pairs.length)),
    columns,
    rows,
    tableNote,
    tableTitle: t("Raw simulated data", "原始模拟记录"),
  };
}
export type Report = ReturnType<typeof reportData>;

// A four-column band leaves enough space on portrait pages for 64-bit
// decimals. For long records use aligned lines per cell to bound DOM size.
export function* tables({ columns, rows }: Report) {
  const stride = rows.length * columns.length > 6000 ? 16 : 1;
  for (let col = 0; col < columns.length; col += 4) {
    const band = columns.slice(col, col + 4);
    const body: string[][] = [];
    for (let start = 0; start < rows.length; start += stride) {
      const group = rows.slice(start, start + stride);
      body.push([
        group.map((_, j) => start + j + 1).join("\n"),
        ...band.map((m) => group.map((row) => raw(row[m.key])).join("\n")),
      ]);
    }
    yield { head: ["#", ...band.map((m) => m.label)], body };
  }
}

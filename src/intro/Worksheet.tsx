import { Reports } from "../reports/Reports";
import type { Metric } from "../core/types";
import { start, record } from "../core/run";
import { tasks } from "../core/starter";
import { limits, predictions, question } from "./lesson";
import { type Session, parameters, rowFor } from "./session";
const metrics: Metric[] = [
  { key: "trial", label: ["Trial", "试次"], unit: "" },
  { key: "current", label: ["Lamp 2 current", "灯 2 电流"], unit: "A" },
  { key: "volts", label: ["Lamp 2 voltage", "灯 2 电压"], unit: "V" },
  { key: "power", label: ["Lamp 2 power", "灯 2 功率"], unit: "W" },
  { key: "first", label: ["Lamp 1 current", "灯 1 电流"], unit: "A" },
  { key: "supply", label: ["Supply current", "总电流"], unit: "A" },
  { key: "voltage", label: ["Supply", "电源电压"], unit: "V" },
  {
    key: "parallel",
    label: ["Parallel (1) / series (0)", "并联 (1) / 串联 (0)"],
    unit: "",
  },
  {
    key: "removed",
    label: ["Lamp 1 out (1) / in (0)", "灯 1 拔下 (1) / 接入 (0)"],
    unit: "",
  },
];
export function Worksheet({
  s,
  lang,
  edit,
}: {
  s: Session;
  lang: 0 | 1;
  edit: (fields: { method: string; evaluation: string }) => void;
}) {
  const t = (en: string, zh: string) => (lang ? zh : en);
  const rows = s.captures.map(rowFor);
  return (
    <Reports
      displayId="series"
      lang={lang}
      manual
      frozen={false}
      metrics={metrics}
      rows={rows}
      file={{
        version: 1,
        run: start("builder", parameters(s.board)),
        date: Date.now(),
        hz: 10,
        notes: s.explanation,
        marks: s.captures.map((b) => record(start("builder", parameters(b)))),
        report: { method: s.method, evaluation: s.evaluation },
      }}
      options={{ xKey: "trial", yKey: "current", scatter: true, fit: false }}
      objective={t(
        "How does unplugging lamp 1 affect lamp 2 in each circuit?",
        "拔下灯 1 对串联、并联电路中的灯 2 各有什么影响？",
      )}
      worksheet={{
        title:
          "B03 · " +
          tasks.series.title[lang] +
          t(" · First experiment", " · 第一次做实验"),
        prediction: question[lang] + " " + predictions[s.prediction!][lang],
        apparatus:
          s.board.voltage +
          t(
            " V supply, wires, two lamps, ammeter and voltmeter.",
            " V 电源、导线、两盏灯、电流表与电压表。",
          ),
        limits: limits[lang],
        error: t(
          "No simulated meter error. Small floating-point residuals under 10⁻⁹ are displayed as zero.",
          "未模拟仪表误差。小于 10⁻⁹ 的数值残差按零显示。",
        ),
        method: t(
          "Trials 1–2 in parallel, 3–4 in series. Measure lamp 2 before and after unplugging lamp 1 in each pair at fixed supply voltage.",
          "第 1、2 次为并联，第 3、4 次为串联。电源电压不变，每组分别在拔下灯 1 前后测量灯 2。",
        ),
      }}
      onEdit={edit}
    />
  );
}

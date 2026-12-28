import { catalog } from "../catalog";
import { advance, columns, record, start } from "../core/run";
import { lessons } from "../education";
import { models } from "../engine";
import { names } from "../modules/builder/network";
import { escape } from "../reports/model";
import { decodeSheet, label, type Sheet } from "./task";

type Lang = 0 | 1;

// Never serialize editor state. Revalidate the exact, answer-free student protocol.
export const studentTask = (s: Sheet) => decodeSheet(JSON.stringify(s));

const style = `
* {box-sizing:border-box}
body {margin:0 auto;padding:24px;max-width:900px;font:11pt/1.5 system-ui,sans-serif;color:#17253d;overflow-wrap:anywhere}
h1 {font-size:19pt;margin:4pt 0 7pt}
h2 {font-size:12pt;letter-spacing:.02em;color:#104d9d;margin:12pt 0 3pt}
h1,h2,p {white-space:pre-wrap}
small {font-size:10pt;color:#3c536d}
header {border-bottom:2px solid #2059c4;padding-bottom:8pt}
b {color:#17417d}
p {margin:3pt 0 5pt}
.line {border-bottom:1px solid #8c9eb5;height:18pt}
table {border-collapse:collapse;width:100%;table-layout:fixed;font-size:10pt}
th,td {border:1px solid #a4b3c7;text-align:center;padding:5pt 2pt}
td {height:21pt}
th {background:#edf3fb}
thead {display:table-header-group}
section,tr,h2,p {break-inside:avoid}
h2 {break-after:avoid}
footer {margin-top:15pt;border-top:1px solid #a4b3c7;padding-top:6pt}
@page {size:A4;margin:16mm}
@media print {body {padding:0}}
`;

// Use only public fields, no hidden elements, serialized props or executable content.
function worksheet(s: Sheet, lang: Lang, edition: string) {
  const t = (en: string, zh: string) => (lang ? zh : en);
  const { activity: a } = s;
  const metrics = columns(a.id);
  const x = label(
    metrics.find((m) => m.key === s.xKey)!,
    lang,
  );
  const y = metrics.find((m) => m.key === s.yKey)!;
  const settings = (locked: boolean) =>
    models[a.id].fields
      .filter((f) => !a.ranges[f.key] === locked)
      .map((f) => {
        const v = a.initial[f.key];
        const value =
          a.id === "builder" && /^e\d+$/.test(f.key)
            ? (v < 0 ? t("reversed ", "反向 ") : "") + names[Math.abs(v)][lang]
            : f.min === 0 && f.max === 1 && f.step === 1
              ? v
                ? t("Yes", "是")
                : t("No", "否")
              : v + " " + f.unit;
        return f.label[lang] + " = " + value;
      });
  const fixed = settings(true);
  const write = (name: string, prompt: string, n: number) =>
    "<section><h2>" +
    name +
    "</h2><p>" +
    escape(prompt) +
    "</p>" +
    '<div class="line"></div>'.repeat(n) +
    "</section>";
  const cells = (name: string) =>
    Array.from(
      { length: s.repeats },
      (_, i) =>
        "<" +
        name +
        ">" +
        (name === "th" ? "Y" + (i + 1) : "") +
        "</" +
        name +
        ">",
    ).join("");
  return `<!doctype html><html lang="${lang ? "zh-CN" : "en"}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none';style-src 'unsafe-inline'"><title>${edition} · ${escape(a.title)}</title><style>${style}</style></head><body>
 <header><small>Physics Atlas · ${catalog[a.id].code} · ${escape(catalog[a.id].name[lang])} · ${edition}</small><h1>${escape(a.title)}</h1>${t("Name ___________________   Date ____________", "姓名 ___________________   日期 ____________")}</header>
 ${write(t("1 · Prediction", "1 · 预测"), s.prediction, 2)}
 <h2>${t("2 · Variables", "2 · 变量控制")}</h2>
 <p><b>${t("Independent X", "自变量 X")}</b>　${escape(x)}　 <b>${t("Dependent Y", "因变量 Y")}</b>　${escape(label(y, lang))}</p>
 <p><b>${t("Adjustable · starting values", "可调量 · 初值")}</b>　${escape(settings(false).join(" · "))}</p>
 ${fixed.length ? "<p><b>" + t("Locked", "锁定") + "</b>　" + escape(fixed.join(" · ")) + "</p>" : ""}
 <p>${escape(s.controls)}</p><div class="line"></div><div class="line"></div>
 <h2>${t("3 · Measurement table", "3 · 数据表")}</h2>
 <p>${t("Resolution", "分辨率")} ${s.resolution} ${escape(y.unit)} · ${s.repeats} ${t("readings per setting", "次读数 / 组")} · ${s.figures} ${t("significant figures", "位有效数字")}</p>
 <p>${t("Circle any excluded value, keep it legible and explain the exclusion. Plot the means.", "圈出异常值，保留原始读数并注明排除依据。剔除标记值后计算均值并作图。")}</p>
 <table><thead><tr><th>X</th>${cells("th")}<th>${t("Mean Y", "均值 Y")}</th></tr></thead><tbody>${("<tr><td></td>" + cells("td") + "<td></td></tr>").repeat(a.minRecords)}</tbody></table>
 ${write(t("4 · Conclusion", "4 · 结论"), a.question, 4)}`;
}
const end = (lang: Lang) =>
  "<footer><small>Physics Atlas · " +
  (lang
    ? "虚拟实验 · 模拟数据请注明来源"
    : "Virtual laboratory · Label simulated readings") +
  "</small></footer></body></html>";
export function studentHtml(input: Sheet, lang: Lang) {
  const s = studentTask(input);
  return (
    worksheet(s, lang, lang ? "学生任务单" : "Student worksheet") + end(lang)
  );
}

// Comparisons are ideal model predictions, never imputed student values.
// Vary only a free X parameter on its grid; for time take two more samples.
export function references(s: Sheet) {
  const { id, initial, ranges } = s.activity;
  const current = start(id, initial);
  const rows = [record(current)];
  if (s.xKey === "t") {
    let run = current;
    for (let i = 0; i < 2 && !run.s.done; i++) {
      run = advance(run, 120, s.activity.hz);
      rows.push(record(run));
    }
  } else if (s.xKey.startsWith("p.")) {
    const key = s.xKey.slice(2);
    const f = models[id].fields.find((f) => f.key === key)!;
    const range = ranges[key];
    if (range && !f.hidden) {
      for (const sign of [-1, 1]) {
        const offset = Math.round((range.max - range.min) / (f.step * 8));
        const v = Math.min(
          range.max,
          Math.max(
            range.min,
            +(initial[key] + sign * Math.max(offset, 1) * f.step).toFixed(6),
          ),
        );
        if (v !== initial[key])
          rows.push(record(start(id, { ...initial, [key]: v })));
      }
    }
  }
  return rows.map((row) => [row.t, row[s.xKey], row[s.yKey]]);
}
export function teacherHtml(input: Sheet, answer: string, lang: Lang) {
  const s = studentTask(input);
  const t = (en: string, zh: string) => (lang ? zh : en);
  const model = lessons[s.activity.id];
  const metrics = columns(s.activity.id);
  const heading = (key: string) =>
    escape(
      label(
        metrics.find((m) => m.key === key)!,
        lang,
      ),
    );
  const rows = references(s)
    .map(
      (pair) =>
        "<tr>" +
        pair
          .map(
            (n) =>
              "<td>" +
              (Number.isFinite(n) ? n.toPrecision(s.figures) : "—") +
              "</td>",
          )
          .join("") +
        "</tr>",
    )
    .join("");
  return (
    worksheet(s, lang, t("Teacher copy", "教师答案版")) +
    `<section style="break-before:page"><h2>${t("Teacher notes", "教师参考结论")}</h2><p>${escape(answer)}</p>
 <h2>${t("Model checks for these settings", "按任务设置计算的模型核查值")}</h2>
 <p>${t("The first row uses initial settings. Other rows vary X only. These values have no added measurement noise. A dash marks an undefined result.", "首行取初值，其余行只改变 X。模型值未加测量噪声。无定义结果用横线表示。")}</p>
 <table><thead><tr><th>t (s)</th><th>X · ${heading(s.xKey)}</th><th>Y · ${heading(s.yKey)}</th></tr></thead><tbody>${rows}</tbody></table>
 <h2>${t("Model limits", "模型限制")}</h2><p>${escape(model.assumptions[lang])}</p></section>` +
    end(lang)
  );
}

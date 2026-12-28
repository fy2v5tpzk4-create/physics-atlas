import { useRef, useState, useEffect } from "react";
import {
  ArrowLeft,
  Download,
  Upload,
  Play,
  Plus,
  X,
  BookOpen,
  SlidersHorizontal,
  Eye,
} from "lucide-react";
import { catalog } from "../catalog";
import { models } from "../engine";
import { lessons } from "../education";
import { names, links } from "../modules/builder/network";
import { ids, type Field, type Id } from "../core/types";
import { rates } from "../core/constants";
import { template } from "./template";
import {
  type Activity,
  activityError,
  decodeActivity,
  fieldError,
  lengths,
  maxActivityBytes,
} from "./config";
import "./editor.css";

type Props = {
  lang: 0 | 1;
  initial?: Activity;
  dirty: boolean;
  onDirty: (value: boolean) => void;
  onStart: (a: Activity) => void;
  close: () => void;
};
const sorted = [...ids].sort((a, b) =>
  catalog[a].code.localeCompare(catalog[b].code),
);
function download(a: Activity) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(a, null, 2)], { type: "application/json" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "physics-atlas-" + a.id + "-activity.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
export function Editor({
  lang,
  initial,
  onStart,
  close,
  dirty,
  onDirty: mark,
}: Props) {
  const t = (en: string, zh: string) => (lang ? zh : en);
  const [a, edit] = useState<Activity>(
    () => initial ?? template("pendulum", lang),
  );
  useEffect(() => {
    if (!dirty) return;
    function guard(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener("beforeunload", guard);
    return () => window.removeEventListener("beforeunload", guard);
  }, [dirty]);
  const [notice, notify] = useState("");
  const [loading, load] = useState(false);
  const picker = useRef<HTMLInputElement>(null);
  const preview = useRef<HTMLElement>(null);
  const model = models[a.id];
  const lesson = lessons[a.id];
  const problem = activityError(a, lang);
  const change = (patch: Partial<Activity>) => {
    mark(true);
    notify("");
    edit({ ...a, ...patch });
  };
  const replace = (newActivity: Activity) => {
    if (
      dirty &&
      !confirm(t("Replace your unsaved edits?", "替换尚未导出的修改？"))
    )
      return;
    edit(newActivity);
    mark(false);
    notify("");
  };
  async function read(source: File) {
    if (source.size === 0 || source.size > maxActivityBytes) {
      notify(
        t(
          "Choose a nonempty activity JSON up to 64 KiB.",
          "请选择不超过 64 KiB 的非空实验配置 JSON。",
        ),
      );
      return;
    }
    load(true);
    try {
      const draft = decodeActivity(await source.text());
      if (picker.current) replace(draft);
    } catch {
      notify(
        t(
          "Could not open this file. Check the activity format (version 1), template and parameter ranges. Notebook files belong in Lab notebook.",
          "无法打开。请检查实验配置版本（1）、模板与参数范围。存档请从实验记录页导入。",
        ),
      );
    } finally {
      load(false);
    }
  }
  function parameter(f: Field) {
    const { key, min, max, step, unit } = f;
    const range = a.ranges[key];
    const toggle = min === 0 && max === 1 && step === 1;
    const slot = a.id === "builder" && !!f.hidden && f.key !== "probe";
    const label = f.label[lang];
    const initial = a.initial[key];
    const issue = fieldError(f, initial, range ?? { min, max }, lang);
    const initialLabel = t("Start", "初值");
    function set(value: number, attr?: "min" | "max") {
      if (attr)
        change({ ranges: { ...a.ranges, [key]: { ...range, [attr]: value } } });
      else change({ initial: { ...a.initial, [key]: value } });
    }
    function number(name: string, value: number, attr?: "min" | "max") {
      const aria = label + " · " + name;
      return (
        <label>
          {name}
          {toggle ? (
            <select
              value={value}
              aria-label={aria}
              onChange={(e) => set(+e.target.value)}
            >
              <option value={1}>{t("Yes", "是")}</option>
              <option value={0}>{t("No", "否")}</option>
            </select>
          ) : slot && !attr ? (
            <select
              value={value}
              aria-label={aria}
              onChange={(e) => set(+e.target.value)}
            >
              {Array.from({ length: 2 * max + 1 }, (_, i) => i - max).map(
                (n) => (
                  <option value={n} key={n}>
                    {n} · {names[Math.abs(n)][lang]}{" "}
                    {n < 0 ? "←" : n > 0 ? "→" : ""}
                  </option>
                ),
              )}
            </select>
          ) : (
            <input
              type="number"
              value={Number.isFinite(value) ? value : ""}
              min={min}
              max={max}
              step={step}
              inputMode={min < 0 ? undefined : "decimal"}
              aria-label={aria}
              onChange={(e) => set(e.target.valueAsNumber, attr)}
            />
          )}
        </label>
      );
    }
    return (
      <div className="ed-field" key={key} data-editor-field={key}>
        <div className="ed-top">
          <strong>
            {label}
            {unit && " (" + unit + ")"}
          </strong>
          <label>
            <input
              type="checkbox"
              checked={!!range}
              aria-label={t("Allow changes", "允许调节") + " · " + label}
              onChange={(e) => {
                const ranges = { ...a.ranges };
                if (e.target.checked) ranges[key] = { min, max };
                else delete ranges[key];
                change({ ranges });
              }}
            />
            {t("Adjustable", "可调")}
          </label>
        </div>
        {!toggle && (
          <small>
            {min} – {max} {unit} · {t("Step", "步长")} {step}
          </small>
        )}
        <div className={"ed-line" + (slot ? " slot" : "")}>
          {number(initialLabel, initial)}
          {range && !toggle && (
            <>
              {number(t("Minimum", "下限"), range.min, "min")}
              {number(t("Maximum", "上限"), range.max, "max")}
            </>
          )}
        </div>
        {issue && <div className="ed-warning">{issue}</div>}
      </div>
    );
  }
  return (
    <main className="editor wrap">
      <div className="ed-toolbar">
        <button
          className="plain"
          aria-label={t("Back", "返回")}
          onClick={close}
        >
          <ArrowLeft />
        </button>
        <h1>{t("Experiment builder", "实验编辑器")}</h1>
        <button onClick={() => picker.current?.click()} disabled={loading}>
          <Upload />
          {t("Import JSON", "导入 JSON")}
        </button>
        <input
          hidden
          ref={picker}
          type="file"
          accept=".json,application/json"
          onChange={(e) => {
            const source = e.target.files?.[0];
            e.target.value = "";
            if (source) void read(source);
          }}
        />
        <button
          className="ed-jump"
          onClick={() => preview.current?.scrollIntoView()}
        >
          <Eye />
          {t("Preview", "预览")}
        </button>
      </div>
      {notice && (
        <p className="ed-warning" role="alert">
          {notice}
        </p>
      )}
      <div className="ed-layout">
        <div className="ed-stack">
          <section className="panel">
            <h2>
              <SlidersHorizontal />
              {t("Model & controls", "模型与参数")}
            </h2>
            <label>
              {t("Template", "实验模板")}
              <select
                value={a.id}
                data-template=""
                onChange={(e) => replace(template(e.target.value as Id, lang))}
              >
                {sorted.map((id) => (
                  <option key={id} value={id}>
                    {catalog[id].code} · {catalog[id].name[lang]}
                  </option>
                ))}
              </select>
            </label>
            <p>{lesson.assumptions[lang]}</p>
            <div className="ed-top">
              <small>
                {t(
                  "Uncheck a parameter to lock its initial value.",
                  "取消勾选即可将参数锁定在初值。",
                )}
              </small>
              <button
                className="plain"
                onClick={() => replace(template(a.id, lang))}
              >
                {t("Reload template", "重新载入模板")}
              </button>
            </div>
            {model.fields.filter((f) => !f.hidden).map(parameter)}
            {a.id === "builder" && (
              <details className="ed-circuit">
                <summary>
                  {t("Circuit layout & probe", "电路初始接线与探针")}
                </summary>
                <p>
                  {t(
                    "A negative slot code reverses the terminals. Zero means empty. Moving parts also moves the probe. Keep the probe adjustable to allow rewiring.",
                    "负编号表示反接，0 表示空插槽。移动元件会联动探针，如需重新接线请允许调节探针。",
                  )}
                </p>
                <small>
                  {t("Probe indices", "探针编号")} ·{" "}
                  {links
                    .map(({ i, a, b }) => i + " (" + a + "–" + b + ")")
                    .join(" · ")}
                </small>
                {model.fields.filter((f) => f.hidden).map(parameter)}
              </details>
            )}
            <div className="ed-line rules">
              <label>
                {t("Sample rate (Hz)", "采样频率 (Hz)")}
                <select
                  value={a.hz}
                  onChange={(e) => change({ hz: +e.target.value })}
                >
                  {rates.map((r) => (
                    <option value={r} key={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {t("Minimum records", "最低记录数")}
                <input
                  type="number"
                  min={1}
                  max={lengths.records}
                  step={1}
                  value={Number.isFinite(a.minRecords) ? a.minRecords : ""}
                  onChange={(e) =>
                    change({ minRecords: e.target.valueAsNumber })
                  }
                />
              </label>
            </div>
          </section>
          <section className="panel">
            <h2>
              <BookOpen />
              {t("Student instructions", "学生任务")}
            </h2>
            <label>
              {t("Activity title", "任务标题")}
              <input
                data-title=""
                maxLength={lengths.title}
                value={a.title}
                onChange={(e) => change({ title: e.target.value })}
              />
            </label>
            <label>
              {t("Theory", "实验原理")}
              <textarea
                rows={4}
                maxLength={lengths.theory}
                value={a.theory}
                onChange={(e) => change({ theory: e.target.value })}
              />
            </label>
            {a.steps.map((s, i) => (
              <div className="ed-step" key={i}>
                <label>
                  {t("Step ", "步骤 ")}
                  {i + 1}
                  <textarea
                    rows={2}
                    maxLength={lengths.step}
                    value={s}
                    onChange={(e) =>
                      change({
                        steps: a.steps.map((entry, j) =>
                          i === j ? e.target.value : entry,
                        ),
                      })
                    }
                  />
                </label>
                <button
                  aria-label={t("Delete step ", "删除步骤 ") + (i + 1)}
                  disabled={a.steps.length === 1}
                  onClick={() =>
                    change({ steps: a.steps.filter((_, j) => i !== j) })
                  }
                >
                  <X />
                </button>
              </div>
            ))}
            <button
              disabled={a.steps.length >= lengths.steps}
              onClick={() => change({ steps: [...a.steps, ""] })}
            >
              <Plus />
              {t("Add step", "添加步骤")}
            </button>
            <label>
              {t("Question", "问题")}
              <textarea
                rows={3}
                maxLength={lengths.question}
                value={a.question}
                onChange={(e) => change({ question: e.target.value })}
              />
            </label>
          </section>
        </div>
        <aside ref={preview} className="panel ed-preview">
          <div className="ed-top">
            <h2>
              <Eye />
              {t("Student preview", "学生预览")}
            </h2>
            <span>{catalog[a.id].code}</span>
          </div>
          <h3>{a.title}</h3>
          <p>{a.theory}</p>
          <div className="ed-range">
            <strong>{t("Apparatus", "器材")}</strong> · {lesson.apparatus[lang]}
            <p>
              {t("Adjustable", "可调")} ·{" "}
              {model.fields
                .filter((f) => a.ranges[f.key])
                .map(
                  (f) =>
                    f.label[lang] +
                    " (" +
                    a.ranges[f.key].min +
                    "–" +
                    a.ranges[f.key].max +
                    " " +
                    f.unit +
                    ")",
                )
                .join(" · ") || "—"}
            </p>
            <p>
              {a.hz} Hz · {t("Minimum records", "最低记录数")}{" "}
              {Number.isFinite(a.minRecords) ? a.minRecords : "—"}
            </p>
          </div>
          <ol>
            {a.steps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
          <strong>{t("Question", "问题")}</strong>
          <p>{a.question}</p>
          {problem && (
            <p className="ed-warning" role="alert">
              {problem}
            </p>
          )}
          <div className="ed-toolbar">
            <button
              className="primary"
              data-trial=""
              disabled={!!problem || loading}
              onClick={() => onStart(a)}
            >
              <Play />
              {t("Try activity", "试做")}
            </button>
            <button
              data-export-activity=""
              disabled={!!problem || loading}
              onClick={() => {
                download(a);
                mark(false);
              }}
            >
              <Download />
              {t("Export JSON", "导出 JSON")}
            </button>
          </div>
          <small>
            {t(
              "Activity file v1 · 64 KiB max. Export before leaving. Text stays in the language you wrote it in. Reload the template to start in another language.",
              "实验配置 v1 · 上限 64 KiB。离开前请导出。编辑内容保留原文，切换语言后重新载入模板可更换默认文本。",
            )}
          </small>
        </aside>
      </div>
    </main>
  );
}

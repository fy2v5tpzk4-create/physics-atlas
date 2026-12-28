import { useLocalDraft } from "../core/localDraft";
import { useRef, useState } from "react";
import {
  BookOpen,
  ChevronRight,
  Download,
  Eye,
  EyeOff,
  LockKeyhole,
  Printer,
  RotateCcw,
  X,
} from "lucide-react";
import { columns } from "../core/run";
import type { Id } from "../core/types";
import { models } from "../engine";
import { lengths } from "../editor/config";
import { names } from "../modules/builder/network";
import {
  label,
  maxPrompt,
  resolutionFor,
  sheet,
  sheetError,
  decodeSheet,
  type Sheet,
} from "./task";
import { references, studentHtml, studentTask, teacherHtml } from "./printTask";
import "./teacher.css";

type Props = { id: Id; lang: 0 | 1; onAssign: (sheet: Sheet) => void };
type Draft = { publicSheet: Sheet; answer: string };

function initialDraft(id: Id, lang: 0 | 1): Draft {
  // This distribution contains no teacher answer key. Keep notes local.
  return { publicSheet: sheet(id, lang), answer: "" };
}

function load(read: () => string | null, id: Id, lang: 0 | 1) {
  try {
    const raw = read();
    if (!raw) return { draft: initialDraft(id, lang), error: false };
    if (raw.length > 80000) throw Error();
    const { publicSheet, answer } = JSON.parse(raw);
    const s = decodeSheet(JSON.stringify(publicSheet));
    if (
      s.activity.id !== id ||
      typeof answer !== "string" ||
      answer.length > 4000
    )
      throw Error();
    return {
      draft: { publicSheet: s, answer: answer as string },
      error: false,
    };
  } catch {
    return { draft: initialDraft(id, lang), error: true };
  }
}

export default function Teacher(props: Props) {
  return <TaskEditor key={props.id + "-" + props.lang} {...props} />;
}
function TaskEditor({ id, lang, onAssign }: Props) {
  const key = "atlas.classroom.teacher.v1." + lang + "." + id;
  const local = useLocalDraft(key, lang);
  const [
    {
      draft: { publicSheet: s, answer },
      error,
    },
    update,
  ] = useState(() => load(local.read, id, lang));
  const [visible, reveal] = useState(false);
  const [notice, notify] = useState("");
  const [preview, setPreview] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const a = s.activity;
  const t = (en: string, zh: string) => (lang ? zh : en);
  const invalid = sheetError(s, lang);
  const metrics = columns(id);
  const y = metrics.find((m) => m.key === s.yKey)!;
  function save(draft: Draft) {
    notify("");
    if (sheetError(draft.publicSheet, lang)) return update({ draft, error });
    try {
      local.save(draft);
      update({ draft, error: false });
    } catch {
      update({ draft, error: true });
    }
  }
  const patch = (changes: Partial<Sheet>) =>
    save({ publicSheet: { ...s, ...changes }, answer });
  const edit = (changes: Partial<Sheet["activity"]>) =>
    patch({ activity: { ...a, ...changes } });
  function reset() {
    if (
      !confirm(
        t(
          "Replace this teacher draft with the original template?",
          "将这份教师草稿恢复为初始模板？",
        ),
      )
    )
      return;
    reveal(false);
    save(initialDraft(id, lang));
  }
  function output(edition: "student" | "teacher" | "json", print = false) {
    try {
      const json = edition === "json";
      const text = json
        ? JSON.stringify(studentTask(s), null, 2)
        : edition === "student"
          ? studentHtml(s, lang)
          : teacherHtml(s, answer, lang);
      if (print) {
        setReady(false);
        setPreview(text);
        dialog.current?.showModal();
        return;
      }
      const link = document.createElement("a");
      const url = URL.createObjectURL(
        new Blob([text], {
          type: (json ? "application/json" : "text/html") + ";charset=utf-8",
        }),
      );
      link.download =
        "Physics-Atlas-" + id + "-" + edition + (json ? ".json" : ".html");
      link.href = url;
      document.body.append(link);
      try {
        link.click();
      } finally {
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 30000);
      }
    } catch {
      notify(
        t(
          "Export failed. Check the task settings.",
          "导出失败，请检查任务设置。",
        ),
      );
    }
  }
  function quantity(axis: "x" | "y") {
    const current = axis === "x" ? s.xKey : s.yKey;
    return (
      <label>
        {axis === "x"
          ? t("Independent X", "自变量 X")
          : t("Dependent Y", "因变量 Y")}
        <select
          {...(axis === "x"
            ? { "data-teacher-x": "" }
            : { "data-teacher-y": "" })}
          value={current}
          onChange={(e) => {
            const k = e.target.value;
            const xKey = axis === "x" ? k : s.xKey === k ? s.yKey : s.xKey;
            const yKey = axis === "y" ? k : s.yKey === k ? s.xKey : s.yKey;
            patch({
              xKey,
              yKey,
              resolution:
                yKey === s.yKey ? s.resolution : resolutionFor(id, yKey),
            });
          }}
        >
          {metrics.map((m) => (
            <option key={m.key} value={m.key}>
              {label(m, lang)}
            </option>
          ))}
        </select>
      </label>
    );
  }
  const number = (value: number) => (Number.isFinite(value) ? value : "");
  const locked = models[id].fields.length - Object.keys(a.ranges).length;
  return (
    <div className="ct-teacher">
      <div className="ct-header">
        <div>
          <h2>{t("Worksheet editor", "任务单编辑")}</h2>
          <small>
            {local.notice ? (
              <span role="alert">{local.notice}</span>
            ) : error ? (
              t(
                "Local draft unavailable. Export before leaving.",
                "无法存取本地草稿，请在离开前导出。",
              )
            ) : invalid ? (
              t("Draft paused until corrected", "修正后继续保存草稿")
            ) : (
              t(
                "Local draft per experiment and language",
                "本机草稿按实验和语言分别保存",
              )
            )}
          </small>
        </div>
        <button onClick={reset}>
          <RotateCcw />
          {t("Reset", "恢复模板")}
        </button>
      </div>
      <div className="ct-layout">
        <section>
          <h3>{t("Student prompts", "学生任务")}</h3>
          <label>
            {t("Title", "任务标题")}
            <input
              data-teacher-title
              value={a.title}
              maxLength={lengths.title}
              onChange={(e) => edit({ title: e.target.value })}
            />
          </label>
          <label>
            {t("Prediction", "预测题")}
            <textarea
              data-teacher-prediction
              rows={2}
              maxLength={maxPrompt}
              value={s.prediction}
              onChange={(e) => patch({ prediction: e.target.value })}
            />
          </label>
          <label>
            {t("Control variables", "变量控制题")}
            <textarea
              data-teacher-controls
              rows={2}
              maxLength={maxPrompt}
              value={s.controls}
              onChange={(e) => patch({ controls: e.target.value })}
            />
          </label>
          <label>
            {t("Conclusion", "结论题")}
            <textarea
              data-teacher-question
              rows={3}
              maxLength={lengths.question}
              value={a.question}
              onChange={(e) => edit({ question: e.target.value })}
            />
          </label>
        </section>
        <section>
          <h3>{t("Measurement table", "实验记录表")}</h3>
          <div className="ct-pair">
            {quantity("x")}
            {quantity("y")}
          </div>
          <div className="ct-pair">
            <label>
              {t("Minimum rows", "最少组数")}
              <input
                data-teacher-rows
                type="number"
                inputMode="numeric"
                min={1}
                max={lengths.records}
                step={1}
                value={number(a.minRecords)}
                onChange={(e) => edit({ minRecords: e.target.valueAsNumber })}
              />
            </label>
            <label>
              {t("Readings per row", "每组读数")}
              <input
                data-teacher-repeats
                type="number"
                inputMode="numeric"
                min={1}
                max={8}
                step={1}
                value={number(s.repeats)}
                onChange={(e) => patch({ repeats: e.target.valueAsNumber })}
              />
            </label>
            <label>
              {t("Y resolution", "Y 分辨率")} {y.unit}
              <input
                data-teacher-resolution
                type="number"
                inputMode="decimal"
                min={1e-9}
                max={1e6}
                step="any"
                value={number(s.resolution)}
                onChange={(e) => patch({ resolution: e.target.valueAsNumber })}
              />
            </label>
            <label>
              {t("Significant figures", "有效数字")}
              <input
                data-teacher-figures
                type="number"
                inputMode="numeric"
                min={2}
                max={8}
                step={1}
                value={number(s.figures)}
                onChange={(e) => patch({ figures: e.target.valueAsNumber })}
              />
            </label>
          </div>
          <div className="ct-lock-head">
            <h3>
              <LockKeyhole />
              {t("Starting values & locks", "初值与锁定")}
            </h3>
            <small>
              {locked} / {models[id].fields.length}
            </small>
          </div>
          <small>
            {t(
              "Locked settings stay fixed in the assigned lab. Leave at least one usable control.",
              "锁定的量在学生任务实验台上不可调。至少保留一个可用的控件。",
            )}
          </small>
          {s.xKey.startsWith("p.") && !a.ranges[s.xKey.slice(2)] && (
            <div role="alert">
              {t(
                "X is locked. Unlock it or select a different X for a graph with multiple settings.",
                "X 已锁定。如要比较不同 X，请解除锁定或更换自变量。",
              )}
            </div>
          )}
          {id === "builder" && (
            <small>
              {t(
                "Negative slot numbers reverse component orientation.",
                "插槽选项中的负值表示元件反向安装。",
              )}
            </small>
          )}
          <div className="ct-settings">
            {models[id].fields.map((f) => {
              const k = f.key;
              const yesNo = f.min === 0 && f.max === 1 && f.step === 1;
              const part = id === "builder" && !!f.hidden && k !== "probe";
              const set = (v: number) =>
                edit({ initial: { ...a.initial, [k]: v } });
              const opts = {
                "aria-label": t("Start", "初值") + " · " + f.label[lang],
                "data-teacher-initial": k,
                value: number(a.initial[k]),
              };
              return (
                <div key={k} className="ct-param">
                  <div>
                    {f.label[lang]} {f.unit}
                    <small>
                      {f.min} – {f.max} · {t("step", "步长")} {f.step}
                    </small>
                  </div>
                  {part || yesNo ? (
                    <select {...opts} onChange={(e) => set(+e.target.value)}>
                      {Array.from(
                        { length: f.max - f.min + 1 },
                        (_, i) => i + f.min,
                      ).map((v) => (
                        <option key={v} value={v}>
                          {part
                            ? v + " · " + names[Math.abs(v)][lang]
                            : v
                              ? t("Yes", "是")
                              : t("No", "否")}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      {...opts}
                      type="number"
                      inputMode={f.min >= 0 ? "decimal" : undefined}
                      min={f.min}
                      max={f.max}
                      step={f.step}
                      onChange={(e) => set(e.target.valueAsNumber)}
                    />
                  )}
                  <label className="ct-lock">
                    <input
                      aria-label={t("Lock", "锁定") + " · " + f.label[lang]}
                      data-teacher-lock={k}
                      type="checkbox"
                      checked={!a.ranges[k]}
                      onChange={(e) => {
                        const ranges = { ...a.ranges };
                        if (e.target.checked) delete ranges[k];
                        else ranges[k] = { min: f.min, max: f.max };
                        edit({ ranges });
                      }}
                    />
                    {t("Lock", "锁定")}
                  </label>
                </div>
              );
            })}
          </div>
        </section>
      </div>
      <section>
        <div className="ct-header">
          <h3>
            <BookOpen />
            {t("Teacher reference", "教师参考结论")}
          </h3>
          <button
            data-teacher-reveal
            aria-expanded={visible}
            onClick={() => reveal(!visible)}
          >
            {visible ? <EyeOff /> : <Eye />}
            {visible ? t("Hide", "隐藏") : t("Review & edit", "查看并编辑")}
          </button>
        </div>
        <small>
          {t(
            "Teacher notes stay in this browser and the teacher copy. Share the student files only. Review the notes after changing the task.",
            "参考结论仅保留在本机教师草稿和教师版中。请只分享学生文件。更改任务后，请复核参考结论。",
          )}
        </small>
        {visible && (
          <>
            <label>
              {t("Teacher notes", "答案讲评")}
              <textarea
                data-teacher-answer
                value={answer}
                maxLength={4000}
                rows={5}
                onChange={(e) =>
                  save({ publicSheet: s, answer: e.target.value })
                }
              />
            </label>
            {!invalid && (
              <div className="ct-checks">
                <strong>
                  {t("Model readings · t / X / Y", "模型参考读数 · t / X / Y")}
                </strong>
                {references(s).map((row, i) => (
                  <span key={i}>
                    {row
                      .map(
                        (v, j) =>
                          (Number.isFinite(v)
                            ? v.toPrecision(s.figures)
                            : "—") +
                          " " +
                          (j === 0
                            ? "s"
                            : j === 1
                              ? metrics.find((m) => m.key === s.xKey)!.unit
                              : y.unit),
                      )
                      .join(" / ")}
                  </span>
                ))}
              </div>
            )}
          </>
        )}
      </section>
      {invalid && <div role="alert">{invalid}</div>}
      {notice && <div role="alert">{notice}</div>}
      <section>
        <h3>{t("Share or print", "分发与打印")}</h3>
        <div className="ct-actions">
          <button
            disabled={!!invalid}
            className="primary"
            data-teacher-assign
            onClick={() => onAssign(studentTask(s))}
          >
            {t("Open as student", "打开学生任务")}
            <ChevronRight />
          </button>
          <button
            disabled={!!invalid}
            data-teacher-export="json"
            onClick={() => output("json")}
          >
            <Download />
            {t("Student JSON", "学生任务 JSON")}
          </button>
          {(["student", "teacher"] as const).map((k) => (
            <div className="ct-export" key={k}>
              <button
                disabled={!!invalid}
                data-teacher-export={k}
                onClick={() => output(k)}
              >
                <Download />
                {k === "student"
                  ? t("Student HTML", "学生打印版 HTML")
                  : t("Teacher HTML", "教师答案版 HTML")}
              </button>
              <button
                disabled={!!invalid}
                aria-label={
                  k === "student"
                    ? t("Print student copy", "打印学生版")
                    : t("Print teacher copy", "打印教师版")
                }
                data-teacher-print={k}
                onClick={() => output(k, true)}
              >
                <Printer />
              </button>
            </div>
          ))}
        </div>
        <small>
          {t(
            "Open the JSON in Classroom tools. HTML opens offline and can be printed or saved as PDF through your browser.",
            "学生任务 JSON 在课堂工具中导入。HTML 可离线打开，也可通过浏览器打印或另存为 PDF。",
          )}
        </small>
      </section>
      <dialog
        ref={dialog}
        aria-label={t("Print preview", "打印预览")}
        onClose={() => setPreview("")}
      >
        <div className="ct-header">
          <button
            disabled={!ready}
            className="primary"
            onClick={() => {
              try {
                frame.current?.contentWindow?.focus();
                frame.current?.contentWindow?.print();
              } catch {
                dialog.current?.close();
                notify(
                  t(
                    "Download the HTML and print it in your browser.",
                    "请下载 HTML 文件后用浏览器打印。",
                  ),
                );
              }
            }}
          >
            <Printer />
            {t("Print / PDF", "打印 / PDF")}
          </button>
          <button onClick={() => dialog.current?.close()}>
            <X />
            {t("Close", "关闭")}
          </button>
        </div>
        {preview && (
          <iframe
            title={t("Print preview", "打印预览")}
            srcDoc={preview}
            onLoad={() => setReady(true)}
            ref={frame}
          />
        )}
      </dialog>
    </div>
  );
}

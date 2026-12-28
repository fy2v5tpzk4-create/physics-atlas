import {
  ArrowRight,
  ArrowLeft,
  Check,
  ChartScatter,
  GraduationCap,
  Save,
} from "lucide-react";
import { Art } from "../Art";
import type { Values } from "../core/types";
import {
  tasks,
  lessonReady,
  type LessonState,
  type StarterId,
} from "../core/starter";
import "./lesson.css";

export function Lesson({
  id,
  state,
  lang,
  marks,
  notes,
  note,
  change,
  submit,
  free,
  hint,
  showPlot,
}: {
  id: StarterId;
  state: LessonState;
  lang: 0 | 1;
  marks: Values[];
  notes: string;
  note: (v: string) => void;
  change: (state: LessonState) => void;
  submit: () => void;
  free: () => void;
  hint: string;
  showPlot: () => void;
}) {
  const t = (en: string, zh: string) => (lang ? zh : en);
  const { step, prediction } = state,
    task = tasks[id];
  const steps = lang
    ? ["先预测", "改一个变量", "测量并画图", "解释结果"]
    : ["Predict", "Change one variable", "Measure & plot", "Explain"];
  const count = new Set(marks.map((r) => r["p." + task.key])).size;
  return (
    <section className="panel lesson" data-step={step}>
      <div className="trail">
        <span>
          <GraduationCap />
          {t("Starter · 10 min", "入门课 · 约 10 分钟")}
        </span>
        <ol>
          {steps.map((label, i) => (
            <li
              key={label}
              aria-current={step === i ? "step" : undefined}
              className={step > i ? "past" : ""}
            >
              <b>{step > i ? <Check /> : i + 1}</b>
              {label}
            </li>
          ))}
        </ol>
        <button className="plain" onClick={free}>
          {t("Free experiment", "转到自由实验")}
          <ArrowRight />
        </button>
      </div>
      {step === 4 ? (
        <div className="recap">
          <h3>
            <Check />
            {t("Lesson complete", "课程已完成")}
          </h3>
          <strong>{steps[0]}</strong>
          <p>{prediction}</p>
          <strong>{steps[3]}</strong>
          <p>{notes}</p>
          <button onClick={() => change({ ...state, step: 3 })}>
            {t("Revise explanation", "修改解释")}
          </button>
          <button onClick={showPlot}>
            <ChartScatter />
            {t("Review graph", "回看图表")}
          </button>
        </div>
      ) : (
        <div className={step === 0 ? "prompt predict" : "prompt"}>
          <div>
            <p>
              {
                [task.question, task.change, task.measure, task.explain][step][
                  lang
                ]
              }
            </p>
            {step === 0 && (
              <label>
                {t("Your prediction and reasoning", "你的预测和理由")}
                <textarea
                  maxLength={1200}
                  value={prediction}
                  placeholder={t("I expect … because …", "我认为……，因为……")}
                  onChange={(e) =>
                    change({ ...state, prediction: e.target.value })
                  }
                />
              </label>
            )}
            {step === 3 && (
              <>
                <blockquote>
                  {t("My prediction", "我的预测")} · {prediction}
                </blockquote>
                <label>
                  {t("Your explanation", "你的解释")}
                  <textarea
                    value={notes}
                    maxLength={5000}
                    placeholder={t(
                      "Use at least two measurements to support your explanation.",
                      "引用至少两组读数来支持你的解释。",
                    )}
                    onChange={(e) => note(e.target.value)}
                  />
                </label>
              </>
            )}
            <div className="lesson-actions">
              {step > 0 && (
                <button onClick={() => change({ ...state, step: step - 1 })}>
                  <ArrowLeft />
                  {t("Back one step", "上一步")}
                </button>
              )}
              {step >= 2 && (
                <button onClick={showPlot}>
                  <ChartScatter />
                  {t("View graph", "查看图表")} · {count}
                  {!lessonReady(id, marks) ? " / 3" : ""}
                </button>
              )}
              <button className="primary continue" onClick={submit}>
                {step === 3 ? (
                  <>
                    <Save />
                    {t("Finish & save", "完成并保存")}
                  </>
                ) : (
                  <>
                    {steps[step + 1]}
                    <ArrowRight />
                  </>
                )}
              </button>
            </div>
            {hint && (
              <div className="lessonHint" role="alert">
                {hint}
              </div>
            )}
          </div>
          {step === 0 && (
            <div className={"picture " + id}>
              <Art id={id} />
            </div>
          )}
        </div>
      )}
    </section>
  );
}

import { useState } from "react";
import type { Id, Metric } from "../core/types";
import { lessons } from "../education";
import { controls, variables } from "./state";
import { tasks } from "./tasks";
import "./assessment.css";

export const withUnit = (a: Metric, lang: 0 | 1) =>
  a.label[lang] + (a.unit ? " (" + a.unit + ")" : "");

export function Card({ id, lang }: { id: Id; lang: 0 | 1 }) {
  const t = (en: string, zh: string) => (lang ? zh : en);
  const task = tasks[id];
  const [level, setLevel] = useState(0);
  const lesson = lessons[id];
  const axes = variables(id);
  const name = (key: string) =>
    withUnit(
      axes.find((f) => f.key === key)!,
      lang,
    );
  const fixed = controls(id)
    .filter((f) => !f.hidden)
    .map((f) => withUnit(f, lang));
  if (id === "builder")
    fixed.push(t("circuit layout and parts", "电路连接和元件种类"));
  if (id === "reflection")
    fixed.push(t("mirror and surface normal", "镜面与法线方向"));
  return (
    <section className="investigation">
      <h3>{t("Investigation card", "探究实验卡")}</h3>
      <strong>{task.question[lang]}</strong>
      <dl>
        <dt>{t("Independent · X", "自变量 · X")}</dt>
        <dd>{name(task.x)}</dd>
        <dt>{t("Dependent · Y", "因变量 · Y")}</dt>
        <dd>{name(task.y)}</dd>
        <dt>{t("Hold fixed", "控制变量")}</dt>
        <dd>{fixed.join(lang ? "、" : ", ")}</dd>
        <dt>{t("Measurement", "测量方法")}</dt>
        <dd>{task.method[lang]}</dd>
        <dt>{t("Model limits", "模型限制")}</dt>
        <dd>{lesson.assumptions[lang]}</dd>
      </dl>
      <label>
        {t("Depth", "学习深度")}{" "}
        <select
          value={level}
          onChange={(e) => setLevel(Number(e.target.value))}
        >
          <option value={0}>{t("Foundation", "基础")}</option>
          <option value={1}>IGCSE</option>
          <option value={2}>A Level</option>
        </select>
      </label>
      <p>{lesson.formula}</p>
      {level > 0 && (
        <strong>
          {t(
            "Extension · Keep a separate data set if the question or axes change.",
            "拓展探究 · 若问题或坐标轴变化，请另存一组数据。",
          )}
        </strong>
      )}
      <p>{[lesson.theory, lesson.analysis, lesson.advanced][level][lang]}</p>
      <p>
        {t(
          "Explain your answer using two simulated readings, their units and one model limitation. Label theoretical predictions separately.",
          "用两次模拟读数、对应单位和一项模型限制解释你的判断。请单列理论预测值。",
        )}
      </p>
      {level > 0 && (
        <small>
          {t(
            "Study depth only. Exam-year alignment is unverified.",
            "以上为学习深度，尚未核实具体考试年份的大纲对应关系。",
          )}
        </small>
      )}
    </section>
  );
}

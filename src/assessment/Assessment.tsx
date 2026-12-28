import { useMemo } from "react";
import type { Id, Pair, Values } from "../core/types";
import type { ChartOptions } from "../core/run";
import { lessons } from "../education";
import { tasks } from "./tasks";
import { withUnit } from "./Card";
import { evidence, kits, variables, type AssessmentState } from "./state";
import "./assessment.css";

interface Props {
  id: Id;
  lang: 0 | 1;
  marks: Values[];
  options: ChartOptions;
  manual: boolean;
  notes: string;
  state: AssessmentState;
  change: (state: AssessmentState) => void;
  exit: () => void;
}

export function Assessment({
  id,
  lang,
  marks,
  options,
  manual,
  notes,
  state,
  change,
  exit,
}: Props) {
  const t = (en: string, zh: string) => (lang ? zh : en);
  const task = tasks[id];
  const update = (patch: Partial<AssessmentState>) =>
    change({ ...state, ...patch });
  const { rubric, distinct, errors, changed, coverage } = useMemo(
    () => evidence(state, marks, options, manual),
    [state, marks, options, manual],
  );
  const score = Object.values(rubric).filter(Boolean).length;
  const labels: Record<keyof typeof rubric, Pair> = {
    equipment: ["Apparatus", "器材选择"],
    variables: ["Independent and dependent variables", "自变量和因变量"],
    readings: [
      "At least three distinct X values under the stated conditions",
      "符合题意且至少三个不同的 X 值",
    ],
    controls: [
      "Other settings held fixed across these readings",
      "这些读数中其他设置不变",
    ],
    plot: [
      "Manual graph of these readings with both axes assigned",
      "用这些读数按要求设置手动图表双轴",
    ],
  };
  const feedback: Record<keyof typeof rubric, string> = {
    equipment: t(
      "Check whether the selected kit contains the apparatus for this bench.",
      "检查所选器材组合是否包含本工作台所需的设备。",
    ),
    variables: t(
      "Check which quantity varies independently and which responds. Distinguish settings from readings.",
      "核对哪个量独立变化、哪个量是响应量，区分设定值和读数。",
    ),
    readings: !manual
      ? t("Only the manual plot is assessed.", "仅核对手动记录图。")
      : errors !== -1
        ? t(
            "Check the condition and missing values in visible row " +
              (errors + 1) +
              ".",
            "检查当前第 " + (errors + 1) + " 条的实验条件和缺失读数。",
          )
        : distinct >= 3 && !coverage
          ? id === "phase"
            ? t(
                "Check whether your temperatures and phase fractions cover both regimes in the question.",
                "检查温度与物态比例是否覆盖了题中的两种情形。",
              )
            : t(
                "Check the current path under load.",
                "检查带负载时的电流通路。",
              )
          : t(
              "Only " +
                distinct +
                " distinct X values in this selection. Check repeated readings and the filter.",
              "当前筛选中有 " +
                distinct +
                " 个不同的 X 值，检查重复读数及筛选条件。",
            ),
    controls:
      changed !== -1
        ? t(
            "Compare the settings in rows 1 and " + (changed + 1) + ".",
            "对比当前第 1 条和第 " + (changed + 1) + " 条的实验设置。",
          )
        : t("This requires the reading criterion first.", "需先满足读数要求。"),
    plot: !rubric.readings
      ? t("This requires the reading criterion first.", "需先满足读数要求。")
      : t(
          "Compare each axis in the manual graph with the relationship in the question.",
          "对照题目中的关系，核查手动图表横纵轴。",
        ),
  };
  const choose = t("Choose…", "请选择…");
  const kitLabel = t("Plan your apparatus", "选择器材组合");
  const axes = variables(id);
  const axis = (key: "independent" | "dependent", label: string) => (
    <label>
      {label}
      <select
        value={state[key]}
        onChange={(e) => update({ [key]: e.target.value })}
      >
        <option value="">{choose}</option>
        {axes.map((a) => (
          <option key={a.key} value={a.key}>
            {withUnit(a, lang)}
          </option>
        ))}
      </select>
    </label>
  );
  return (
    <section className="assessment panel" aria-label={t("Assessment", "测验")}>
      <div className="assessment-head">
        <h3>{t("Investigation assessment", "探究测验")}</h3>
        <button onClick={exit}>{t("Exit assessment", "退出测验")}</button>
      </div>
      <strong>{task.question[lang]}</strong>
      <p>
        {t(
          "Choose a kit for your plan. The bench is already equipped. The five checks use the selected manual records, including earlier readings.",
          "为实验计划选择器材组合。工作台已配备器材。五项检查依据当前筛选的手动记录，包含已保留的读数。",
        )}
      </p>
      <div className="assessment-plan">
        <label>
          {kitLabel}
          <select
            value={state.kit}
            onChange={(e) => update({ kit: e.target.value as Id | "" })}
          >
            <option value="">{choose}</option>
            {kits(id).map((key) => (
              <option value={key} key={key}>
                {lessons[key].apparatus[lang]}
              </option>
            ))}
          </select>
        </label>
        {axis("independent", t("Independent variable (X)", "自变量（X）"))}
        {axis("dependent", t("Dependent variable (Y)", "因变量（Y）"))}
      </div>
      {state.kit && <p>{lessons[state.kit].apparatus[lang]}</p>}
      <details>
        <summary>
          {t("Evidence rules and written evaluation", "核对规则与书面评价")}
        </summary>
        <p>
          {t(
            "Each check carries one point. A passing check verifies the selection or data only. This is a practice exercise with no official exam grade.",
            "每项检查 1 分。通过只表示相应选择或数据满足规则。此为练习，不代表官方考试成绩。",
          )}
        </p>
        <ul>
          {(Object.keys(rubric) as Array<keyof typeof rubric>).map((key) => (
            <li key={key}>{labels[key][lang]}</li>
          ))}
        </ul>
        <p>
          {t(
            "Write your explanation in “Observations & conclusion” under the graph. Cite measurements with units and link the trend to a physical principle.",
            "在图表下方的“观察与结论”填写解释，引用带单位的测量数据，并用物理原理说明变化规律。",
          )}
        </p>
        <label>
          {t(
            "What limits your result? Explain the effect and propose an improvement.",
            "什么因素限制了结果的可靠性？说明影响并提出一项改进。",
          )}
          <textarea
            maxLength={1800}
            value={state.evaluation}
            onChange={(e) =>
              update({ evaluation: e.target.value, evaluated: false })
            }
          />
        </label>
      </details>
      <button
        className="primary"
        onClick={() => update({ checked: !state.checked })}
      >
        {state.checked
          ? t("Hide checks", "收起核对结果")
          : t("Check evidence", "核对实验依据")}
      </button>
      {state.checked && (
        <div className="assessment-feedback">
          <strong role="status">
            {t("Objective checks", "客观项目")} · {score} / 5
          </strong>
          <ul>
            {(Object.keys(rubric) as Array<keyof typeof rubric>).map((key) => (
              <li key={key}>
                {rubric[key] ? t("Pass", "通过") : t("Review", "待复查")} ·{" "}
                {labels[key][lang]}
                {!rubric[key] && " — " + feedback[key]}
              </li>
            ))}
          </ul>
          <strong>
            {t(
              "Open response · self-check or teacher review, ungraded",
              "开放题 · 自评或教师复核，不自动计分",
            )}
          </strong>
          <label>
            <input
              type="checkbox"
              checked={!!notes.trim() && state.explained}
              disabled={!notes.trim()}
              onChange={(e) => update({ explained: e.target.checked })}
            />
            {t(
              "My conclusion cites measurements with units and explains the pattern.",
              "我的结论引用了带单位的模拟读数，并解释了规律。",
            )}
            {!notes.trim() &&
              t(" Write below the graph.", " 请先在图表下方填写。")}
          </label>
          <label>
            <input
              type="checkbox"
              checked={!!state.evaluation.trim() && state.evaluated}
              disabled={!state.evaluation.trim()}
              onChange={(e) => update({ evaluated: e.target.checked })}
            />
            {t(
              "My evaluation describes a limitation, its impact and a specific improvement.",
              "我的评价说明了限制、影响和具体改进。",
            )}
            {!state.evaluation.trim() &&
              t(
                " Complete the written evaluation above.",
                " 请先展开并填写上方书面评价。",
              )}
          </label>
        </div>
      )}
    </section>
  );
}

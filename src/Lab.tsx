import type { Source } from "./classroom/book";
import { useCallback, memo, useState, useEffect, useMemo, useRef } from "react";
import {
  ArrowLeft,
  Play,
  Pause,
  StepForward,
  RotateCcw,
  Save as Disk,
  SlidersHorizontal,
  Activity,
  Plus,
  BookOpen,
  X,
  Download,
  Timer,
  Hand,
  Printer,
  Expand,
  Shrink,
} from "lucide-react";
import { catalog } from "./catalog";
import { models } from "./engine";
import { lessons } from "./education";
import { Scene } from "./instruments/Scene";
import { Chart } from "./components/Chart";
import type { Id, Values } from "./core/types";
import {
  advance,
  start,
  record,
  columns,
  limit,
  rates,
  type Save,
} from "./core/run";
import { compareConditions, groups } from "./core/groups";
import { save } from "./core/store";
import "./lab.css";
import { FieldInput } from "./components/FieldInput";
import { Lesson } from "./components/Lesson";
import {
  tasks,
  isStarter,
  admissible,
  lessonReady,
  type LessonState,
} from "./core/starter";
import { useRecovery } from "./core/useRecovery";
import { Assessment } from "./assessment/Assessment";
import { Card } from "./assessment/Card";
import { beginAssessment } from "./assessment/state";
import { allowed, type Activity as Assignment } from "./editor/config";
import { InstrumentPanel } from "./measurement/InstrumentPanel";
import { measure, uncertainty, instrumentNote } from "./measurement/noise";
import { Reports } from "./reports/Reports";
const Plot = memo(Chart);
const endLabels: Record<string, readonly [string, string]> = {
  fall: ["At impact · before collision", "触地瞬间 · 碰撞前"],
  spring: ["Elastic limit reached", "已到弹性限度"],
  incline: ["At the end of the plane", "到达斜面端点"],
  collision: [
    "Observation ended · rail boundary or 12 s",
    "观察结束 · 轨道边界或 12 秒",
  ],
  projectile: ["Landing · just before contact", "落地瞬间 · 接触前"],
  newton: ["Track boundary", "到达轨道端点"],
  heat: ["Temperature limit · 95 °C", "到达温度上限 95 °C"],
  phase: ["Phase sequence complete", "物态变化过程结束"],
  energy: ["End of observed motion", "已到本次观察终点"],
  induction: ["Magnet reached the end of the rail", "磁铁到达导轨末端"],
};
function parallelParams(v: Values) {
  return { voltage: v.voltage, r1: v.r1, r2: v.r2, closed1: 1, closed2: 1 };
}
function pairedReading(row: Values) {
  return models.parallel.read(
    { t: row.t },
    parallelParams({
      voltage: row["p.voltage"],
      r1: row["p.r1"],
      r2: row["p.r2"],
    }),
  );
}
function fmt(v: number) {
  return Number.isFinite(v) ? Number(v.toPrecision(6)).toString() : "—";
}
export default function Lab({
  id,
  lang,
  file,
  back,
  starter,
  activity,
  classroom,
  onTransfer,
}: {
  classroom?: {
    quantities: string;
    count: number;
    sample: (row: Values) => string;
  };
  onTransfer?: (data: Source) => void;
  activity?: Assignment;
  starter: boolean;
  id: Id;
  lang: 0 | 1;
  file?: Save;
  back: () => void;
}) {
  const t = (en: string, zh: string) => (lang ? zh : en);
  const m = models[id],
    c = catalog[id],
    l = lessons[id];
  const [lesson, teach] = useState<LessonState | undefined>(() =>
    starter
      ? (file?.lesson ?? { step: 0, prediction: "", parallel: false })
      : undefined,
  );
  const [hint, suggest] = useState("");
  const course = lesson && isStarter(id) ? id : undefined;
  const task = course && tasks[course];
  const mirror = course === "series" && !!lesson?.parallel;
  const [run, update] = useState(
    () => file?.run ?? start(id, activity?.initial),
  );
  const [running, play] = useState(false),
    [speed, rate] = useState(file?.view?.speed ?? 1),
    [hz, freq] = useState(
      file?.hz ?? activity?.hz ?? (id === "spring" ? 60 : 20),
    );
  const [marks, mark] = useState<Values[]>(file?.marks ?? []),
    [notes, note] = useState(file?.notes ?? "");
  const [assessment, assess] = useState(file?.assessment);
  const [report, editReport] = useState(file?.report);
  const [instrument, calibrate] = useState(file?.instrument);
  const [sampleIds, identify] = useState<number[]>(file?.sampleIds ?? []);
  const index = (sampleIds.at(-1) ?? -1) + 1;
  const [filter, filterBy] = useState<string | undefined>(
    file?.view?.group || undefined,
  );
  const [tableOpen, expand] = useState(false);
  const [step, next] = useState(file?.view?.guideStep ?? (activity ? 0 : -1));
  const [generation, restart] = useState(0);
  const [guide, G] = useState(false),
    [manual, mode] = useState(
      file?.view?.manual ?? (starter || !!c.static || !!file?.marks.length),
    ),
    [msg, message] = useState("");
  const guideRef = useRef<HTMLDialogElement>(null);
  const { p, s } = run,
    r = m.read(s, p);
  const pairing = course === "series";
  const metrics = useMemo(() => {
    const fields = columns(id);
    if (manual && instrument) {
      const source = fields.find((f) => f.key === instrument.key)!;
      fields.push({
        key: "observed",
        label: [
          "Measured · " + source.label[0],
          "模拟测量 · " + source.label[1],
        ],
        unit: source.unit,
        optional: true,
      });
    }
    return fields;
  }, [id, manual, instrument]);
  const measured = useMemo<Values[]>(
    () =>
      instrument
        ? marks.map((row, j) => ({
            ...row,
            observed: measure(instrument, row[instrument.key], sampleIds[j]),
          }))
        : marks,
    [instrument, marks, sampleIds],
  );

  const twin = pairing ? models.parallel.read(s, parallelParams(p)) : null;
  const visible = mirror ? twin! : r;
  const focus = task && m.fields.find((f) => f.key === task.key);
  const tip = (text: string) => {
    suggest(text);
    message(text);
  };
  const goto = (selector: string) =>
    requestAnimationFrame(() =>
      document.querySelector(selector)?.scrollIntoView({ block: "start" }),
    );
  const circuits = pairing && lesson && (
    <div className="circuits">
      {[t("Series", "串联"), t("Parallel", "并联")].map((label, index) => (
        <button
          key={label}
          aria-pressed={mirror === !!index}
          onClick={() => teach({ ...lesson, parallel: !!index })}
        >
          {label}
        </button>
      ))}
    </div>
  );
  const displayId = mirror ? "parallel" : id;
  const [wide, widen] = useState(false);
  const [held, hold] = useState<Values[] | null>(null);
  const [autoPlot, setAuto] = useState(
    file?.view?.autoPlot ?? {
      xKey: "t",
      yKey: m.metrics[0].key,
      scatter: id === "collision",
      fit: false,
    },
  );
  const [manualPlot, setManualPlot] = useState(
    file?.view?.manualPlot ?? {
      xKey: task ? "p." + task.key : c.axes[0],
      yKey: task?.y ?? c.axes[1],
      scatter: true,
      fit: false,
    },
  );
  const toggleFreeze = useCallback(
    () => hold((current) => (current ? null : run.rows)),
    [run.rows],
  );
  const axes = useMemo(() => {
    if (!manual) return metrics;
    const [x, y] = c.axes;
    return [
      metrics.find((a) => a.key === x)!,
      metrics.find((a) => a.key === y)!,
      ...metrics.filter((a) => a.key !== x && a.key !== y),
    ];
  }, [manual, c, metrics]);
  const { byCondition, last } = useMemo(
    () => groups(id, measured, metrics, lang),
    [id, measured, metrics, lang],
  );
  const split =
    manual && (byCondition.size > 1 || (id === "ohm" && byCondition.size > 0));
  const group = split
    ? filter &&
      ((filter === "all" && byCondition.size > 1) || byCondition.has(filter))
      ? filter
      : last
    : undefined;
  const comparison = useMemo(
    () => (group === "all" ? compareConditions(byCondition) : undefined),
    [group, byCondition],
  );
  const original = !manual
    ? (held ?? run.rows)
    : group === undefined
      ? measured
      : (byCondition.get(group)?.rows ?? measured);
  // The second B03 circuit shares the measured voltages and resistances.
  // Recompute all parallel columns from the same trials on restore or view change.
  const data = useMemo(
    () =>
      mirror
        ? original.map((row) => ({
            ...row,
            ...pairedReading(row),
          }))
        : original,
    [original, mirror],
  );
  const done = !!s.done;
  useEffect(() => {
    if (done) play(false);
    if (!running || done) return;
    let last = performance.now(),
      debt = 0,
      frame = 0;
    function render(now: number) {
      debt += Math.max(0, Math.min(100, now - last)) * speed * 0.24;
      last = now;
      const n = Math.floor(debt);
      if (n) {
        debt -= n;
        update((prev) => advance(prev, n, hz));
      }
      frame = requestAnimationFrame(render);
    }
    frame = requestAnimationFrame(render);
    const hide = () => {
      if (document.hidden) play(false);
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [running, speed, hz, done]);
  useEffect(() => {
    if (!msg) return;
    const timeout = setTimeout(() => message(""), 3000);
    return () => clearTimeout(timeout);
  }, [msg]);
  function reset(params: Values = p) {
    play(false);
    hold(null);
    restart((n) => n + 1);
    update(start(id, params));
  }
  // Wiring changes may move a component between slots. Commit all edits
  // together so no intermediate network can be measured or saved.
  function setMany(patch: Values) {
    if (task && focus && Object.keys(patch).some((key) => key !== task.key)) {
      tip(
        t(
          "This is a control. Adjust only " + focus.label[0] + ".",
          "这是控制变量，本次只调节" + focus.label[1] + "。",
        ),
      );
      return;
    }
    suggest("");
    const next = { ...p };
    let changed = false;
    for (const [key, value] of Object.entries(patch)) {
      const f = m.fields.find((x) => x.key === key);
      if (!f || !Number.isFinite(value)) return;
      const q = Math.max(
        f.min,
        Math.min(
          f.max,
          +(f.min + Math.round((value - f.min) / f.step) * f.step).toFixed(6),
        ),
      );
      if (q !== p[key]) {
        next[key] = q;
        changed = true;
      }
    }
    if (activity && !allowed(activity, next))
      return tip(
        t(
          "This setting is locked or outside the teacher’s limits. Check Parameters.",
          "该操作会改变锁定值或超出教师设定的范围，请检查实验参数。",
        ),
      );
    if (changed) reset(next);
  }
  function set(key: string, value: number) {
    setMany({ [key]: value });
  }
  function snapshot(): Save {
    return {
      version: 1,
      ...(lesson ? { lesson } : {}),
      ...(report ? { report } : {}),
      ...(activity ? { activity } : {}),
      ...(assessment ? { assessment } : {}),
      ...(instrument ? { instrument, sampleIds } : {}),
      run,
      date: Date.now(),
      marks,
      notes,
      hz,
      view: {
        speed,
        guideStep: step,
        manual,
        group: group ?? "",
        autoPlot,
        manualPlot,
      },
    };
  }
  const draftError = useRecovery(snapshot, !classroom);
  const currentSet = useRef({ marks, notes, report });
  currentSet.current = { marks, notes, report };
  async function newSeries() {
    play(false);
    try {
      await save(snapshot());
      if (
        currentSet.current.marks === marks &&
        currentSet.current.notes === notes &&
        currentSet.current.report === report
      ) {
        note("");
        editReport(undefined);
        hold(null);
        mark([]);
        identify([]);
        filterBy(undefined);
        mode(true);
        message(t("Saved. Ready for a new set.", "已保存，可开始新一组记录。"));
      } else
        message(
          t("Copy saved. New edits kept.", "副本已保存，保留了后续更改。"),
        );
    } catch {
      message(t("Save failed. Readings kept.", "保存失败，已保留读数。"));
    }
  }
  function changeLesson(v: LessonState) {
    message("");
    if (lesson?.step !== v.step) {
      play(false);
      goto(".labtop");
    }
    suggest("");
    teach(v);
  }
  function showPlot() {
    if (!task || !marks.length)
      return tip(
        t(
          "Record a reading before opening the plot.",
          "还没有测量点。先在实时测量区点「记录读数」。",
        ),
      );
    mode(true);
    setManualPlot({ ...manualPlot, xKey: "p." + task.key, yKey: task.y });
    message("");
    suggest("");
    goto(".results");
  }
  function capture() {
    if (course && lesson && task) {
      if (lesson.step !== 2)
        return tip(
          t(
            "Complete the change step first.",
            "请先完成「改一个变量」这一步。",
          ),
        );
      if (!admissible(course, p))
        return tip(
          t(
            "The object is at or inside the focus. Move it farther away.",
            "物体在焦点上或焦点内。把物体移到焦点外，再测量。",
          ),
        );
      if (course === "collision" && !r.hit)
        return tip(
          t(
            "No contact yet. Run until the carts collide.",
            "两车还没相撞。点运行，等两车相撞后再记录。",
          ),
        );
      if (marks.some((row) => row["p." + task.key] === p[task.key]))
        return tip(
          t(
            "This setting is recorded. Try another value.",
            "这个设定已记录，请换一个数值再测。",
          ),
        );
      suggest("");
      play(false);
      setManualPlot({ ...manualPlot, xKey: "p." + task.key, yKey: task.y });
    }
    filterBy(undefined);
    const error = classroom?.sample(record(run));
    if (error) return tip(error);
    if (instrument) identify([...sampleIds, index]);
    mark([...marks, record(run)]);
    mode(true);
    message(
      classroom
        ? t("Added to classroom table", "已采样到课堂表")
        : lesson
          ? ""
          : t("Reading recorded", "已添加读数"),
    );
  }
  function advanceLesson() {
    if (!course || !lesson || !focus) return;
    const { step, prediction } = lesson;
    if (step === 0 && !prediction.trim())
      return suggest(
        t(
          "Write your prediction before testing it.",
          "先写下自己的预测，再动手检验。",
        ),
      );
    if (step === 1 && p[focus.key] === focus.value)
      return suggest(
        t(
          "The starting value is unchanged. Adjust " + focus.label[0] + ".",
          "还在初始值。试试调节" + focus.label[1] + "。",
        ),
      );
    if (step === 1 && !admissible(course, p))
      return suggest(
        t(
          "Choose an object distance beyond the focal point.",
          "物距不在本次探究范围内，请把物体移到焦点外。",
        ),
      );
    if (step === 2 && !lessonReady(course, marks))
      return suggest(
        course === "collision" &&
          !marks.some((row) => row["p.restitution"] === 1)
          ? t(
              "Include a trial with e = 1 after impact.",
              "还缺少 e = 1 的对照。等相撞后再记录。",
            )
          : t(
              "Collect readings at three different settings.",
              "测量点不足。请选择三个不同的数值，分别记录。",
            ),
      );
    if (step === 2) {
      mode(true);
      setManualPlot({
        ...manualPlot,
        xKey: "p." + focus.key,
        yKey: tasks[course].y,
      });
    }
    if (step === 3) {
      if (!notes.trim())
        return suggest(
          t(
            "Write your own explanation using the data.",
            "请结合图中读数，写下自己的解释。",
          ),
        );
      void store(true);
    } else changeLesson({ ...lesson, step: step + 1 });
  }
  async function store(finish = false) {
    play(false);
    try {
      const copy = snapshot();
      if (finish && copy.lesson) copy.lesson = { ...copy.lesson, step: 4 };
      await save(copy);
      if (finish && copy.lesson) {
        if (
          currentSet.current.notes !== notes ||
          currentSet.current.marks !== marks
        )
          return suggest(
            t(
              "The earlier version was saved. Review your changes and finish again.",
              "已保存之前的版本。请核对刚修改的内容，再次完成课程。",
            ),
          );
        changeLesson(copy.lesson);
      }
      message(t("Saved to lab notebook", "已保存到实验记录"));
    } catch {
      const problem = t(
        "Could not save. Check browser storage or export JSON.",
        "保存失败，请检查浏览器存储空间或导出 JSON。",
      );
      if (lesson) suggest(problem);
      message(problem);
    }
  }
  function exportFile(csv: boolean) {
    const text = csv
      ? [
          metrics
            .map((a) => a.key + (a.unit ? " [" + a.unit + "]" : ""))
            .join(","),
          ...data.map((row) =>
            metrics
              .map((a) => (Number.isFinite(row[a.key]) ? row[a.key] : ""))
              .join(","),
          ),
        ].join("\r\n")
      : JSON.stringify(snapshot());
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(["\uFEFF".repeat(+csv) + text], {
        type: csv ? "text/csv" : "application/json",
      }),
    );
    a.download =
      "physics-atlas-simulated-" +
      (csv ? displayId : id) +
      (csv ? (manual ? "-manual" : "-auto") + ".csv" : ".json");
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  }
  const warning = m.warning?.(p);
  const noFlight = id === "projectile" && done && s.t === 0;
  const summary = noFlight
    ? t(
        "The ball starts at ground level with no upward velocity. Check the release angle and height.",
        "小球从地面水平抛出，起点已在地面。请检查抛出角度和高度。",
      )
    : (endLabels[id]?.[lang] ?? t("Observation complete", "观察结束"));
  const action = running
    ? t("Pause", "暂停")
    : done
      ? t("Replay", "重新运行")
      : t("Run", "运行");
  const guideBtn = t("Guided experiment", "实验引导");
  const lessonLabels = {
    objective: t("Objective", "实验目的"),
    apparatus: t("Apparatus", "器材"),
    theory: t("Theory", "原理"),
    assumptions: t("Model assumptions", "模型假设"),
    variables: t("Variables", "变量"),
    analysis: t("Analysis", "分析"),
    check: t("Check by hand", "手算核对"),
    error: t("Errors & improvements", "误差与改进"),
    safety: t("Safety", "安全"),
    exercise: t("Try it", "练习"),
    advanced: t("Advanced", "进阶"),
  };
  return (
    <main
      data-bench={id}
      className={"work wrap" + (lesson ? " lesson-lab" : "")}
    >
      <div className="labtop row">
        <button
          className="plain back"
          aria-label={t("Back", "返回")}
          onClick={back}
        >
          <ArrowLeft />
        </button>
        <h2>{task ? task.title[lang] : c.name[lang]}</h2>
        <span className="labcode">{pairing ? "B03" : c.code}</span>
        {lesson ? (
          <button onClick={() => exportFile(false)}>JSON</button>
        ) : (
          !activity &&
          !assessment && (
            <>
              {!instrument && (
                <button
                  data-assess
                  onClick={() => {
                    play(false);
                    next(-1);
                    mode(true);
                    assess(beginAssessment(id));
                  }}
                >
                  {t("Assessment", "测验")}
                </button>
              )}
              <button
                onClick={() => {
                  play(false);
                  G(true);
                  guideRef.current?.showModal();
                }}
              >
                <BookOpen />
                {guideBtn}
              </button>
            </>
          )
        )}
        {classroom ? (
          <button data-back-table className="primary" onClick={back}>
            {t("Back to table", "返回记录表")} ({classroom.count})
          </button>
        ) : (
          <button className="primary" onClick={() => store()}>
            <Disk />
            {t("Save", "保存")}
          </button>
        )}
      </div>
      <div role="status" className="notice">
        {msg}
      </div>
      {draftError && (
        <p role="alert">
          {t(
            "Draft unavailable. Save a copy or export JSON.",
            "草稿暂存失败，请手动保存或导出 JSON。",
          )}
        </p>
      )}
      {assessment && (
        <Assessment
          lang={lang}
          id={id}
          state={assessment}
          change={assess}
          marks={manual ? data : []}
          options={manualPlot}
          manual={manual}
          notes={notes}
          exit={() => {
            if (
              confirm(
                t(
                  "Leave assessment? Save first to keep your answers. Readings and notes stay here.",
                  "退出测验？请先保存以保留答题内容。读数和笔记将继续保留。",
                ),
              )
            )
              assess(undefined);
          }}
        />
      )}
      {activity && (
        <section className="panel assignment">
          <h3>{activity.title}</h3>
          <p>{activity.theory}</p>
          <div className="row">
            <button
              aria-label={t("Previous step", "上一步")}
              disabled={step === 0}
              onClick={() => next(step - 1)}
            >
              ←
            </button>
            <b>
              {step + 1}/{activity.steps.length}
            </b>
            <button
              aria-label={t("Next step", "下一步")}
              disabled={step === activity.steps.length - 1}
              onClick={() => next(step + 1)}
            >
              →
            </button>
            <span>{activity.steps[step]}</span>
          </div>
          <p>{activity.question}</p>
          <small>
            {classroom
              ? t("Samples", "已采样")
              : t("Manual readings", "手动记录")}{" "}
            {classroom?.count ?? marks.length}/{activity.minRecords}{" "}
            {(classroom?.count ?? marks.length) >= activity.minRecords
              ? "✓"
              : ""}{" "}
            · {activity.hz} Hz
          </small>
        </section>
      )}
      {lesson && course && (
        <Lesson
          id={course}
          state={lesson}
          lang={lang}
          marks={marks}
          notes={notes}
          note={note}
          change={changeLesson}
          submit={advanceLesson}
          free={() => {
            if (
              lesson.prediction.trim() &&
              lesson.step < 4 &&
              !confirm(
                t(
                  "Leave the lesson? Save first to keep your prediction. Measurements will stay in the workbench.",
                  "离开入门课？测量数据会保留在工作台，若需保留预测请先点保存。",
                ),
              )
            )
              return;
            teach(undefined);
            history.replaceState(null, "", "#" + id);
          }}
          hint={hint}
          showPlot={showPlot}
        />
      )}
      {!lesson && !activity && !assessment && step >= 0 && (
        <section className="panel row step">
          <b>
            {step + 1}/{l.steps.length}
          </b>
          <span>{l.steps[step][lang]}</span>
          <button
            aria-label={t("Previous step", "上一步")}
            disabled={!step}
            onClick={() => next(step - 1)}
          >
            ←
          </button>
          <button
            aria-label={t("Advance guide", "下一步")}
            onClick={() => next(step === l.steps.length - 1 ? -1 : step + 1)}
          >
            {step === l.steps.length - 1 ? t("Finish", "结束") : "→"}
          </button>
          <button
            aria-label={t("Exit steps", "退出引导")}
            onClick={() => next(-1)}
          >
            <X />
          </button>
        </section>
      )}
      {(!lesson || lesson.step === 1 || lesson.step === 2) && (
        <div className={wide ? "bench wide" : "bench"}>
          <section className="panel params">
            <h3>
              <SlidersHorizontal />
              {t("Parameters", "实验参数")}
              <button
                className="plain"
                onClick={() => reset(activity?.initial ?? start(id).p)}
              >
                {t("Defaults", "恢复默认")}
              </button>
            </h3>
            {(task || activity) && (
              <dl>
                {m.fields
                  .filter((f) =>
                    task
                      ? f.key !== task.key
                      : !activity?.ranges[f.key] && !f.hidden,
                  )
                  .map((f) => (
                    <div key={f.key} style={{ display: "contents" }}>
                      <dt>{f.label[lang]}</dt>
                      <dd>
                        {f.min === 0 && f.max === 1 && f.step === 1
                          ? p[f.key]
                            ? t("Yes", "是")
                            : t("No", "否")
                          : fmt(p[f.key]) + " " + f.unit}
                      </dd>
                    </div>
                  ))}
              </dl>
            )}
            {m.fields
              .filter(
                (f) =>
                  (!task || f.key === task.key) &&
                  (!activity || activity.ranges[f.key]) &&
                  !f.hidden &&
                  (p.air !== 0 || !["density", "area", "cd"].includes(f.key)) &&
                  (p.loaded === undefined ||
                    f.key !== (p.loaded ? "volume" : "pressure")) &&
                  (p.wire === undefined ||
                    f.key !== (p.wire ? "moment" : "current")),
              )
              .map((f) => (
                <FieldInput
                  key={f.key}
                  field={activity ? { ...f, ...activity.ranges[f.key] } : f}
                  value={p[f.key]}
                  set={set}
                  lang={lang}
                />
              ))}
            <small>
              {t(
                "Changes restart the run. Manual readings are kept.",
                "修改参数将重新计时，手动记录会保留。",
              )}
            </small>
          </section>
          <section className="panel simulation">
            <div className="stage">
              {circuits}
              <div className="stageHead">
                <div className="timer">
                  <Timer /> <output>{s.t.toFixed(3)} s</output>
                </div>
                {c.static && (
                  <span>
                    {t(
                      "Static model · readings update instantly",
                      "静态模型 · 调参即时读数",
                    )}
                  </span>
                )}
                <button
                  className="magnify"
                  aria-label={
                    wide
                      ? t("Fit apparatus", "还原仪器")
                      : t("Enlarge apparatus", "放大仪器")
                  }
                  aria-expanded={wide}
                  onClick={() => widen(!wide)}
                >
                  {wide ? <Shrink /> : <Expand />}
                </button>
              </div>
              <div className="sceneWindow">
                <div className="apparatus">
                  <Scene
                    setMany={setMany}
                    id={displayId}
                    p={mirror ? parallelParams(p) : p}
                    s={s}
                    r={visible}
                    lang={lang}
                    set={set}
                  />
                </div>
              </div>
              <div className="hint">
                <Hand />
                {done
                  ? summary
                  : focus
                    ? t(
                        "Adjust only " + focus.label[0],
                        "本次只调节" + focus.label[1],
                      )
                    : activity
                      ? t(
                          "Use the adjustable parameters in this activity.",
                          "请使用本次活动允许调节的参数。",
                        )
                      : c.hint[lang]}
              </div>
            </div>
            <div className="controls row">
              <button
                onClick={() => reset()}
                aria-label={t("Reset", "重置")}
                title={t("Reset", "重置")}
              >
                <RotateCcw />
              </button>
              <button
                className="primary"
                disabled={noFlight}
                onClick={() => {
                  if (done) reset();
                  play(!running);
                }}
              >
                {running ? <Pause /> : <Play fill="currentColor" />}
                {action}
              </button>
              <button
                disabled={done}
                onClick={() => {
                  play(false);
                  update((v) => advance(v, 12, hz));
                }}
                title="+0.05 s"
                aria-label={t("Step", "单步")}
              >
                <StepForward />
              </button>
              <select
                value={speed}
                aria-label={t("Speed", "模拟速度")}
                onChange={(e) => rate(+e.target.value)}
              >
                {[0.25, 0.5, 1, 2, 4].map((a) => (
                  <option key={a} value={a}>
                    {a}×
                  </option>
                ))}
              </select>
            </div>
            {warning && <div role="alert">{warning[lang]}</div>}
          </section>
          <section className="panel readings">
            <h3>
              <Activity />
              {t("Live readings", "实时测量")}
            </h3>
            {twin && (
              <div className="compare">
                <span>
                  {t("Series", "串联")} {fmt(r.current)} A
                </span>
                <span>
                  {t("Parallel", "并联")} {fmt(twin.current)} A
                </span>
              </div>
            )}
            <div className={"numbers" + (m.metrics.length > 7 ? " dense" : "")}>
              {m.metrics.map((a) => (
                <div key={a.key}>
                  <div>{a.label[lang]}</div>
                  <span>
                    <strong data-reading={a.key}>{fmt(visible[a.key])}</strong>{" "}
                    {a.unit}
                  </span>
                </div>
              ))}
            </div>
            {classroom && (
              <small className="sample-units">{classroom.quantities}</small>
            )}
            {(!lesson || lesson.step === 2) && (
              <button
                disabled={marks.length >= limit || index > 0xffffffff}
                onClick={capture}
              >
                <Plus />
                {classroom
                  ? t("Sample to table", "采样到课堂表")
                  : t("Record reading", "记录读数")}{" "}
                ({classroom?.count ?? marks.length})
              </button>
            )}
            {lesson && (
              <button className="plain return" onClick={() => goto(".lesson")}>
                {t("Return to lesson", "返回课程步骤")} ↑
              </button>
            )}
          </section>
        </div>
      )}
      {(!lesson || lesson.step >= 2) && (
        <section
          className="panel results"
          onPointerDown={() => {
            if (msg) message("");
          }}
        >
          {classroom && (
            <div className="room-row">
              <button onClick={back}>
                {t("View classroom table and fit", "查看课堂表与拟合图")}
              </button>
              <small>
                {t(
                  "The graph and report below are for this visit only. Return to the table for saved readings and conclusions.",
                  "下方实验台图表与报告仅针对本次操作。请回课堂表查看已保存的读数、填写结论。",
                )}
              </small>
            </div>
          )}
          {circuits}
          {lesson && lesson.step >= 3 && course && (
            <div className="table review">
              <table>
                <thead>
                  <tr>
                    {(course === "series"
                      ? [
                          "U (V)",
                          t("Series I", "串联电流") + " (A)",
                          t("Parallel I", "并联电流") + " (A)",
                        ]
                      : course === "lens"
                        ? ["u (m)", "v (m)", t("Magnification", "放大率")]
                        : [
                            "e",
                            t("Initial p", "初始总动量") + " (kg·m/s)",
                            t("Final p", "碰后总动量") + " (kg·m/s)",
                            t("Energy lost", "动能损失") + " (J)",
                          ]
                    ).map((label) => (
                      <th key={label}>{label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {marks.map((row, i) => (
                    <tr key={i}>
                      {(course === "series"
                        ? [
                            row["p.voltage"],
                            row.current,
                            pairedReading(row).current,
                          ]
                        : course === "lens"
                          ? [row["p.object"], row.image, row.magnification]
                          : [
                              row["p.restitution"],
                              row.initialMomentum,
                              row.momentum,
                              row.loss,
                            ]
                      ).map((n, j) => (
                        <td key={j}>{fmt(n)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {!lesson && !activity && !assessment && (
            <InstrumentPanel
              id={id}
              lang={lang}
              instrument={instrument}
              index={index}
              locked={marks.length > 0}
              value={record(run)}
              change={(i) => {
                if (marks.length) return;
                calibrate(i);
                identify([]);
                mode(true);
                setManualPlot({
                  xKey: c.axes[0],
                  yKey: i ? "observed" : c.axes[1],
                  fit: false,
                  scatter: true,
                });
              }}
            />
          )}
          {!activity && !assessment && !lesson && !!marks.length && (
            <button data-new-series onClick={newSeries}>
              {t("Save & start new set", "保存并新建一组")}
            </button>
          )}
          <div className="row analysisbar">
            <button aria-pressed={!manual} onClick={() => mode(false)}>
              {t("Live graph", "实时图表")}
            </button>
            <button aria-pressed={manual} onClick={() => mode(true)}>
              {t("Manual records", "手动记录")} ({marks.length})
            </button>
            {!manual && (
              <select
                aria-label={t("Sampling rate", "采样频率")}
                value={hz}
                disabled={!!activity}
                onChange={(e) => freq(+e.target.value)}
              >
                {rates.map((a) => (
                  <option key={a} value={a}>
                    {a} Hz
                  </option>
                ))}
              </select>
            )}
            <button onClick={() => exportFile(true)} disabled={!data.length}>
              <Download /> CSV
            </button>
            <button onClick={() => exportFile(false)}>JSON</button>
            <button
              aria-label={t("Print", "打印")}
              onClick={() => {
                play(false);
                window.print();
              }}
            >
              <Printer />
            </button>
          </div>
          {split && (
            <div className="group">
              <label>
                {t(
                  "Filter plot and CSV by conditions",
                  "按实验条件筛选图表与 CSV",
                )}{" "}
                <select
                  aria-label={
                    id === "ohm"
                      ? t("Resistance group", "电阻分组")
                      : t("Conditions", "实验条件")
                  }
                  value={group}
                  onChange={(e) => filterBy(e.target.value)}
                >
                  {[...byCondition].map(([key, { name, rows }]) => (
                    <option key={key} value={key}>
                      {name} ({rows.length})
                    </option>
                  ))}
                  {byCondition.size > 1 && (
                    <option value="all">{t("All records", "全部记录")}</option>
                  )}
                </select>
              </label>
              {group === "all" && (
                <small>
                  {t(
                    "Statistics and fitting use all selected points. Select one condition for its own fit.",
                    "统计和拟合使用全部选中点。要分别拟合，请选择单组条件。",
                  )}
                </small>
              )}
            </div>
          )}
          {!manual && r.period && hz * r.period < 5 ? (
            <p role="alert">
              {t(
                "Sparse sampling can distort oscillations. Select 60 Hz before restarting.",
                "采样过疏可能导致波形失真。建议先选 60 Hz，再重置实验。",
              )}
            </p>
          ) : null}
          {held && !manual && (
            <p className="plotHelp">
              {t(
                "Graph, table and CSV frozen. The simulation and full JSON snapshot remain live.",
                "图表、表格和 CSV 已冻结。模拟时钟与完整 JSON 存档仍按当前运行状态更新。",
              )}
            </p>
          )}
          {!assessment && manual && data.length < 2 && (
            <p className="plotHelp">
              {t(
                "Change one variable, then record each reading to plot",
                "每次只改变一个变量，记录读数作图",
              )}{" "}
              · X {metrics.find((a) => a.key === manualPlot.xKey)?.label[lang]}{" "}
              / Y {metrics.find((a) => a.key === manualPlot.yKey)?.label[lang]}
            </p>
          )}
          {data.length ? (
            <Plot
              key={
                displayId + (manual ? "manual-" + group : "run-" + generation)
              }
              options={manual ? manualPlot : autoPlot}
              change={manual ? setManualPlot : setAuto}
              frozen={!manual && !!held}
              toggleFreeze={manual ? undefined : toggleFreeze}
              rows={data}
              metrics={axes}
              comparison={comparison}
              referenceKey={
                manual && manualPlot.yKey === "observed"
                  ? instrument?.key
                  : undefined
              }
              uncertainty={
                manual && manualPlot.yKey === "observed" && instrument
                  ? uncertainty(instrument)
                  : undefined
              }
              lang={lang}
            />
          ) : (
            <p>
              {t(
                "Use Record reading to add a measurement.",
                "点击「记录读数」添加数据。",
              )}
            </p>
          )}
          {manual && instrument && (
            <small>
              {t(
                "An overload is blank in CSV. JSON stores model values, settings and sample numbers to reproduce measurements.",
                "超量程在 CSV 中留空。JSON 保留模型值、设置和序号，恢复时重算仪器读数。",
              )}
            </small>
          )}
          {!instrument && metrics.some((a) => a.optional) && (
            <small>
              {t(
                "An em dash means no finite reading. Plots omit those pairs. The CSV cell is blank and JSON uses null.",
                "破折号表示无有限读数。图表略去相应数据对，CSV 留空，JSON 记为 null。",
              )}
            </small>
          )}
          <details
            className="records"
            onToggle={(e) => expand(e.currentTarget.open)}
          >
            <summary>
              {t("Simulated data", "模拟数据")} · {data.length}{" "}
              {t("samples", "条")}{" "}
              {!manual && t("(last 12,000 retained)", "（保留最近 12,000 条）")}
            </summary>
            <div className="table">
              <table>
                <thead>
                  <tr>
                    {metrics.map((a) => (
                      <th key={a.key}>
                        {a.label[lang]} {a.unit}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {tableOpen &&
                    data
                      .slice(-200)
                      .reverse()
                      .map((row, i) => (
                        <tr key={i}>
                          {metrics.map((a) => (
                            <td key={a.key}>
                              {a.key === "observed" &&
                              Number.isFinite(row[a.key])
                                ? String(row[a.key])
                                : fmt(row[a.key])}
                            </td>
                          ))}
                        </tr>
                      ))}
                </tbody>
              </table>
            </div>
            <small>
              {t(
                "Latest 200 shown, export CSV for all retained rows.",
                "显示最近 200 条，CSV 包含所有保留数据。",
              )}
            </small>
            {manual && (!lesson || lesson.step === 2) && (
              <button
                onClick={() => {
                  filterBy(undefined);
                  const remove = measured.lastIndexOf(original.at(-1)!);
                  mark(marks.filter((_, i) => i !== remove));
                  if (instrument)
                    identify(sampleIds.filter((_, i) => i !== remove));
                }}
                disabled={!data.length}
              >
                {classroom
                  ? t("Undo on this bench only", "仅撤销本次实验台记录")
                  : t("Undo last reading", "撤销最后一条")}
              </button>
            )}
          </details>
          {lesson ? (
            <button className="return" onClick={() => goto(".lesson")}>
              {t("Return to lesson", "返回课程步骤")} ↑
            </button>
          ) : (
            <label>
              {t("Observations & conclusion", "观察与结论")}
              <textarea
                value={notes}
                maxLength={5000}
                onChange={(e) => {
                  note(e.target.value);
                  if (assessment?.explained)
                    assess({ ...assessment, explained: false });
                }}
              />
            </label>
          )}
          {onTransfer && !activity && !lesson && !assessment && (
            <button
              data-send-class
              onClick={() => {
                play(false);
                const { xKey, yKey } = manualPlot;
                const axes = [xKey, yKey].includes("observed")
                  ? c.axes
                  : [xKey, yKey];
                onTransfer({
                  id,
                  rows: marks.length ? marks : [record(run)],
                  xKey: axes[0],
                  yKey: axes[1],
                });
              }}
            >
              {marks.length
                ? t(
                    "Copy " +
                      marks.length +
                      " manual records (model) to classroom",
                    "将 " + marks.length + " 条手动记录（模型值）送到课堂表",
                  )
                : t(
                    "Copy current model reading to classroom",
                    "将当前模型读数送到课堂表",
                  )}
            </button>
          )}
          <Reports
            file={snapshot()}
            rows={data}
            metrics={metrics}
            options={manual ? manualPlot : autoPlot}
            lang={lang}
            displayId={displayId}
            manual={manual}
            frozen={!manual && !!held}
            uncertainty={
              manual && instrument && manualPlot.yKey === "observed"
                ? uncertainty(instrument)
                : undefined
            }
            measurementNote={
              instrument && manual
                ? instrumentNote(instrument, lang)
                : undefined
            }
            comparison={comparison}
            onEdit={editReport}
          />
        </section>
      )}
      <dialog ref={guideRef} className="guide" onClose={() => G(false)}>
        {guide && (
          <>
            <div className="head">
              <h2>{guideBtn}</h2>
              <button
                className="plain"
                aria-label={t("Close", "关闭")}
                onClick={() => guideRef.current?.close()}
              >
                <X />
              </button>
            </div>
            <button
              className="primary"
              onClick={() => {
                guideRef.current?.close();
                next(0);
              }}
            >
              {t("Follow steps in lab", "在工作台逐步操作")}
            </button>
            <p className="noise">
              {t(
                "Simulated data. Optional instrument noise affects only the measured column in manual records. Display rounding and sampling are distinct from model and integration errors.",
                "数据来自模拟，可选的仪器噪声只影响手动记录的模拟测量列。显示舍入与采样误差需和模型简化、数值积分误差分开分析。",
              )}
            </p>
            <Card id={id} lang={lang} />
            {Object.entries(lessonLabels).map(([k, v]) => (
              <div key={k}>
                <h3>{v}</h3>
                <p>{l[k as keyof typeof lessonLabels][lang]}</p>
                {k === "theory" && <b>{l.formula}</b>}
                {k === "variables" && (
                  <ol>
                    {l.steps.map((a) => (
                      <li key={a[0]}>{a[lang]}</li>
                    ))}
                  </ol>
                )}
              </div>
            ))}
            <a href={l.reference} target="_blank" rel="noreferrer">
              {t("Reference", "参考资料")} ↗
            </a>
          </>
        )}
      </dialog>
    </main>
  );
}

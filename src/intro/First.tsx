import { useLocalDraft } from "../core/localDraft";
import { useState } from "react";
import {
  ArrowLeft,
  RotateCcw,
  ArrowRight,
  Check,
  CircleAlert,
  BookOpen,
  NotebookPen,
  ChevronRight,
} from "lucide-react";
import { tasks } from "../core/starter";
import {
  inspect,
  blank,
  supplies,
  changeBoard,
  storageKey,
  capture,
  choices,
  restore,
  rowFor,
  type Session,
  type Slot,
} from "./session";
import { instruction, predictions, question, limits } from "./lesson";
import { LampArt } from "./Bulb";
import { Board } from "./Board";
import { Worksheet } from "./Worksheet";
import "./first.css";

type Props = {
  lang: 0 | 1;
  exit: () => void;
  skip: () => void;
  original: () => void;
};
const format = (x: number) => Number(x.toFixed(4));
export default function First({ lang, exit, skip, original }: Props) {
  const local = useLocalDraft(storageKey, lang);
  const [{ session: s, unavailable }, set] = useState(() =>
    restore(local.read),
  );
  const t = (en: string, zh: string) => (lang ? zh : en);
  const [slot, select] = useState<Slot | null>(null);
  const n = s.captures.length,
    b = s.board;
  const steps = lang
    ? ["预测", "并联", "串联", "解释"]
    : ["Predict", "Parallel", "Series", "Explain"];
  const step = !s.prediction ? 0 : n < 2 ? 1 : n < 4 ? 2 : 3;
  function save(session: Session) {
    try {
      local.save(session);
      set({ session, unavailable: false });
    } catch {
      set({ session, unavailable: true });
    }
  }
  const edit = (patch: Partial<Session>) => save({ ...s, ...patch });
  function replay() {
    if (
      !confirm(
        t(
          "Clear only this first experiment and start again? Export first to keep a copy.",
          "只清空本次入门体验并重新开始？如需保留报告，请先导出。",
        ),
      )
    )
      return;
    select(null);
    save(blank());
    window.scrollTo(0, 0);
  }
  const cue = slot
    ? {
        action: "select",
        text: b[slot]
          ? t("Change or remove the selected meter.", "更换或拆下选中的电表。")
          : t("Choose one meter for this socket.", "给这个表位选一只电表。"),
      }
    : instruction(s, lang);
  const { reading } = inspect(b);
  const data = s.captures.map(rowFor);
  const errors = cue.action === "repair";
  const evidence = (
    <div className="first-records">
      <h2>
        <NotebookPen />
        {t("My readings", "我的记录")}
        <small>{n} / 4</small>
      </h2>
      <table>
        <thead>
          <tr>
            <th>{t("Circuit", "接法")}</th>
            <th>{t("Lamp 1", "灯 1")}</th>
            <th>{t("Lamp 2 · A", "灯 2 · A")}</th>
            <th>{t("Lamp 2 · V", "灯 2 · V")}</th>
          </tr>
        </thead>
        <tbody>
          {data.map((r) => (
            <tr key={r.trial}>
              <td>{steps[r.parallel ? 1 : 2]}</td>
              <td>{r.removed ? t("Out", "拔下") : t("In", "接入")}</td>
              <td>{format(r.current)}</td>
              <td>{format(r.volts)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
  return (
    <main className="wrap first">
      <div className="first-nav">
        <button className="plain" onClick={exit} data-exit>
          <ArrowLeft />
          {t("Exit", "退出")}
        </button>
        <h1>{tasks.series.title[lang]}</h1>
        {s.prediction && (
          <button className="plain" onClick={replay} data-replay>
            <RotateCcw />
            {t("Replay", "重玩")}
          </button>
        )}
        <button className="plain" data-skip onClick={skip}>
          {s.finished
            ? t("Free lab", "自由实验")
            : t("Skip tutorial", "跳过教程")}
          <ChevronRight />
        </button>
      </div>
      {unavailable && (
        <p role="alert">
          {local.notice ||
            t(
              "Cannot read or save this tutorial draft. Keep this page open until you export.",
              "入门草稿无法读取或保存。导出前请保持页面打开。",
            )}
        </p>
      )}
      <ol className="first-steps">
        {steps.map((title, i) => (
          <li
            key={i}
            aria-current={i === step && !s.finished ? "step" : undefined}
            className={i < step || s.finished ? "done" : ""}
          >
            <span>{i < step || s.finished ? <Check /> : i + 1}</span>
            {title}
          </li>
        ))}
      </ol>
      {!s.prediction ? (
        <section className="first-predict">
          <div>
            <LampArt />
            <p>
              {t("Lamp 1", "灯 1")}
              <span>{t("Lamp 2", "灯 2")}</span>
            </p>
          </div>
          <div>
            <small>
              {t("First experiment · 5–8 min", "第一次做实验 · 约 5–8 分钟")}
            </small>
            <h2>{question[lang]}</h2>
            <div>
              {choices.map((choice) => (
                <button
                  key={choice}
                  data-prediction={choice}
                  onClick={() => edit({ prediction: choice })}
                >
                  {predictions[choice][lang]}
                  <ArrowRight />
                </button>
              ))}
            </div>
          </div>
        </section>
      ) : n < 4 ? (
        <section className="first-live">
          <div className="first-panel">
            <div className="first-circuit">
              <h2>
                {steps[step]} ·{" "}
                {b.removed
                  ? t("Lamp 1 out", "灯 1 已拔下")
                  : t("Both lamps in", "两灯在位")}
              </h2>
              <label>
                {t("Supply", "电源")}{" "}
                {n === 0 ? (
                  <select
                    aria-label={t("Supply voltage", "电源电压")}
                    value={b.voltage}
                    onChange={(e) =>
                      save(changeBoard(s, { voltage: Number(e.target.value) }))
                    }
                  >
                    {supplies.map((v) => (
                      <option key={v} value={v}>
                        {v} V
                      </option>
                    ))}
                  </select>
                ) : (
                  b.voltage + " V"
                )}
              </label>
            </div>
            <Board
              key={n}
              lang={lang}
              board={b}
              locked={n % 2 === 1}
              slot={slot}
              select={select}
              update={(patch) => save(changeBoard(s, patch))}
            />
          </div>
          <aside className="first-panel first-coach">
            <div className="first-next" aria-live="polite">
              <small>
                {errors
                  ? t("Check the circuit", "检查接线")
                  : t("Next", "下一步")}
              </small>
              {cue.action === "record" || cue.action === "remove" ? (
                <button
                  className="primary"
                  data-action={cue.action}
                  onClick={() => {
                    if (cue.action === "remove")
                      save(changeBoard(s, { removed: true }));
                    else {
                      save(capture(s));
                      if (n === 3) window.scrollTo(0, 0);
                    }
                  }}
                >
                  {cue.text}
                  <ArrowRight />
                </button>
              ) : (
                <p data-action={cue.action}>
                  {errors && <CircleAlert />}
                  {cue.text}
                </p>
              )}
            </div>
            <div className="first-values">
              {(["current", "volts"] as const).map((key, i) => (
                <div key={key}>
                  {i
                    ? t("Lamp 2 voltage", "灯 2 电压")
                    : t("Lamp 2 current", "灯 2 电流")}
                  <strong data-value={key}>
                    {reading ? format(reading[key]) : "—"}{" "}
                    <span>{i ? "V" : "A"}</span>
                  </strong>
                </div>
              ))}
            </div>
            {n > 0 ? (
              evidence
            ) : (
              <p className="first-guess">
                {t("My prediction for parallel", "我的并联预测")} ·{" "}
                {predictions[s.prediction][lang]}
              </p>
            )}
          </aside>
        </section>
      ) : (
        <section className="first-outcome">
          <div className="first-panel">
            {evidence}
            <p className="first-guess">
              {question[lang]}
              <br />
              {t("My prediction", "我的预测")} ·{" "}
              {predictions[s.prediction][lang]}
            </p>
          </div>
          <div className="first-panel">
            {s.finished ? (
              <>
                <h2>
                  <Check />
                  {t("Experiment complete", "实验完成")}
                </h2>
                <p className="first-own">{s.explanation}</p>
                <button onClick={() => edit({ finished: false })}>
                  {t("Edit explanation", "修改解释")}
                </button>
              </>
            ) : (
              <>
                <h2>
                  {t("What do your readings tell you?", "你的读数说明了什么？")}
                </h2>
                <label htmlFor="first-note">
                  {t(
                    "Use the changes in lamp 2 current to explain how the two circuits differ when you remove lamp 1.",
                    "结合两组灯 2 的电流变化，解释拔下灯 1 后，两种接法的电流通路有什么不同。",
                  )}
                </label>
                <textarea
                  id="first-note"
                  rows={4}
                  maxLength={1600}
                  value={s.explanation}
                  onChange={(e) => edit({ explanation: e.target.value })}
                />
                <button
                  className="primary"
                  disabled={!s.explanation.trim()}
                  data-finish
                  onClick={() => {
                    edit({ finished: true });
                    window.scrollTo(0, 0);
                  }}
                >
                  {t("Finish & prepare report", "完成并生成报告")}
                  <ArrowRight />
                </button>
              </>
            )}
          </div>
          {s.finished && (
            <div className="first-panel first-export">
              <Worksheet s={s} lang={lang} edit={edit} />
              <button data-original onClick={original}>
                <BookOpen />
                {t("Original lesson · Vary the voltage", "进入原课 · 改变电压")}
                <ArrowRight />
              </button>
            </div>
          )}
        </section>
      )}
      <p className="first-foot">
        {!unavailable && t("Separate local draft · ", "独立本地草稿 · ")}
        {s.prediction
          ? limits[lang]
          : t(
              "Choose your prediction. You can revisit it after measuring.",
              "选出你的预测，测量后可以回看。",
            )}
      </p>
    </main>
  );
}

import { ArrowRight, Clock3, ArrowDown, GraduationCap } from "lucide-react";
import { starters, tasks, type StarterId } from "../core/starter";
import { restore } from "../intro/session";
import { LampArt } from "../intro/Bulb";
import { Art } from "../Art";
import "./starters.css";
export function Starters({
  lang,
  open,
  first,
}: {
  lang: 0 | 1;
  first: () => void;
  open: (id: StarterId) => void;
}) {
  const { session } = restore();
  const t = (en: string, zh: string) => (lang ? zh : en);
  return (
    <section className="starters">
      <button className="first-banner" data-first onClick={first}>
        <span>
          <small>
            {tasks.series.title[lang]} · {t("5–8 min", "约 5–8 分钟")}
          </small>
          <strong>{t("Your first experiment", "第一次做实验")}</strong>
          <span>
            {t(
              "Take out one lamp. Will the other stay on?",
              "拔下一盏灯，另一盏还会亮吗？",
            )}
          </span>
        </span>
        <LampArt />
        <b>
          {session.finished
            ? t("View report", "查看报告")
            : session.prediction
              ? t("Continue", "继续实验")
              : t("Get started", "开始体验")}{" "}
          <ArrowRight />
        </b>
      </button>
      <div className="welcome">
        <h1>
          <GraduationCap />
          {lang ? "入门课" : "Starter lessons"}
        </h1>
        <button
          className="plain"
          onClick={() => document.getElementById("library")?.scrollIntoView()}
        >
          {lang ? "直接做自由实验" : "Explore freely"}
          <ArrowDown />
        </button>
      </div>
      <div className="picks">
        {starters.map((id, i) => (
          <button
            key={id}
            data-lesson={id}
            className={"pick " + id}
            onClick={() => open(id)}
          >
            <span className="pickmeta">
              <b>
                {lang
                  ? ["电磁学", "力学", "光学"][i]
                  : ["Electricity", "Mechanics", "Optics"][i]}
              </b>
              <Clock3 /> {lang ? "约 10 分钟" : "~10 min"}
            </span>
            <strong>{tasks[id].title[lang]}</strong>
            <span className="drawing">
              <Art id={id} />
            </span>
            <span className="begin">
              {lang ? "开始课程" : "Start lesson"}
              <ArrowRight />
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

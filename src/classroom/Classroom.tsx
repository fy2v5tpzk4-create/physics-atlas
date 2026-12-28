import { putLocal, StaleDraft } from "../core/localDraft";
import { useRef, useState } from "react";
import {
  BookOpen,
  ClipboardList,
  CircuitBoard,
  ScanLine,
  Table2,
  Upload,
} from "lucide-react";
import { catalog } from "../catalog";
import { ids, type Id } from "../core/types";
import {
  lessonKey,
  createBook,
  readBook,
  hasData,
  type Locale,
  type Source,
} from "./book";
import { decodeSheet, maxSheetBytes, type Sheet } from "./task";
import Teacher from "./Teacher";
import Student from "./Student";
import "./classroom.css";

type Props = {
  lang: Locale;
  route: string;
  source?: Source;
  clearSource: () => void;
};
import { go } from "./routes";
export default function Classroom({ lang, route, source, clearSource }: Props) {
  const t = (en: string, zh: string) => (lang ? zh : en);
  const [, tab, k] = route.split("/");
  const teacher = tab === "teacher",
    work = tab === "work";
  const id =
    (teacher || work) && ids.includes(k as Id)
      ? (k as Id)
      : tab === "lens"
        ? "lens"
        : tab === "parallel"
          ? "parallel"
          : "series";
  const slug = work
    ? "work/" + id
    : tab === "manual" || tab === "task"
      ? tab
      : id;
  const file = useRef<HTMLInputElement>(null);
  const [notice, warn] = useState("");
  const [generation, bump] = useState(0);
  let saved = false;
  try {
    saved = !!localStorage.getItem(lessonKey("task"));
  } catch {
    /* surfaced on edit */
  }
  function assign(s: Sheet) {
    try {
      const key = lessonKey("task");
      const old = localStorage.getItem(key);
      if (old) {
        let replace = true;
        try {
          const book = readBook(old);
          if (JSON.stringify(book.task) === JSON.stringify(s)) {
            go("task");
            warn("");
            return;
          }
          replace = hasData(book);
        } catch {
          /* ask before replacing a corrupt draft */
        }
        if (
          replace &&
          !confirm(
            t(
              "Replace your previous assignment and its entries? Export those entries first if needed.",
              "替换上一份分配的任务和记录？如需保留，请先返回并导出。",
            ),
          )
        )
          return;
      }
      putLocal(key, old, JSON.stringify(createBook(s)));
      bump((n) => n + 1);
      go("task");
      warn("");
    } catch (e) {
      if (e instanceof StaleDraft)
        return warn(
          t(
            "Assignment changed in another tab. Reopen before replacing.",
            "另一标签页已更新任务，请重新打开后再替换。",
          ),
        );
      warn(
        t(
          "Could not save this assignment. Check browser storage.",
          "无法保存任务，请检查浏览器存储空间。",
        ),
      );
    }
  }
  const picker = (
    <label className="room-picker">
      {teacher
        ? t("Create from", "基于实验")
        : t("Other workbenches", "更多实验台")}
      <select
        data-class-picker
        value={teacher || work ? id : ""}
        onChange={(e) => go((teacher ? "teacher/" : "work/") + e.target.value)}
      >
        {!teacher && (
          <option disabled value="">
            {t("Choose an experiment", "选择实验")}
          </option>
        )}
        {ids.map((i) => (
          <option key={i} value={i}>
            {catalog[i].code} · {catalog[i].name[lang]}
          </option>
        ))}
      </select>
    </label>
  );
  const top = (
    <>
      <div className="room-row room-title">
        <h1>{t("Classroom", "课堂工具")}</h1>
        <div className="room-tabs">
          <button aria-pressed={!teacher} onClick={() => go("series")}>
            <BookOpen />
            {t("Student", "学生记录")}
          </button>
          <button
            data-room-teacher
            aria-pressed={teacher}
            onClick={() => go("teacher/" + id)}
          >
            <ClipboardList />
            {t("Teacher", "教师任务单")}
          </button>
        </div>
      </div>
      {notice && <p role="alert">{notice}</p>}
      {teacher ? (
        picker
      ) : (
        <>
          <div className="room-choices">
            <button
              aria-pressed={slug === "series" || slug === "parallel"}
              onClick={() => go("series")}
            >
              <CircuitBoard />
              {t("Series & parallel", "串并联")}
              <small>I – V</small>
            </button>
            <button
              data-open-lens
              aria-pressed={slug === "lens"}
              onClick={() => go("lens")}
            >
              <ScanLine />
              {t("Converging lens", "凸透镜")}
              <small>1/v – 1/u</small>
            </button>
            <button
              data-open-manual
              aria-pressed={slug === "manual"}
              onClick={() => go("manual")}
            >
              <Table2 />
              {t("Blank table", "空白记录表")}
              <small>X · Y</small>
            </button>
          </div>
          <div className="room-row room-picker-row">
            {picker}
            {saved && (
              <button aria-pressed={slug === "task"} onClick={() => go("task")}>
                {t("My assignment", "我的任务单")}
              </button>
            )}
            <button onClick={() => file.current?.click()}>
              <Upload />
              {t("Open student JSON", "导入学生任务单")}
            </button>
            <input
              hidden
              data-import-task
              ref={file}
              type="file"
              accept=".json,application/json"
              onChange={async (e) => {
                const f = e.currentTarget.files?.[0];
                e.currentTarget.value = "";
                if (!f) return;
                try {
                  if (f.size > maxSheetBytes) throw Error();
                  assign(decodeSheet(await f.text()));
                } catch {
                  warn(
                    t(
                      "Use a valid student task JSON file (≤ 64 KiB).",
                      "请选择有效的学生任务单 JSON（≤ 64 KiB）。",
                    ),
                  );
                }
              }}
            />
          </div>
        </>
      )}
    </>
  );
  return teacher ? (
    <main className="wrap classroom">
      {top}
      <Teacher lang={lang} id={id} onAssign={assign} />
    </main>
  ) : (
    <Student
      key={slug + generation}
      top={top}
      lang={lang}
      slug={slug}
      id={id}
      bench={route.endsWith("/bench")}
      source={work && source?.id === id ? source : undefined}
      clearSource={clearSource}
    />
  );
}

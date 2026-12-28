import { useEffect, useState, lazy, Suspense, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutGrid,
  NotebookText,
  Bookmark,
  Settings,
  CheckCircle2,
  Languages,
  Search,
  ArrowRight,
  SlidersHorizontal,
  Orbit,
  Zap,
  Thermometer,
  Triangle,
  Waves,
  Droplets,
  X,
  Clock3,
  Trash2,
  History,
  FolderOpen,
  CircleHelp,
  CloudOff,
  GraduationCap,
} from "lucide-react";
import "./style.css";
import { firstPath } from "./intro/session";
import { Starters } from "./components/Starters";
import { isStarter, tasks } from "./core/starter";
import { Art } from "./Art";
import { catalog, topics, levels } from "./catalog";
import { ids, type Id } from "./core/types";
import {
  pref,
  write,
  list,
  remove,
  type RecoveryEntry,
  readDrafts,
  selectDraft,
  clearDraft,
} from "./core/store";
import { readSnapshot } from "./core/import";
import project from "../package.json";
import type { Save } from "./core/run";
import type { Activity } from "./editor/config";
import type { Source } from "./classroom/book";
const Classroom = lazy(() => import("./classroom/Classroom"));
const Editor = lazy(() =>
  import("./editor/Editor").then((m) => ({ default: m.Editor })),
);
const First = lazy(() => import("./intro/First"));
const Lab = lazy(() => import("./Lab"));
const icons = [LayoutGrid, Orbit, Zap, Thermometer, Triangle, Waves, Droplets];
const order: Id[] = [
  "fall",
  "spring",
  "ohm",
  ...ids.filter((id) => !["fall", "spring", "ohm"].includes(id)),
];
const nav = [LayoutGrid, NotebookText, Bookmark, History];
function App() {
  const [lang, L] = useState<0 | 1>(pref<number>("lang", 1) === 0 ? 0 : 1);
  const t = (en: string, zh: string) => (lang ? zh : en);
  const [dark, D] = useState(pref("dark", false)),
    [big, B] = useState(pref("big", false)),
    [motion, M] = useState(pref("motion", false));
  const [page, P] = useState(0),
    [topic, T] = useState(0),
    [query, Q] = useState(""),
    [level, F] = useState(-1);
  const [partial, warnCache] = useState(false);
  const [ready, R] = useState(false),
    [offline, O] = useState(!navigator.onLine);
  const [stars, S] = useState(
    ids.filter(
      (i) =>
        pref<unknown[]>("stars", []) instanceof Array &&
        pref<unknown[]>("stars", []).includes(i),
    ),
  );
  const [recent, H] = useState(
    (Array.isArray(pref("recent", [])) ? pref<Id[]>("recent", []) : []).filter(
      (i) => ids.includes(i),
    ),
  );
  const [files, A] = useState<Save[]>([]),
    [error, E] = useState(false);
  const importing = useRef<HTMLInputElement>(null);
  const [loadState, showImport] = useState<"idle" | "reading" | "error">(
    "idle",
  );
  const [file, V] = useState<Save>();
  const dialog = useRef<HTMLDialogElement>(null);
  const [route, U] = useState(location.hash);
  const [source, transfer] = useState<Source>();
  const classroom = route === "#classroom" || route.startsWith("#classroom/");
  const first = route === firstPath;
  const guided = route.startsWith("#lesson/");
  const [template, setTemplate] = useState<Activity>();
  const custom = route.startsWith("#activity/");
  const id = route.slice(custom ? 10 : guided ? 8 : 1) as Id;
  const activity = custom && template?.id === id ? template : undefined;
  const lab = ids.includes(id) && (!custom || !!activity);
  const [editorDirty, setEditorDirty] = useState(false);
  const [drafts, recover] = useState<RecoveryEntry[]>([]);
  useEffect(() => {
    if (route === "#library")
      document.getElementById("library")?.scrollIntoView();
    if (lab || first || route.startsWith("#classroom")) return;
    let live = true;
    const refresh = () =>
      readDrafts()
        .then((v) => {
          if (live) recover(v);
        })
        .catch(() => {
          if (live) recover([]);
        });
    refresh();
    window.addEventListener("focus", refresh);
    return () => {
      window.removeEventListener("focus", refresh);
      live = false;
    };
  }, [route, page, lab, first]);
  function name(v: Save) {
    const id = v.run.id;
    if (v.activity) return v.activity.title + " · " + catalog[id].name[lang];
    if (v.assessment)
      return t("Assessment", "测验") + " · " + catalog[id].name[lang];
    return v.lesson && isStarter(id)
      ? tasks[id].title[lang] +
          " · " +
          (v.lesson.step === 4
            ? t("Finished", "已完成")
            : t("Lesson ", "入门课 ") + (v.lesson.step + 1) + "/4")
      : catalog[id].name[lang];
  }
  const labels = [
    t("Library", "实验室"),
    t("Lab notebook", "实验记录"),
    t("Favorites", "我的收藏"),
    t("Recent", "最近使用"),
  ];
  useEffect(() => {
    const update = () => {
      U(location.hash);
      window.scrollTo(0, 0);
    };
    const online = () => O(!navigator.onLine);
    window.addEventListener("hashchange", update);
    window.addEventListener("offline", online);
    window.addEventListener("online", online);
    if (import.meta.env.PROD && "serviceWorker" in navigator)
      navigator.serviceWorker
        .register("./sw.js")
        .then(() => navigator.serviceWorker.ready)
        .then((reg) => {
          const probe = () => {
            if (!reg.active) return;
            const channel = new MessageChannel();
            const timeout = setTimeout(() => {
              channel.port1.close();
              R(false);
            }, 12000);
            channel.port1.onmessage = (e) => {
              clearTimeout(timeout);
              channel.port1.close();
              R(e.data === true);
              warnCache(e.data !== true);
            };
            reg.active.postMessage("atlas-cache-check", [channel.port2]);
          };
          navigator.serviceWorker.addEventListener("controllerchange", probe);
          probe();
        })
        .catch(() => R(false));
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang ? "zh-CN" : "en";
    document.body.className = [
      dark ? "dark" : "",
      big ? "big" : "",
      motion ? "reduce" : "",
    ].join(" ");
    Object.entries({ dark, big, motion, lang, stars, recent }).forEach(
      ([k, v]) => write(k, v),
    );
  }, [dark, big, motion, lang, stars, recent]);
  useEffect(() => {
    if (lab) H((existing) => [id, ...existing.filter((i) => i !== id)]);
    else if (page === 1)
      list()
        .then(A)
        .catch(() => E(true));
  }, [id, page, lab]);
  const home = (index: number, destination = "") => {
    if (
      page === 4 &&
      !lab &&
      editorDirty &&
      !confirm(
        t("Leave without exporting these edits?", "不导出本次修改，直接离开？"),
      )
    )
      return;
    if (index !== 4) setEditorDirty(false);
    showImport("idle");
    P(index);
    Q("");
    F(-1);
    T(0);
    location.hash = destination;
    V(undefined);
    scrollTo(0, 0);
  };
  const open = (i: Id, v?: Save) => {
    V(v);
    if (v?.activity) setTemplate(v.activity);
    location.hash =
      (v?.activity ? "activity/" : v?.lesson ? "lesson/" : "") + i;
  };
  const cards = (page === 3 ? recent : order).filter((i) => {
    const c = catalog[i];
    return (
      (page !== 2 || stars.includes(i)) &&
      (!topic || topic === c.topic) &&
      (level === -1 || level === c.level) &&
      [...c.name, ...topics[c.topic], c.code, ...c.desc]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase())
    );
  });

  const settings = t("Settings & help", "设置与帮助");
  return (
    <>
      <header>
        <div className="wrap bar">
          <button className="brand plain" onClick={() => home(0)}>
            <img width="37" src="./atom.svg" alt="" />
            Physics Atlas
          </button>
          <nav>
            {nav.slice(0, 3).map((Icon, i) => (
              <button
                key={i}
                className={
                  "plain " + (!lab && !classroom && page === i ? "on" : "")
                }
                onClick={() => home(i)}
              >
                <Icon />
                {labels[i]}
              </button>
            ))}
          </nav>
          <button
            className="class-open"
            data-classroom
            aria-pressed={classroom}
            onClick={() => home(0, "classroom")}
          >
            <GraduationCap />
            {t("Classroom", "课堂工具")}
          </button>
          <div className="tools">
            <span className={"status " + (ready ? "ready" : "")}>
              {offline ? <CloudOff /> : ready ? <CheckCircle2 /> : null}
              {offline
                ? t("Offline", "离线中")
                : ready
                  ? t("Offline ready", "离线就绪")
                  : t("Online", "在线")}
            </span>
            <button
              className="plain"
              aria-label="English / 中文"
              onClick={() => L(lang ? 0 : 1)}
            >
              <Languages />
              {lang ? "EN" : "中文"}
            </button>
            <button
              className="plain"
              aria-label={settings}
              title={settings}
              onClick={() => dialog.current?.showModal()}
            >
              <Settings />
            </button>
          </div>
        </div>
      </header>
      {classroom ? (
        <Suspense fallback={<main className="wrap">…</main>}>
          <Classroom
            route={route}
            lang={lang}
            source={source}
            clearSource={() => transfer(undefined)}
          />
        </Suspense>
      ) : first ? (
        <Suspense fallback={<main className="wrap">…</main>}>
          <First
            lang={lang}
            exit={() => home(0)}
            skip={() => {
              P(0);
              V(undefined);
              location.hash = "library";
            }}
            original={() => {
              V(undefined);
              location.hash = "lesson/series";
            }}
          />
        </Suspense>
      ) : lab ? (
        <Suspense fallback={<main className="wrap">…</main>}>
          <Lab
            key={route}
            onTransfer={(data) => {
              transfer(data);
              location.hash = "classroom/work/" + data.id;
            }}
            starter={guided && isStarter(id)}
            id={id}
            lang={lang}
            file={
              file?.run.id === id &&
              !!file.lesson === guided &&
              !!file.activity === custom
                ? file
                : undefined
            }
            activity={activity}
            back={() => home(page)}
          />
        </Suspense>
      ) : page === 4 ? (
        <Suspense fallback={<main className="wrap">…</main>}>
          <Editor
            lang={lang}
            initial={template}
            dirty={editorDirty}
            onDirty={setEditorDirty}
            close={() => home(0)}
            onStart={(a) => {
              V(undefined);
              setTemplate(a);
              location.hash = "activity/" + a.id;
            }}
          />
        </Suspense>
      ) : (
        <main className="wrap home">
          {page === 0 && (
            <Starters
              first={() => {
                V(undefined);
                location.hash = firstPath;
              }}
              lang={lang}
              open={(i) => {
                V(undefined);
                location.hash = "lesson/" + i;
              }}
            />
          )}
          {(page === 0 || page === 1) &&
            drafts.map((entry) => {
              const draft = entry.file;
              return (
                <div className="panel quick" key={entry.slot}>
                  <button
                    className="plain"
                    onClick={() => {
                      selectDraft(entry);
                      open(draft.run.id, draft);
                    }}
                  >
                    <History />
                    {t("Resume draft", "继续草稿")} · {name(draft)}{" "}
                    <small>{new Date(draft.date).toLocaleString()}</small>
                    <ArrowRight />
                  </button>
                  <button
                    className="plain"
                    aria-label={t("Discard draft", "删除草稿")}
                    onClick={async () => {
                      if (
                        !confirm(
                          t(
                            "Delete this draft? Notebook saves remain.",
                            "确定删除草稿？实验记录中的存档会保留。",
                          ),
                        )
                      )
                        return;
                      try {
                        await clearDraft(entry);
                      } catch {
                        alert(
                          t(
                            "Cannot delete. Check whether another tab changed this draft.",
                            "无法删除，请检查其他标签页是否更新了草稿。",
                          ),
                        );
                      }
                      readDrafts().then(recover, () => E(true));
                    }}
                  >
                    <X />
                  </button>
                </div>
              );
            })}
          <div className="head" id="library">
            <h2>
              {page ? (
                labels[page]
              ) : (
                <>
                  {t("Free experiments", "自由实验")}
                  <small>
                    {cards.length} / {ids.length}
                  </small>
                </>
              )}
            </h2>
            {page !== 1 && (
              <div className="filters">
                <button data-editor onClick={() => home(4)}>
                  {t("Activity editor", "实验编辑器")}
                </button>
                <label className="search">
                  <Search />
                  <input
                    type="search"
                    aria-label={t("Search", "搜索")}
                    placeholder={t("Search experiments…", "搜索实验…")}
                    value={query}
                    onChange={(e) => Q(e.target.value)}
                  />
                </label>
                <label className="difficulty">
                  <SlidersHorizontal />
                  <select
                    aria-label={t("Difficulty", "难度")}
                    value={level}
                    onChange={(e) => F(+e.target.value)}
                  >
                    <option value={-1}>{t("All levels", "全部难度")}</option>
                    {levels.map((l, i) => (
                      <option key={i} value={i}>
                        {l[lang]}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            )}
          </div>
          {page === 1 ? (
            <>
              <section className="restore">
                <button
                  disabled={loadState === "reading"}
                  onClick={() => importing.current?.click()}
                >
                  <FolderOpen />
                  {loadState === "reading"
                    ? t("Checking measurements…", "正在复核数据…")
                    : t("Open JSON snapshot", "打开 JSON 存档")}
                </button>
                <input
                  hidden
                  type="file"
                  ref={importing}
                  accept="application/json,.json"
                  onChange={async (e) => {
                    const source = e.target.files?.[0];
                    e.target.value = "";
                    if (!source) return;
                    showImport("reading");
                    try {
                      const data = await readSnapshot(source);
                      if (!importing.current) return;
                      showImport("idle");
                      open(data.run.id, data);
                    } catch {
                      showImport("error");
                    }
                  }}
                />
                <small>
                  {t(
                    "12 MiB max. Replays measurements locally. Save to keep a copy.",
                    "上限 12 MiB，在本机重算核对。打开后点保存可保留副本。",
                  )}
                </small>
              </section>
              {loadState === "error" && (
                <p role="alert">
                  {t(
                    "Cannot restore this file. Check the format, data and replay limits.",
                    "无法恢复，请检查文件格式、数据或重算限制。",
                  )}
                </p>
              )}
              {error && t("Storage unavailable", "存储不可用")}
              {!files.length && (
                <div className="empty">
                  {t(
                    "Save an experiment in the lab to resume it here.",
                    "在工作台保存实验后，可在此继续。",
                  )}
                </div>
              )}
              {files.map((v) => (
                <div className="panel saved" key={v.date}>
                  <button className="plain" onClick={() => open(v.run.id, v)}>
                    {name(v)} · {new Date(v.date).toLocaleString()} ·{" "}
                    {v.run.s.t.toFixed(2)} s <ArrowRight />
                  </button>
                  <button
                    aria-label={t("Delete", "删除")}
                    onClick={async () => {
                      if (
                        confirm(
                          t(
                            "Delete this saved experiment?",
                            "确认删除此存档？",
                          ),
                        )
                      )
                        try {
                          await remove(v.date);
                          A(await list());
                        } catch {
                          E(true);
                        }
                    }}
                  >
                    <Trash2 />
                  </button>
                </div>
              ))}
            </>
          ) : (
            <>
              <div className="chips">
                {topics.map((a, i) => {
                  const Icon = icons[i];
                  return (
                    <button
                      key={i}
                      aria-pressed={i === topic}
                      onClick={() => T(i)}
                    >
                      <Icon />
                      {a[lang]}
                    </button>
                  );
                })}
                <button
                  className="plain history"
                  onClick={() => home(page === 3 ? 0 : 3)}
                >
                  <History />
                  {page === 3 ? labels[0] : labels[3]}
                </button>
              </div>
              <div className="cards">
                {cards.map((i) => {
                  const c = catalog[i],
                    star = stars.includes(i);
                  return (
                    <article key={i}>
                      <button className="plain tile" onClick={() => open(i)}>
                        <div className={"picture " + i}>
                          <Art id={i} />
                          <span className="code">{c.code}</span>
                        </div>
                        <div className="caption">
                          <h3>
                            {c.name[lang]}
                            {lang === 1 && <span>{c.name[0]}</span>}
                          </h3>
                          <div className="meta">
                            <span>{topics[c.topic][lang]}</span>
                            <i /> {levels[c.level][lang]}
                            <Clock3 />
                            {c.time} min
                          </div>
                        </div>
                      </button>
                      <button
                        className="star plain"
                        aria-pressed={star}
                        aria-label={labels[2] + " " + c.name[lang]}
                        onClick={() =>
                          S(star ? stars.filter((x) => x !== i) : [...stars, i])
                        }
                      >
                        <Bookmark fill={star ? "currentColor" : "none"} />
                      </button>
                    </article>
                  );
                })}
              </div>
              {!cards.length && (
                <div className="empty">
                  {topic && !ids.some((item) => catalog[item].topic === topic)
                    ? t(
                        "This topic is on the roadmap. No labs available yet.",
                        "该学科仍在规划中，暂无可用实验。",
                      )
                    : t("No matching experiments", "暂无匹配的实验")}
                  <button onClick={() => home(0)}>
                    {t("All experiments", "查看全部实验")}
                  </button>
                </div>
              )}
            </>
          )}
          <footer>
            Physics Atlas · Explore Physics. Experiment Freely.
            <button
              className="plain"
              onClick={() => dialog.current?.showModal()}
            >
              <CircleHelp />
              {settings}
            </button>
          </footer>
        </main>
      )}
      <dialog ref={dialog}>
        <div className="head">
          <h2>{settings}</h2>
          <button
            className="plain"
            aria-label={t("Close", "关闭")}
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
        </div>
        {[
          [t("Dark mode", "深色模式"), dark, D],
          [t("Large text", "放大文字"), big, B],
          [t("Reduce motion", "减少动态效果"), motion, M],
        ].map(([name, val, fn]) => (
          <label className="option" key={String(name)}>
            {String(name)}
            <input
              type="checkbox"
              checked={!!val}
              onChange={() => typeof fn === "function" && fn(!val)}
            />
          </label>
        ))}
        <p>
          {t(
            "Use sliders, number fields or drag the instruments. Changing conditions restarts the run. Capture a reading before a change to keep it. Each tab keeps a recent draft. Separate versions appear here if two tabs edit one draft. Save to keep a separate copy in the notebook.",
            "拖动仪器或使用滑块和数值框。改变参数会重新开始，调整前可手动记录读数。每个标签页暂存一份最近草稿，多页修改同一草稿时分开保留版本，点保存可在实验记录中另存副本。",
          )}
        </p>
        <p>
          {t(
            "Virtual experiments complement practical work. Data stays in this browser. Offline startup requires a complete first cache on HTTPS or localhost.",
            "虚拟实验辅助实物实验学习。数据仅存在此浏览器。首次使用 HTTPS 或 localhost 加载并显示离线就绪后即可断网启动。",
          )}
        </p>
        <p>
          {ready
            ? t("Offline files ready", "离线文件就绪")
            : t("Offline files not verified", "离线文件尚未验证")}
        </p>
        <p>Physics Atlas · {project.version}</p>
        <button
          onClick={() => {
            D(false);
            M(false);
            B(false);
          }}
        >
          {t("Reset display", "恢复显示默认值")}
        </button>
        {partial && (
          <p role="alert">
            {t(
              "Some offline files are missing. Keep this tab online. Clear offline files, close all lab tabs and open again to recache. Your notebook is separate.",
              "缓存有缺失。请联网清除离线缓存，关闭全部工作台标签并重新打开。实验记录单独保留。",
            )}
          </p>
        )}
        {(ready || partial) && (
          <button
            onClick={async () => {
              if (
                !confirm(
                  t(
                    "Remove offline files? Reload online to restore.",
                    "清除离线缓存？需联网刷新以恢复。",
                  ),
                )
              )
                return;
              const reg = await navigator.serviceWorker.getRegistration();
              if (reg) {
                await reg.unregister();
                for (const k of await caches.keys())
                  if (k.startsWith("atlas:" + reg.scope + ":"))
                    await caches.delete(k);
                R(false);
                warnCache(false);
              }
            }}
          >
            {t("Remove offline files", "清除离线缓存")}
          </button>
        )}
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);

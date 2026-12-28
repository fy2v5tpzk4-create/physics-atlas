import { useLocalDraft } from "../core/localDraft";
import { useState, type ReactNode } from "react";
import {
  Flag,
  Download,
  Plus,
  FlaskConical,
  RotateCcw,
  ChartSpline,
} from "lucide-react";
import Lab from "../Lab";
import { Chart } from "../components/Chart";
import { download } from "../core/download";
import { columns } from "../core/run";
import type { Id, Values } from "../core/types";
import { go } from "./routes";
import { classroomCsv } from "./csv";
import { sheet, resolutionFor, label } from "./task";
import {
  type Locale,
  type Book,
  type Entry,
  type Source,
  append,
  createBook,
  readBook,
  lessonKey,
  practice,
  variables,
  graph,
  sig,
  summarize,
  number,
  maxRows,
  hasSample,
  resize,
  row,
} from "./book";

type Props = {
  lang: Locale;
  id: Id;
  slug: string;
  top: ReactNode;
  bench: boolean;
  source?: Source;
  clearSource: () => void;
};
export default function Student({
  lang,
  id,
  slug,
  top,
  bench,
  source,
  clearSource,
}: Props) {
  const t = (en: string, zh: string) => (lang ? zh : en);
  const free = slug.startsWith("work/"),
    assigned = slug === "task",
    manual = slug === "manual",
    circuit = slug === "series" || slug === "parallel";
  const local = useLocalDraft(lessonKey(slug), lang);
  function fresh() {
    if (assigned || manual) return createBook(null);
    const s = free ? sheet(id, lang) : practice(id, lang);
    if (
      source &&
      columns(id).some((m) => m.key === source.xKey) &&
      columns(id).some((m) => m.key === source.yKey) &&
      source.xKey !== source.yKey
    ) {
      s.xKey = source.xKey;
      s.yKey = source.yKey;
      s.resolution = resolutionFor(id, source.yKey);
    }
    return createBook(s, slug === "lens");
  }
  const [{ book: b, blocked }, setBook] = useState(() => {
    try {
      const raw = local.read();
      if (!raw) return { book: fresh(), blocked: false };
      const book = readBook(raw);
      if (
        assigned
          ? !book.task
          : manual
            ? !!book.task
            : book.task?.activity.id !== id
      )
        throw Error();
      return { book, blocked: false };
    } catch {
      return { book: fresh(), blocked: true };
    }
  });
  const [warning, warn] = useState("");
  const [notice, tell] = useState("");
  function save(book: Book) {
    if (blocked) return;
    try {
      local.save(book);
      warn("");
    } catch {
      warn(
        t(
          "Storage unavailable. Export CSV before leaving.",
          "本机存储不可用，请在离开前导出 CSV。",
        ),
      );
    }
    setBook({ book, blocked: false });
    tell("");
  }
  function edit(change: Partial<Book>) {
    save({ ...b, ...change });
  }
  const task =
    assigned || manual ? b.task : free ? sheet(id, lang) : practice(id, lang);
  const [a, d] = variables(b);
  const count = b.rows
    .flatMap((r) => r.cells)
    .filter((c) => c.model !== undefined).length;
  const changed = b.rows.some((r) => r.x || r.cells.some((c) => c.raw));
  function take(rows: Values[]) {
    try {
      save(append(b, rows));
      return "";
    } catch (e) {
      return e instanceof Error && e.message === "full"
        ? t(
            "Table full. Export before resetting.",
            "已达到表格上限。请先导出，再重置。",
          )
        : t(
            "A selected quantity has no finite reading. Check the model conditions or select another quantity.",
            "所选量没有有效读数，请检查实验条件或更换变量。",
          );
    }
  }
  if (blocked || (assigned && !task))
    return (
      <main className="wrap classroom">
        {top}
        <p role="alert">
          {blocked
            ? t(
                "Unable to open this draft. Existing data has been left intact.",
                "无法打开本地草稿，已保留原数据。",
              )
            : t("Open a student task file first.", "请先导入学生任务单。")}
        </p>
        {blocked && (
          <button
            onClick={() => {
              if (
                confirm(
                  t("Delete this unreadable draft?", "确定清除这份异常草稿？"),
                )
              )
                try {
                  local.save(null);
                  setBook({ book: fresh(), blocked: false });
                } catch {
                  warn(t("Storage unavailable", "无法访问存储"));
                }
            }}
          >
            {t("Clear this draft", "清除此草稿")}
          </button>
        )}
        {warning}
      </main>
    );
  if (bench && task)
    return (
      <>
        {warning && <p role="alert">{local.notice || warning}</p>}
        <Lab
          id={task.activity.id}
          lang={lang}
          activity={task.activity}
          starter={false}
          back={() => go(slug)}
          classroom={{
            quantities:
              "X · " +
              label(a, lang) +
              " → Y · " +
              label(d, lang) +
              " · q = " +
              b.q +
              " " +
              d.unit,
            count,
            sample: (v) => take([v]),
          }}
        />
      </>
    );
  const g = graph(b),
    canBar = !["x", "inverseX"].includes(g.my.key);
  const invalid = (s: string) => !!s && !Number.isFinite(number(s));
  function update(i: number, r: Entry) {
    const rows = b.rows.slice();
    rows[i] = r;
    edit({ rows });
  }
  const text = (
    k: "prediction" | "controls" | "conclusion",
    title: string,
    prompt: string,
  ) => (
    <label className="room-note">
      <strong>{title}</strong>
      {prompt}
      <textarea
        data-answer={k}
        rows={2}
        maxLength={1600}
        value={b[k]}
        onChange={(e) => edit({ [k]: e.target.value })}
      />
    </label>
  );
  function dimension(dep: boolean) {
    const name = dep
      ? t("Dependent Y", "因变量 Y")
      : t("Independent X", "自变量 X");
    const index = dep ? 2 : 0,
      m = dep ? d : a;
    const unit = t("Unit", "单位");
    return (
      <div className="room-variable">
        <strong>{name}</strong>
        {manual ? (
          [index, index + 1].map((i) => (
            <input
              key={i}
              data-variable={i}
              aria-label={i === index ? name : name + " " + unit}
              placeholder={i === index ? name : unit}
              maxLength={40}
              value={b.names[i]}
              onChange={(e) => {
                const names: [string, string, string, string] = [...b.names];
                names[i] = e.target.value;
                edit({ names });
              }}
            />
          ))
        ) : free && task ? (
          <select
            data-variable={index}
            aria-label={name}
            value={m.key}
            disabled={changed}
            onChange={(e) => {
              const k = e.target.value;
              edit(
                dep
                  ? { task: { ...task, yKey: k }, q: resolutionFor(id, k) }
                  : { task: { ...task, xKey: k } },
              );
            }}
          >
            {columns(id).map((c) => (
              <option
                key={c.key}
                value={c.key}
                disabled={c.key === (dep ? a : d).key}
              >
                {label(c, lang)}
              </option>
            ))}
          </select>
        ) : (
          <span>{label(m, lang)}</span>
        )}
      </div>
    );
  }
  // Keep the original row number when a flag or singularity omits a point.
  let lastRow = b.rows.length;
  while (
    lastRow &&
    !b.rows[lastRow - 1].x &&
    b.rows[lastRow - 1].cells.every((c) => !c.raw)
  )
    lastRow--;
  const faulty = b.rows.some(
    (r) => invalid(r.x) || r.cells.some((c) => invalid(c.raw)),
  );
  return (
    <main className="wrap classroom">
      {top}
      <section className="room-card">
        <div className="room-row">
          <h2>
            {task?.activity.title ?? t("Manual measurements", "手填实验记录")}
          </h2>
          {circuit && (
            <div className="room-tabs">
              {["series", "parallel"].map((k, i) => (
                <button
                  key={k}
                  data-connection={k}
                  aria-pressed={slug === k}
                  onClick={() => go(k)}
                >
                  {i ? t("Parallel", "并联") : t("Series", "串联")}
                </button>
              ))}
            </div>
          )}
          <small className="room-push">
            {local.notice ? (
              <span role="alert">{local.notice}</span>
            ) : (
              warning || t("Autosave · this browser", "自动保存 · 本机浏览器")
            )}
          </small>
        </div>
        {task && (
          <div className="room-grid">
            {text("prediction", t("Predict", "预测"), task.prediction)}
            {text(
              "controls",
              t("Control variables", "变量控制"),
              task.controls,
            )}
          </div>
        )}
        <div className="room-row room-vars">
          {dimension(false)}
          {dimension(true)}
          {task && (
            <button
              className="primary"
              data-collect
              onClick={() => go(slug + "/bench")}
            >
              <FlaskConical />
              {t("Sample in lab", "去实验台采样")}
            </button>
          )}
        </div>
        {free && (
          <small>
            {t(
              "Choose quantities before entering data. Reset the table to change them.",
              "填写前选择变量。录入后如需换变量，请先导出并重置表格。",
            )}
          </small>
        )}
        {source && (
          <div className="room-row room-inbox">
            {t(
              "Copy model records using the selected X and Y",
              "按所选 X、Y 复制实验台模型记录",
            )}{" "}
            · {source.rows.length}
            <button
              data-accept-source
              onClick={() => {
                const error = take(source.rows);
                if (error) tell(error);
                else clearSource();
              }}
            >
              {t("Append to table", "追加到表格")}
            </button>
            <button onClick={clearSource}>{t("Dismiss", "忽略")}</button>
          </div>
        )}
      </section>
      <div className="room-grid room-work">
        <section className="room-card">
          <div className="room-row">
            <h2>{t("Readings", "测量记录")}</h2>
            <button
              className="room-push"
              data-class-csv
              onClick={() =>
                download(
                  new Blob([classroomCsv({ ...b, task }, lang)], {
                    type: "text/csv;charset=utf-8",
                  }),
                  "atlas-" + (b.task?.activity.id ?? "manual") + ".csv",
                )
              }
            >
              <Download />
              CSV
            </button>
          </div>
          <div className="room-row room-options">
            <label>
              {t("Repeats", "重复次数")}
              <select
                data-repeats
                value={b.repeats}
                onChange={(e) => {
                  const newBook = resize(b, +e.target.value);
                  if (newBook === b)
                    tell(
                      t(
                        "This would drop existing readings.",
                        "减少列数会丢失已有读数，已保留原列。",
                      ),
                    );
                  else save(newBook);
                }}
              >
                {Array.from({ length: 8 }, (_, i) => (
                  <option key={i}>{i + 1}</option>
                ))}
              </select>
            </label>
            <label>
              {t("Sig. figures", "有效数字")}
              <select
                data-digits
                value={b.digits}
                onChange={(e) => edit({ digits: +e.target.value })}
              >
                {Array.from({ length: 7 }, (_, i) => (
                  <option key={i}>{i + 2}</option>
                ))}
              </select>
            </label>
            <label>
              {t("Y resolution", "Y 分辨率")} {d.unit}
              <input
                data-resolution
                type="number"
                min={1e-9}
                max={1e6}
                step="any"
                disabled={hasSample(b)}
                key={b.q}
                defaultValue={b.q}
                onBlur={(e) => {
                  const q = e.target.valueAsNumber;
                  if (q >= 1e-9 && q <= 1e6) edit({ q });
                  else {
                    tell(
                      t(
                        "Resolution must be 10⁻⁹ to 10⁶.",
                        "分辨率需在 10⁻⁹ 至 10⁶ 之间。",
                      ),
                    );
                    e.target.value = String(b.q);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") e.currentTarget.blur();
                }}
              />
            </label>
          </div>
          {notice && <p role="alert">{notice}</p>}
          {faulty && (
            <p role="alert">
              {t(
                "Invalid entries are excluded. Enter numbers with magnitude 10⁻¹⁵ to 10¹⁵, or zero.",
                "已排除无效项。请填写绝对值在 10⁻¹⁵ 至 10¹⁵ 之间的数或零。",
              )}
            </p>
          )}
          <div className="room-scroll" tabIndex={0}>
            <table
              className="room-table"
              aria-label={label(a, lang) + " → " + label(d, lang)}
            >
              <thead>
                <tr>
                  <th>#</th>
                  <th>X {a.unit}</th>
                  {b.rows[0].cells.map((_, j) => (
                    <th key={j}>
                      Y{j + 1} {d.unit}
                    </th>
                  ))}
                  <th>
                    {t("Mean", "均值")} {d.unit}
                  </th>
                  <th>u {d.unit}</th>
                </tr>
              </thead>
              <tbody>
                {b.rows.map((r, i) => {
                  const { mean, u, n } = summarize(r, b.q);
                  return (
                    <tr key={i}>
                      <th scope="row">{i + 1}</th>
                      <td>
                        <input
                          data-x={i}
                          aria-label={"X " + (i + 1)}
                          readOnly={r.conditions !== undefined}
                          aria-invalid={invalid(r.x)}
                          maxLength={40}
                          value={r.x}
                          onChange={(e) =>
                            update(i, { ...r, x: e.target.value })
                          }
                        />
                      </td>
                      {r.cells.map((c, j) => {
                        const name = "Y" + (j + 1) + " · " + (i + 1);
                        function patch(change: Partial<typeof c>) {
                          const cells = r.cells.slice();
                          cells[j] = { ...c, ...change };
                          update(i, { ...r, cells });
                        }
                        return (
                          <td key={j}>
                            <div className="room-cell">
                              <input
                                data-y={i + "-" + j}
                                aria-label={name}
                                aria-invalid={invalid(c.raw)}
                                className={c.flag ? "flagged" : ""}
                                title={
                                  c.model === undefined
                                    ? undefined
                                    : t("Model", "模型值") +
                                      " " +
                                      c.model +
                                      " · " +
                                      c.time +
                                      " s"
                                }
                                readOnly={c.model !== undefined}
                                value={c.raw}
                                maxLength={40}
                                onChange={(e) =>
                                  patch({
                                    raw: e.target.value,
                                    flag: !!e.target.value && c.flag,
                                  })
                                }
                              />
                              <button
                                data-flag={i + "-" + j}
                                aria-pressed={c.flag}
                                aria-label={t("Outlier", "异常值") + " " + name}
                                disabled={!c.raw}
                                onClick={() => patch({ flag: !c.flag })}
                              >
                                <Flag />
                              </button>
                            </div>
                          </td>
                        );
                      })}
                      <td data-mean={i} title={"n = " + n}>
                        {sig(mean, b.digits)}
                      </td>
                      <td>{sig(u, b.digits)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="room-row">
            <button
              disabled={b.rows.length >= maxRows}
              onClick={() => edit({ rows: [...b.rows, row(b.repeats)] })}
            >
              <Plus />
              {t("Add row", "添加行")}
            </button>
            <button
              className="plain room-push"
              onClick={() => {
                if (
                  confirm(
                    t(
                      "Clear entries and notes for this table only?",
                      "清空本表的读数和笔记？",
                    ),
                  )
                ) {
                  save(assigned ? createBook(task) : fresh());
                }
              }}
            >
              <RotateCcw />
              {t("Reset table", "重置本表")}
            </button>
          </div>
          <small>
            {t(
              "Swipe for more columns. Flag to exclude or restore a reading. Samples are read-only. Matching X and conditions share a row.",
              "左右滑动查看更多列。点旗标排除异常值，再点恢复。采样值只读，相同 X 和模型条件的读数归入同一行。",
            )}
          </small>
          <details>
            <summary>
              {t("Resolution & uncertainty", "分辨率与不确定度")}
            </summary>
            <p>
              {t(
                "Model Y is rounded to q before recording. No extra noise is added. Hand entries keep their digits. The CSV retains raw readings, flags and model values. Display precision does not alter fits.",
                "采样时模型 Y 按分辨率 q 舍入，不额外加噪，首次采样后锁定 q。手填保留原数，CSV 保留原始读数、异常标记和模型值。显示精度不影响拟合。",
              )}
            </p>
            <p>
              {t(
                "Bars show ±1 standard uncertainty. For the mean, u² = s²/n + q²/12, with independent repeats, sample SD s and a uniform resolution floor. Single readings use q/√12. Reciprocal bars use u/mean², valid for small relative uncertainty. Zero reciprocals are omitted. X is treated as exact. The fit is unweighted.",
                "误差棒为 ±1 个标准不确定度。均值取 u² = s²/n + q²/12，假设独立重复，s 为样本标准差，均匀分辨率误差保守地不随 n 缩小。单次读数用 q/√12。倒数用 u/均值² 近似，限相对不确定度小的情形，零值不取倒数。X 视为准确，拟合不加权。",
              )}
            </p>
          </details>
        </section>
        <section className="room-card room-plot">
          <div className="room-row">
            <h2>
              <ChartSpline />
              {t("Graph", "数据图")}
            </h2>
            <label className="room-push">
              <input
                data-bars
                type="checkbox"
                checked={b.bars && canBar}
                disabled={!canBar}
                onChange={(e) => edit({ bars: e.target.checked })}
              />
              {t("Error bars", "误差棒")}
            </label>
          </div>
          {!canBar && (
            <small>
              {t(
                "Choose a measured vertical quantity for error bars.",
                "纵轴选测量量后可显示误差棒。",
              )}
            </small>
          )}
          {new Set(b.rows.map((r) => r.conditions).filter(Boolean)).size >
            1 && (
            <p role="alert">
              {t(
                "Other settings vary too. Check controls before interpreting the fit.",
                "其他参数也有变化，解读拟合前请核对控制变量。",
              )}
            </p>
          )}
          {!g.stats?.fit && (
            <small>
              {t(
                "Enter at least two pairs with distinct horizontal values to fit a line.",
                "填写至少两组横坐标不同的有效数据，即可拟合直线。",
              )}
            </small>
          )}
          <Chart
            options={b.options}
            change={(options) => edit({ options })}
            metrics={g.metrics}
            rows={g.rows.slice(0, lastRow)}
            lang={lang}
            frozen={false}
            significantFigures={b.digits}
            uncertaintyKey={b.bars && canBar ? "u" : undefined}
          />
        </section>
      </div>
      <section className="room-card">
        {text(
          "conclusion",
          t("Conclusion", "结论"),
          task?.activity.question ??
            t(
              "Use your data and uncertainties to support your explanation.",
              "引用数据和不确定度解释实验结果。",
            ),
        )}
      </section>
    </main>
  );
}

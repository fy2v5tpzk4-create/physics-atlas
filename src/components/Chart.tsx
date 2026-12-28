import { useId, useEffect, useRef, useMemo, useState } from "react";
import {
  ChartSpline,
  ChartScatter,
  ChevronLeft,
  ChevronRight,
  Download,
  Maximize,
  Minus,
  Plus,
  Pause,
  Play,
} from "lucide-react";
import { percentError, repeatInterval } from "../measurement/noise";
import { symbols, type Comparison } from "../core/groups";
import { describe, envelope, quadratic } from "../core/stats";
import type { ChartOptions } from "../core/run";
import type { Metric, Values } from "../core/types";
import "./chart.css";
import "./chart-touch.css";

type Bounds = [number, number];
type View = { x: Bounds; y: Bounds };

function extent(min: number, max: number): Bounds {
  const pad = Math.max((max - min) * 0.08, Math.abs(min) * 1e-5) || 0.1;
  if (max === min)
    return [
      min - Math.max(0.1, Math.abs(min) * 0.1),
      max + Math.max(0.1, Math.abs(max) * 0.1),
    ];
  return [
    min === 0 && max > 0 ? 0 : min - pad,
    max === 0 && min < 0 ? 0 : max + pad,
  ];
}
function ticks([lo, hi]: Bounds, count: number) {
  const step = (hi - lo) / count;
  const power = 10 ** Math.floor(Math.log10(step));
  const size =
    power * ([1, 2, 2.5, 5, 10].find((x) => power * x >= step) ?? 10);
  const start = Math.ceil(lo / size);
  return Array.from({ length: count + 1 }, (_, i) => (start + i) * size).filter(
    (v) => v <= hi,
  );
}
function format(v: number | null, digits = 5) {
  return v === null ? "—" : String(Number(v.toPrecision(digits)));
}
// A high zoom on readings with a large baseline can otherwise produce
// several different grid lines with the same rounded label.
function tickLabels(range: Bounds, count: number) {
  const values = ticks(range, count);
  for (let digits = 5; ; digits++) {
    const labels = values.map((v) => format(v, digits));
    if (new Set(labels).size === values.length || digits === 15)
      return values.map((v, i) => ({ v, text: labels[i] }));
  }
}
const label = (m: Metric, l: 0 | 1) =>
  m.label[l] + (m.unit ? " (" + m.unit + ")" : "");
function download(chart: SVGSVGElement, labels?: string[]) {
  const svg = chart.cloneNode(true) as SVGSVGElement;
  svg.querySelector("[data-cursor]")?.remove();
  svg.removeAttribute("aria-describedby");
  svg.removeAttribute("tabindex");
  svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  svg.removeAttribute("class");
  const style = getComputedStyle(chart);
  for (const key of ["card", "line", "ink", "muted", "accent"])
    svg.style.setProperty("--" + key, style.getPropertyValue("--" + key));
  if (labels?.length) {
    const width = chart.viewBox.baseVal.width;
    const lines = labels.flatMap(
      (label) =>
        label.match(
          new RegExp(
            ".{1," + Math.max(12, Math.floor((width - 32) / 13)) + "}",
            "gu",
          ),
        ) ?? [],
    );
    const height = 254 + lines.length * 19;
    svg.setAttribute("viewBox", "0 0 " + width + " " + height);
    svg.setAttribute("height", String(height));
    svg.querySelector("rect[fill]")?.setAttribute("height", String(height));
    lines.forEach((line, i) => {
      const node = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "text",
      );
      node.setAttribute("x", "12");
      node.setAttribute("y", String(258 + i * 19));
      node.setAttribute("font-size", "12");
      node.textContent = line;
      svg.append(node);
    });
  }
  const blob = new Blob([new XMLSerializer().serializeToString(svg)], {
    type: "image/svg+xml",
  });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "physics-atlas.svg";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 2000);
}
export function Chart({
  options,
  change,
  frozen,
  toggleFreeze,
  rows,
  comparison,
  metrics,
  lang,
  uncertainty,
  uncertaintyKey,
  significantFigures,
  referenceKey,
}: {
  options: ChartOptions;
  change: (state: ChartOptions) => void;
  frozen: boolean;
  toggleFreeze?: () => void;
  rows: Values[];
  comparison?: Comparison;
  metrics: Metric[];
  lang: 0 | 1;
  uncertainty?: number;
  /** Optional Y standard uncertainty column, in the currently selected Y unit. */
  uncertaintyKey?: string;
  /** Classroom presentation precision. Fits always use the unrounded pairs. */
  significantFigures?: number;
  referenceKey?: string;
}) {
  const t = (en: string, zh: string) => (lang ? zh : en);
  const classroom = significantFigures !== undefined || !!uncertaintyKey;
  const figures =
    significantFigures &&
    Number.isInteger(significantFigures) &&
    significantFigures >= 2 &&
    significantFigures <= 8
      ? significantFigures
      : undefined;
  function display(n: number | null, digits = 5) {
    return figures && n !== null ? n.toPrecision(figures) : format(n, digits);
  }
  const clip = "plot" + useId().replace(/[^\w]/g, "");
  const svg = useRef<SVGSVGElement>(null);
  const [width, setWidth] = useState(620);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setWidth(Math.max(280, Math.floor(entry.contentRect.width))),
    );
    observer.observe(svg.current!);
    return () => observer.disconnect();
  }, []);
  const { xKey, yKey, scatter, fit } = options;
  const mx = metrics.find((m) => m.key === xKey) ?? metrics[0];
  const my = metrics.find((m) => m.key === yKey) ?? metrics[1];
  const [view, setView] = useState<View | null>(null);
  // Retain the actual reading when older samples leave the rolling buffer.
  const [selected, select] = useState<Values | null>(null);
  const drag = useRef<{
    x: number;
    y: number;
    view: View;
    distance?: number;
  } | null>(null);
  const contacts = useRef(new Map<number, { x: number; y: number }>());
  useEffect(() => {
    // Rotation can interrupt a gesture before WebKit delivers pointerup.
    contacts.current.clear();
    drag.current = null;
  }, [width]);
  const data = rows;
  const u =
    uncertainty && Number.isFinite(uncertainty) && uncertainty > 0
      ? uncertainty
      : 0;
  const { points, stats, bounds } = useMemo(() => {
    const points = [];
    let lo = Infinity,
      hi = -Infinity,
      bottom = Infinity,
      top = -Infinity;
    for (const [i, row] of data.entries()) {
      const x = row[mx.key],
        y = row[my.key];
      if (Number.isFinite(x) && Number.isFinite(y)) {
        const value = uncertaintyKey ? row[uncertaintyKey] : u;
        const bar =
          Number.isFinite(value) &&
          value >= 0 &&
          Number.isFinite(y + value) &&
          Number.isFinite(y - value)
            ? value
            : null;
        points.push({ x, y, row, ordinal: i + 1, bar });
        bottom = Math.min(bottom, y - (bar ?? 0));
        top = Math.max(top, y + (bar ?? 0));
        lo = Math.min(lo, x);
        hi = Math.max(hi, x);
      }
    }
    const stats = describe(points);
    const bounds: View = stats
      ? { x: extent(lo, hi), y: extent(bottom, top) }
      : { x: [0, 1], y: [0, 1] };
    return { points, stats, bounds };
  }, [data, mx.key, my.key, u, uncertaintyKey]);
  const curve = useMemo(
    () => (fit && options.quadratic ? quadratic(points) : null),
    [points, fit, options.quadratic],
  );
  const line = fit && !options.quadratic ? stats?.fit : null;
  const active = view ?? bounds;
  const [x0, x1] = active.x,
    [y0, y1] = active.y;
  const yTicks = tickLabels(active.y, 5);
  const left = Math.max(
      72,
      ...yTicks.map(({ text }) => 32 + text.length * 7.5),
    ),
    right = width - 26,
    top = 22,
    bottom = 190;
  let xTicks = tickLabels(
    active.x,
    Math.max(2, Math.floor((right - left) / 95)),
  );
  if (xTicks.length > 1) {
    const gap = ((right - left) * (xTicks[1].v - xTicks[0].v)) / (x1 - x0);
    const space = Math.max(...xTicks.map(({ text }) => 10 + text.length * 7.5));
    if (gap < space)
      xTicks = xTicks.filter((_, i) => i % Math.ceil(space / gap) === 0);
  }
  const px = (v: number) => left + ((right - left) * (v - x0)) / (x1 - x0);
  const py = (v: number) => bottom - ((bottom - top) * (v - y0)) / (y1 - y0);
  const index = selected
    ? points.findIndex((point) => point.row === selected)
    : -1;
  const sample = points[index];
  function stepReading(direction: number) {
    const target =
      index < 0 ? (direction > 0 ? 0 : points.length - 1) : index + direction;
    const point = points[target];
    if (!point) return;
    select(point.row);
    if (!view) return;
    const center = (v: number, [a, b]: Bounds): Bounds =>
      v < a || v > b ? [v - (b - a) / 2, v + (b - a) / 2] : [a, b];
    setView({ x: center(point.x, view.x), y: center(point.y, view.y) });
  }
  // The original data coordinate beneath the gesture midpoint stays under the fingers.
  function transform(
    v: View,
    dx: number,
    dy: number,
    scale = 1,
    fx = 0.5,
    fy = 0.5,
  ) {
    const ratio = ((v.x[1] - v.x[0]) * scale) / (bounds.x[1] - bounds.x[0]);
    if (scale !== 1 && (ratio < 0.001 || ratio > 1000)) return;
    function move([a, b]: Bounds, delta: number, anchor: number): Bounds {
      const start = a + (b - a) * (anchor * (1 - scale) + delta * scale);
      return [start, start + (b - a) * scale];
    }
    const x = move(v.x, dx, fx),
      y = move(v.y, dy, fy);
    if (x[0] < x[1] && y[0] < y[1]) setView({ x, y });
  }
  const zoom = (scale: number) =>
    sample
      ? transform(
          active,
          0,
          0,
          scale,
          (sample.x - x0) / (x1 - x0),
          (sample.y - y0) / (y1 - y0),
        )
      : transform(active, 0, 0, scale);
  function inspect(x: number, y: number) {
    let dist = Infinity,
      nearest = null;
    for (let i = 0; i < points.length; i++) {
      const cx = px(points[i].x),
        cy = py(points[i].y);
      if (cx < left || cx > right || cy < top || cy > bottom) continue;
      const r = (cx - x) ** 2 + (cy - y) ** 2;
      if (r < dist) {
        dist = r;
        nearest = points[i].row;
      }
    }
    select(nearest);
  }
  function gesture() {
    const [a, b] = contacts.current.values();
    if (!a) return null;
    if (!b) return { ...a, view: active };
    return {
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2,
      view: active,
      distance: Math.hypot(a.x - b.x, a.y - b.y),
    };
  }
  function local(e: React.PointerEvent<SVGSVGElement>) {
    const svg = e.currentTarget;
    const point = svg.createSVGPoint();
    point.x = e.clientX;
    point.y = e.clientY;
    const matrix = svg.getScreenCTM();
    if (!matrix) return null;
    const { x, y } = point.matrixTransform(matrix.inverse());
    return Number.isFinite(x) && Number.isFinite(y) ? { x, y } : null;
  }
  function release(e: React.PointerEvent<SVGSVGElement>) {
    if (contacts.current.delete(e.pointerId)) drag.current = gesture();
  }
  // Filter before decimation on time plots so zoom can reveal individual readings.
  const shown = useMemo(() => {
    if (
      view &&
      mx.key === "t" &&
      points.length > width * 2 &&
      points.every((p, i) => !i || p.x >= points[i - 1].x)
    ) {
      const sequence = points.filter(
        (_, i) =>
          (!i || points[i - 1].x <= x1) &&
          (i === points.length - 1 || points[i + 1].x >= x0),
      );
      return envelope(sequence, width);
    }
    return envelope(points, width);
  }, [view, points, width, mx.key, x0, x1]);
  const showPoints =
    scatter ||
    (comparison !== undefined && !comparison.labels.length) ||
    shown.length === 1 ||
    points.length < data.length;
  const traces = useMemo(
    () =>
      comparison?.labels.map((name, n) => {
        const coords = points
          .filter((p) => comparison.index.get(p.row) === n)
          .map((p) => px(p.x).toFixed(2) + " " + py(p.y).toFixed(2));
        const symbol = symbols[n];
        return (
          <g key={n} data-condition={n}>
            <title>{name}</title>
            {!showPoints && coords.length > 1 && (
              <polyline
                points={coords.join(" ")}
                stroke={symbol.color}
                strokeWidth="1.8"
                fill="none"
              />
            )}
            <path
              d={coords.map((c) => "M" + c + symbol.path).join(" ")}
              fill={symbol.color}
            />
          </g>
        );
      }),
    [comparison, points, showPoints, width, x0, x1, y0, y1],
  );
  // Keep path generation out of cursor-only repaints.
  const geometry = useMemo(
    () =>
      shown
        .map(({ x, y }) => {
          const a = px(x).toFixed(2),
            b = py(y).toFixed(2);
          return showPoints
            ? "M" +
                a +
                " " +
                b +
                "m-2.4 0a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0 -4.8 0"
            : a + "," + b;
        })
        .join(" "),
    [showPoints, shown, width, x0, x1, y0, y1],
  );
  const whiskers = useMemo(() => {
    function whisker(x: number, y: number, size: number | null) {
      if (!size) return "";
      const a = px(x).toFixed(2),
        b = py(y - size).toFixed(2),
        c = py(y + size).toFixed(2);
      return `M${a} ${b}V${c}m-3 0h6M${a} ${b}m-3 0h6`;
    }
    // A large uncertainty can belong to a non-extreme Y, so retain each
    // classroom bar even if a dense centre trace has been downsampled.
    if (uncertaintyKey)
      return points.map(({ x, y, bar }) => whisker(x, y, bar)).join("");
    return u ? shown.map(({ x, y }) => whisker(x, y, u)).join("") : "";
  }, [shown, points, uncertaintyKey, u, width, x0, x1, y0, y1]);
  const reference = sample && referenceKey ? sample.row[referenceKey] : NaN;
  const error = sample ? percentError(sample.y, reference, my.unit) : null;
  const interval = useMemo(
    () =>
      referenceKey && stats
        ? repeatInterval(data, referenceKey, stats.n, stats.mean, stats.sd)
        : null,
    [data, referenceKey, stats],
  );
  const axes = [mx, my];
  const trend = curve ?? line;
  const residual = sample && trend ? sample.y - trend.predict(sample.x) : null;
  const barLabel = uncertaintyKey
    ? whiskers
      ? t("±1 standard uncertainty per point", "逐点标准不确定度 ±u")
      : ""
    : u
      ? t("Standard uncertainty", "标准不确定度") +
        " ±" +
        format(u, 4) +
        " " +
        my.unit
      : "";
  const title =
    (classroom
      ? t("Classroom data", "课堂记录图表")
      : t("Chart of simulated data", "模拟数据图表")) +
    (barLabel ? " · " + barLabel : "");
  const slopeUnit = "(" + (my.unit || "1") + ")/(" + (mx.unit || "1") + ")";
  const coefficients = line
    ? t("Slope", "斜率") +
      " " +
      display(line.slope) +
      " " +
      slopeUnit +
      " · " +
      t("Intercept", "截距") +
      " " +
      display(line.intercept) +
      (my.unit ? " " + my.unit : "")
    : curve
      ? "a = " +
        display(curve.curvature) +
        " " +
        slopeUnit +
        "² · b = " +
        display(curve.slope) +
        " " +
        slopeUnit +
        " · c = " +
        display(curve.intercept) +
        (my.unit ? " " + my.unit : "")
      : "";
  const downloadLabels =
    classroom && trend
      ? [
          ...(comparison?.labels ?? []),
          (line
            ? t("Linear fit", "线性拟合")
            : t("Quadratic fit", "二次拟合")) +
            " · " +
            coefficients +
            " · R² = " +
            format(trend.r2),
        ]
      : comparison?.labels;
  return (
    <div className="atlas-chart">
      <div className="chart-tools">
        {axes.map((m, i) => (
          <label key={i}>
            {i ? "Y" : "X"}
            <select
              aria-label={i ? t("Y axis", "纵轴") : t("X axis", "横轴")}
              value={m.key}
              onChange={(e) => {
                const value = e.target.value;
                const swap = value === axes[1 - i].key;
                change({
                  ...options,
                  xKey: i === 0 ? value : swap ? m.key : xKey,
                  yKey: i === 1 ? value : swap ? m.key : yKey,
                });
                setView(null);
                select(null);
              }}
            >
              {metrics.map((metric) => (
                <option key={metric.key} value={metric.key}>
                  {label(metric, lang)}
                </option>
              ))}
            </select>
          </label>
        ))}
        <div className="chart-buttons">
          {(
            [
              [
                scatter ? ChartSpline : ChartScatter,
                scatter
                  ? t("Line chart", "折线图")
                  : t("Scatter plot", "散点图"),
                () => change({ ...options, scatter: !scatter }),
              ],
              [
                frozen ? Play : Pause,
                frozen
                  ? t("Resume chart", "继续更新图表")
                  : t("Freeze chart", "暂停更新图表"),
                toggleFreeze,
              ],
              [Minus, t("Zoom out", "缩小"), () => zoom(1.4)],
              [Plus, t("Zoom in", "放大"), () => zoom(1 / 1.4)],
              [Maximize, t("Fit to data", "显示全部数据"), () => setView(null)],
              [
                Download,
                t("Download SVG", "导出 SVG"),
                () => svg.current && download(svg.current, downloadLabels),
              ],
            ] as const
          ).map(
            ([Icon, name, action], position) =>
              action && (
                <button
                  disabled={
                    (Icon === ChartSpline || Icon === ChartScatter) &&
                    (points.length < data.length ||
                      (!!comparison && !comparison.labels.length))
                  }
                  key={position}
                  className={position === 1 ? "chart-freeze" : undefined}
                  data-held={position === 1 && frozen ? "true" : undefined}
                  type="button"
                  title={name}
                  aria-label={name}
                  onClick={action}
                >
                  <Icon size={16} />
                  {position === 1 &&
                    (frozen
                      ? t("Resume", "继续更新")
                      : t("Freeze", "冻结图表"))}
                </button>
              ),
          )}
        </div>
      </div>
      <svg
        ref={svg}
        width={width}
        height={246}
        viewBox={"0 0 " + width + " 246"}
        className="atlas-plot"
        role="img"
        aria-label={title + " · " + label(my, lang) + " / " + label(mx, lang)}
        aria-describedby={clip + "-help"}
        fontSize={12}
        fontFamily="system-ui,sans-serif"
        fill="var(--muted)"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "+" || e.key === "-")
            zoom(e.key === "+" ? 1 / 1.4 : 1.4);
          else if (e.key === "Home") setView(null);
          else if (e.key === "Escape") select(null);
          else if (e.key.startsWith("Arrow")) {
            const dir = ["ArrowLeft", "ArrowUp"].includes(e.key) ? -1 : 1;
            if (e.shiftKey) {
              select(null);
              transform(
                active,
                e.key === "ArrowLeft" || e.key === "ArrowRight" ? dir * 0.1 : 0,
                e.key === "ArrowUp" || e.key === "ArrowDown" ? -dir * 0.1 : 0,
              );
            } else stepReading(dir);
          } else return;
          e.preventDefault();
        }}
        onPointerDown={(e) => {
          if (contacts.current.size >= 2 || e.button !== 0) return;
          const pt = local(e);
          if (!pt) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          contacts.current.set(e.pointerId, pt);
          drag.current = gesture();
          if (contacts.current.size === 1) inspect(pt.x, pt.y);
          else select(null);
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onLostPointerCapture={release}
        onPointerMove={(e) => {
          const pt = local(e);
          if (!pt) return;
          const d = drag.current;
          if (!d || !contacts.current.has(e.pointerId)) {
            if (!d && e.pointerType === "mouse" && !e.buttons)
              inspect(pt.x, pt.y);
            return;
          }
          contacts.current.set(e.pointerId, pt);
          const now = gesture();
          if (!now) return;
          if (
            !d.distance &&
            Math.hypot(now.x - d.x, now.y - d.y) <=
              (e.pointerType === "touch" ? 10 : 4)
          )
            return;
          const ratio =
            d.distance && now.distance ? d.distance / now.distance : 1;
          transform(
            d.view,
            (d.x - now.x) / (right - left),
            (now.y - d.y) / (bottom - top),
            ratio,
            (d.x - left) / (right - left),
            (bottom - d.y) / (bottom - top),
          );
          select(null);
        }}
      >
        <title>{title}</title>
        <rect width={width} height="246" fill="var(--card)" />
        <defs>
          <clipPath id={clip}>
            <rect
              x={left - 3}
              y={top - 3}
              width={right - left + 6}
              height={bottom - top + 6}
            />
          </clipPath>
        </defs>
        <text
          x={width / 2}
          y={235}
          textAnchor="middle"
          fontSize={Math.min(13, (width - 12) / label(mx, lang).length)}
        >
          {label(mx, lang)}
        </text>
        <text
          transform={"translate(13 106) rotate(-90)"}
          textAnchor="middle"
          fontSize={Math.min(13, (lang ? 207 : 315) / label(my, lang).length)}
        >
          {label(my, lang)}
        </text>
        {xTicks.map(({ v, text }) => (
          <g key={v}>
            <path
              d={"M" + px(v) + " " + top + "V" + bottom}
              stroke={v === 0 ? "var(--muted)" : "var(--line)"}
            />
            <text
              x={Math.min(px(v), width - text.length * 3.8)}
              y={210}
              textAnchor="middle"
            >
              {text}
            </text>
          </g>
        ))}
        {yTicks.map(({ v, text }) => (
          <g key={v}>
            <path
              d={"M" + left + " " + py(v) + "H" + right}
              stroke={v === 0 ? "var(--muted)" : "var(--line)"}
            />
            <text x={left - 7} y={py(v) + 4} textAnchor="end">
              {text}
            </text>
          </g>
        ))}
        {whiskers && (
          <text x={right} y={13} textAnchor="end">
            {barLabel}
          </text>
        )}
        <g clipPath={"url(#" + clip + ")"}>
          {whiskers && (
            <path
              data-error-bars=""
              d={whiskers}
              fill="none"
              stroke="var(--ink)"
              strokeWidth="1.35"
            />
          )}
          {traces?.length ? (
            traces
          ) : showPoints ? (
            <path fill="var(--accent)" d={geometry} />
          ) : (
            <polyline
              points={geometry}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="2.25"
              strokeLinejoin="round"
            />
          )}
          {curve && (
            <polyline
              data-quadratic=""
              fill="none"
              stroke="var(--ink)"
              strokeDasharray="5 4"
              strokeWidth="1.6"
              points={Array.from({ length: 161 }, (_, i) => {
                const x = x0 + ((x1 - x0) * i) / 160;
                return px(x) + "," + py(curve.predict(x));
              }).join(" ")}
            />
          )}
          {line && (
            <line
              x1={left}
              y1={py(line.predict(x0))}
              x2={right}
              y2={py(line.predict(x1))}
              stroke="var(--ink)"
              strokeDasharray="5 4"
              strokeWidth="1.6"
            />
          )}
          {sample && (
            <g data-cursor="">
              <path
                d={`M${left} ${py(sample.y)}H${right} M${px(sample.x)} ${top}V${bottom}`}
                stroke="var(--accent)"
                strokeDasharray="4 4"
              />
              <circle
                cx={px(sample.x)}
                cy={py(sample.y)}
                r={6}
                fill="var(--ink)"
                stroke="var(--card)"
                strokeWidth="2"
              />
            </g>
          )}
        </g>
        {!stats && (
          <text x={(left + right) / 2} y={106} textAnchor="middle">
            {t("No finite pairs", "无有效数据对")}
          </text>
        )}
      </svg>
      {comparison && (
        <div className="series-key">
          {comparison.labels.length
            ? comparison.labels.map((name, i) => (
                <span key={i}>
                  <b style={{ color: symbols[i].color }}>{name[0]}</b>
                  {name.slice(1)}
                </span>
              ))
            : t(
                "More than six conditions. Showing pooled points. Filter to inspect each series.",
                "条件超过六组，合并显示散点。请筛选单组查看。",
              )}
        </div>
      )}
      <div className="chart-info chart-reader">
        <span>
          {frozen ? t("Frozen · ", "已暂停 · ") : null}
          {view ? t("Manual view · ", "手动视图 · ") : null}n = {points.length}
          {points.length < data.length && " / " + data.length}
        </span>
        <div className="chart-position" aria-live="polite" aria-atomic="true">
          {sample ? (
            <>
              <b>#{sample.ordinal}</b>
              {comparison?.index.has(sample.row) && (
                <span>
                  {comparison.labels[comparison.index.get(sample.row)!]}
                </span>
              )}
              <span>
                X = {display(sample.x, 8)} {mx.unit}
              </span>
              <span>
                Y = {display(sample.y, u ? 15 : 8)} {my.unit}
              </span>
              {uncertaintyKey && (
                <span data-point-uncertainty="">
                  u(Y) = {display(sample.bar, 4)} {my.unit}
                </span>
              )}
              {Number.isFinite(reference) && (
                <>
                  <span>
                    {t("Model", "模型值")} {format(reference, 10)} {my.unit}
                  </span>
                  <span>
                    {t("Percent error", "百分误差")}{" "}
                    {error === null ? "—" : format(error) + "%"}
                  </span>
                </>
              )}
              {residual !== null ? (
                <span>
                  {t("Residual ", "残差 ")}
                  {display(residual)} {my.unit}
                </span>
              ) : null}
            </>
          ) : points.length ? (
            t(
              "Tap to read · Drag to pan · Pinch to zoom",
              "轻点读数 · 拖动平移 · 双指缩放",
            )
          ) : (
            t(
              "Check both axes for missing readings.",
              "请检查两轴对应的读数是否缺失。",
            )
          )}
        </div>
        <div className="chart-step">
          <button
            type="button"
            disabled={!points.length || index === 0}
            aria-label={t("Previous point", "上一个数据点")}
            onClick={() => stepReading(-1)}
          >
            <ChevronLeft />
          </button>
          <button
            type="button"
            disabled={!points.length || index === points.length - 1}
            aria-label={t("Next point", "下一个数据点")}
            onClick={() => stepReading(1)}
          >
            <ChevronRight />
          </button>
        </div>
      </div>
      <span hidden id={clip + "-help"}>
        {t(
          "Arrows move through readings. Shift and arrows pan. Plus and minus zoom. Home fits all data.",
          "方向键逐点读数，Shift 加方向键平移，加减键缩放，Home 显示全部数据。",
        )}
      </span>
      {stats && (
        <details open={classroom || undefined}>
          <summary>{t("Statistics & fitting", "统计与拟合")}</summary>
          <div className="chart-info">
            {t("Y for all finite pairs", "全部有效数据对的纵轴值")} {my.unit}{" "}
            {shown.length < points.length
              ? t("· Display downsampled", "· 绘图已降采样")
              : ""}
          </div>
          <div className="chart-stat">
            {[
              t("Mean", "平均值"),
              t("Min", "最小值"),
              t("Max", "最大值"),
              t("Range", "极差"),
              t("Sample SD", "样本标准差"),
            ].map((label, i) => (
              <span key={label}>
                {label}{" "}
                <b>
                  {display(
                    [stats.mean, stats.min, stats.max, stats.range, stats.sd][
                      i
                    ],
                  )}
                </b>
              </span>
            ))}
          </div>
          {uncertaintyKey && (
            <p>
              {t(
                "Vertical bars show each Y value’s standard uncertainty (±u). The fit gives equal weight to every plotted point.",
                "竖直误差棒表示各纵轴值的标准不确定度（±u）。拟合对每个有效点赋予相同权重。",
              )}
            </p>
          )}
          {referenceKey && !uncertaintyKey && (
            <div className="probe-stats">
              <p>
                {t(
                  "At each point, percent error = 100 × |reading − model| / |model|. Undefined for a zero reference.",
                  "各点的百分误差 = 100 × |读数 − 模型值| / |模型值|。参考值为零时无定义。",
                )}
                {my.unit === "°C" &&
                  t(
                    " Temperatures use kelvin for this ratio.",
                    " 温度比值按开尔文计算。",
                  )}
              </p>
              <p>
                {t(
                  "Bars show ±u for one observation. Sample SD describes spread across records, including any change of conditions.",
                  "误差棒为单次读数的 ±u。样本标准差描述记录间的离散程度，包含实验条件变化的影响。",
                )}
              </p>
              {interval ? (
                <p>
                  <strong>
                    {t(
                      "Approx. 95% CI for the mean reading",
                      "平均读数的近似 95% 置信区间",
                    )}{" "}
                    [{format(interval[0], 10)}, {format(interval[1], 10)}]{" "}
                    {my.unit}
                  </strong>
                  {t(
                    " · Mean ± 1.96 SD/√n. Assumes independent repeats, no selection or overload, and an approximately normal sample mean. Bias remains.",
                    " · 均值 ± 1.96 SD/√n。假定独立重复、未筛选、无超量程且样本均值近似正态。零偏仍在。",
                  )}
                </p>
              ) : (
                <p>
                  {t(
                    "For an approximate 95% interval, take at least 30 independent repeats at identical settings and model value. All pairs must be valid, with nonzero spread.",
                    "要估算 95% 置信区间，请保持设置和模型值不变，独立重复至少 30 次。所有数据对需有效且样本标准差非零。",
                  )}
                </p>
              )}
            </div>
          )}
          <label>
            <input
              type="checkbox"
              checked={fit}
              onChange={(e) => change({ ...options, fit: e.target.checked })}
            />
            {options.quadratic
              ? t(
                  "Quadratic fit · least squares (dashed)",
                  "二次拟合 · 最小二乘法（虚线）",
                )
              : t(
                  "Linear fit · least squares (dashed)",
                  "线性拟合 · 最小二乘法（虚线）",
                )}
          </label>
          {fit && (
            <label>
              {t("Model", "拟合模型")}{" "}
              <select
                data-fit
                value={options.quadratic ? "2" : "1"}
                onChange={(e) =>
                  change({ ...options, quadratic: e.target.value === "2" })
                }
              >
                <option value="1">{t("Linear", "直线")}</option>
                <option value="2">{t("Quadratic", "二次曲线")}</option>
              </select>
            </label>
          )}
          {fit &&
            options.quadratic &&
            (curve ? (
              <p>
                y = ax² + bx + c · R² = {format(curve.r2)}
                <br />
                {coefficients}
                <br />
                {t(
                  "Gradient at x is 2ax + b. Three points alone cannot test the fit.",
                  "横坐标 x 处的斜率为 2ax + b。仅有三个点无法检验拟合质量。",
                )}
              </p>
            ) : (
              <p>
                {t(
                  "Use at least three distinct, well-spaced X values.",
                  "至少需要三个不同且充分分开的横坐标。",
                )}
              </p>
            ))}
          {fit &&
            !options.quadratic &&
            (line ? (
              <p>
                y = {display(line.slope)} x {line.intercept < 0 ? "−" : "+"}{" "}
                {display(Math.abs(line.intercept))} · R² = {format(line.r2)}
                <br />
                <span data-slope={line.slope}>{coefficients}</span>
              </p>
            ) : (
              <p>
                {t(
                  "Choose at least two distinct x values.",
                  "需要至少两个不同的横轴数值。",
                )}
              </p>
            ))}
        </details>
      )}
    </div>
  );
}

import { symbols } from "../core/groups";
import type { Report } from "./model";

// One image for HTML, print and Word. The report fits the whole selected
// series, independent of the current pan and of any visual decimation.
export function reportPlot({
  points,
  pairs,
  scatter,
  seriesCount,
  fit,
  u,
  xLabel,
  yLabel,
}: Report) {
  if (!points.length) return "";
  const canvas = document.createElement("canvas");
  canvas.width = 1800;
  canvas.height = 760;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw Error("Chart unavailable");
  ctx.scale(2, 2);
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, 900, 380);
  let left = Infinity,
    right = -Infinity,
    top = -Infinity,
    bottom = Infinity;
  const include = (v: number) => {
    bottom = Math.min(bottom, v);
    top = Math.max(top, v);
  };
  for (const p of points) {
    left = Math.min(left, p.x);
    right = Math.max(right, p.x);
    include(p.y + (u ?? 0));
    include(p.y - (u ?? 0));
  }
  if (fit) {
    include(fit.predict(left));
    include(fit.predict(right));
    if (
      "curvature" in fit &&
      typeof fit.curvature === "number" &&
      fit.curvature
    ) {
      const turning = -fit.slope / (2 * fit.curvature);
      if (turning > left && turning < right) include(fit.predict(turning));
    }
  }
  function range(min: number, max: number) {
    // A single constant reading needs a human-scale axis. When a signal
    // varies, preserve small excursions even on top of a large offset.
    const pad =
      max === min
        ? Math.abs(max) * 0.1 || 0.1
        : Math.max((max - min) * 0.065, Math.abs(max) * 1e-12);
    return [min - pad, max + pad];
  }
  const [x0, x1] = range(left, right),
    [y0, y1] = range(bottom, top);
  const px = (x: number) => 158 + 680 * ((x - x0) / (x1 - x0));
  const py = (y: number) => 304 - 278 * ((y - y0) / (y1 - y0));
  const draw = (x: number, y: number, x2: number, y2: number) => {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };
  const ticks = (min: number, max: number) => {
    const positions = Array.from(
      { length: 5 },
      (_, i) => min + ((max - min) * i) / 4,
    );
    for (let n = 4; n <= 16; n++) {
      const labels = positions.map((v) => String(+v.toPrecision(n)));
      if (new Set(labels).size === positions.length) return labels;
    }
    return positions.map(String);
  };
  const xs = ticks(x0, x1),
    ys = ticks(y0, y1);
  ctx.font = "16px sans-serif";
  ctx.fillStyle = "#34445d";
  ctx.strokeStyle = "#d4dfea";
  for (let i = 0; i < 5; i++) {
    const x = 158 + (680 * i) / 4,
      y = 304 - (278 * i) / 4;
    draw(x, 26, x, 304);
    draw(158, y, 838, y);
    ctx.textAlign = "center";
    ctx.fillText(xs[i], x, 329, 120);
    ctx.textAlign = "right";
    ctx.fillText(ys[i], 146, y + 5, 108);
  }
  ctx.strokeStyle = "#637591";
  ctx.lineWidth = 1.6;
  draw(158, 26, 158, 304);
  draw(158, 304, 838, 304);
  ctx.font = "bold 18px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(xLabel, 498, 364, 770);
  ctx.save();
  ctx.translate(24, 165);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText(yLabel, 0, 0, 302);
  ctx.restore();
  ctx.lineWidth = 2;
  if (!scatter)
    for (let j = 0; j < Math.max(1, seriesCount); j++) {
      let move = true;
      ctx.beginPath();
      ctx.strokeStyle = seriesCount ? symbols[j].color : "#225ddb";
      for (const p of pairs) {
        if (seriesCount && p.series !== j) continue;
        if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) {
          move = true;
          continue;
        }
        if (move) ctx.moveTo(px(p.x), py(p.y));
        else ctx.lineTo(px(p.x), py(p.y));
        move = false;
      }
      ctx.stroke();
    }
  if (u) {
    ctx.strokeStyle = "#33648b";
    ctx.lineWidth = 1.2;
    for (const p of points) {
      const x = px(p.x),
        a = py(p.y - u),
        b = py(p.y + u);
      draw(x, a, x, b);
      draw(x - 4, a, x + 4, a);
      draw(x - 4, b, x + 4, b);
    }
  }
  const markers = symbols.map((symbol) => new Path2D("M0 0" + symbol.path));
  ctx.fillStyle = "#1655c8";
  for (const p of points) {
    if (p.series !== undefined) {
      ctx.save();
      ctx.translate(px(p.x), py(p.y));
      ctx.fillStyle = symbols[p.series].color;
      ctx.fill(markers[p.series]);
      ctx.restore();
      continue;
    }
    ctx.beginPath();
    ctx.arc(px(p.x), py(p.y), points.length < 90 ? 4 : 1.6, 0, 2 * Math.PI);
    ctx.fill();
  }
  if (fit) {
    ctx.strokeStyle = "#b0441e";
    ctx.lineWidth = 2.5;
    ctx.setLineDash([10, 7]);
    if ("curvature" in fit && typeof fit.curvature === "number") {
      ctx.beginPath();
      ctx.moveTo(px(left), py(fit.predict(left)));
      for (let i = 1; i <= 200; i++) {
        const x = left + ((right - left) * i) / 200;
        ctx.lineTo(px(x), py(fit.predict(x)));
      }
      ctx.stroke();
    } else
      draw(px(left), py(fit.predict(left)), px(right), py(fit.predict(right)));
  }
  const image = canvas.toDataURL("image/png");
  canvas.width = 0;
  canvas.height = 0;
  if (!image.startsWith("data:image/png;base64,"))
    throw Error("Chart export failed");
  return image;
}

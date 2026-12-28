import { checked, field, metric, tick } from "../../engine/shared";
import { refract } from "../optics/models";

const rad = Math.PI / 180;
export const span = 0.16,
  thickness = 0.04; // m
// Launch at the midplane at the left end. A hit exactly on the exit
// corner is counted at the end detector before any further reflection.
export function walls(angle: number) {
  const stride = thickness * Math.tan(angle * rad);
  const hits: number[] = [];
  for (let x = stride / 2; x < span - 1e-12 && hits.length < 24; x += stride)
    hits.push(x);
  return hits;
}
const tir = checked({
  fields: [
    field("angle", "Internal incidence", "内部入射角", "°", 10, 82, 0.1, 45),
    field("core", "Core index", "芯层折射率", "", 1.2, 2, 0.001, 1.5),
    field("outside", "Cladding index", "包层折射率", "", 1, 1.8, 0.001, 1),
    field(
      "parallel",
      "p polarization (off = s)",
      "p 偏振（关为 s）",
      "",
      0,
      1,
      1,
      0,
    ),
    field("input", "Input power", "入射功率", "mW", 1, 20, 0.1, 10),
  ],
  metrics: [
    metric("output", "End power", "末端功率", "mW"),
    metric("leak", "Escaped power", "侧漏功率", "mW"),
    metric("count", "Wall hits", "界面接触次数", ""),
    metric("reflection", "Reflectance per hit", "单次反射率", "%"),
    metric("efficiency", "Power retained", "功率保留率", "%"),
    { ...metric("critical", "Critical angle", "临界角", "°"), optional: true },
    { ...metric("exit", "Refraction angle", "折射角", "°"), optional: true },
    metric("trapped", "TIR (1 = yes)", "全反射（1 = 是）", ""),
  ],
  init: () => ({ t: 0 }),
  step: tick,
  read(_, p) {
    const { critical, angle } = refract(p.core, p.outside, p.angle);
    let R = 1;
    if (angle !== null && angle !== 90) {
      // Fresnel power reflection for a single linear polarization.
      const a = (p.parallel ? p.outside : p.core) * Math.cos(rad * p.angle);
      const b = (p.parallel ? p.core : p.outside) * Math.cos(rad * angle);
      // At Brewster incidence roundoff in sin/asin/cos can leave a
      // spurious reflected ray, counting wall hits after complete exit.
      const amplitude = (a - b) / (a + b);
      R = Math.abs(amplitude) <= 8 * Number.EPSILON ? 0 : amplitude ** 2;
    }
    // Either matched indices or Brewster incidence can give zero reflection.
    const count = R === 0 ? 1 : walls(p.angle).length;
    const retained = R ** count,
      output = p.input * retained;
    return {
      output,
      leak: p.input - output,
      count,
      reflection: 100 * R,
      efficiency: 100 * retained,
      critical: critical ?? NaN,
      exit: angle ?? NaN,
      trapped: Number(angle === null),
    };
  },
});
export const models = { tir };

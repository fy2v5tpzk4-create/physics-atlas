import type { Values } from "../../core/types";
import { checked, field, metric, tick } from "../../engine/shared";

const init = () => ({ t: 0 });
const supply = field(
  "voltage",
  "Supply / precharge",
  "电源或预充电压",
  "V",
  1,
  12,
  0.1,
  6,
);
const current = metric("current", "Current", "电流", "A");

// Thevenin source with a nonzero series resistance, held constant per trial.
const power = checked({
  fields: [
    field("load", "Load R", "负载电阻 R", "Ω", 0.5, 20, 0.1, 3),
    field("internal", "Internal r", "内阻 r", "Ω", 0.5, 10, 0.1, 3),
    field("emf", "Source emf", "电源电动势", "V", 1, 12, 0.1, 6),
  ],
  metrics: [
    metric("energy", "Load energy", "负载消耗电能", "J"),
    metric("power", "Load power", "负载功率", "W"),
    metric("voltage", "Terminal voltage", "端电压", "V"),
    current,
    metric("loss", "Internal heating", "内阻热功率", "W"),
    metric("input", "Source power", "电源总功率", "W"),
    metric("efficiency", "Efficiency", "效率", "%"),
  ],
  init,
  step: tick,
  read(s, p) {
    const current = p.emf / (p.load + p.internal);
    const voltage = current * p.load;
    const power = voltage * current;
    const input = p.emf * current;
    return {
      energy: s.t * power,
      power,
      voltage,
      current,
      loss: p.internal * current ** 2,
      input,
      efficiency: (100 * power) / input,
    };
  },
});

const rc = checked({
  fields: [
    field("resistance", "Resistance", "电阻", "kΩ", 1, 5, 0.1, 1),
    field("capacitance", "Capacitance", "电容", "mF", 0.5, 3, 0.1, 1),
    supply,
    field("discharge", "Discharge", "放电", "", 0, 1, 1, 0),
  ],
  metrics: [
    metric("vc", "Capacitor voltage", "电容器电压", "V"),
    metric("current", "Current into + plate", "流入正极板的电流", "A"),
    metric("tau", "Time constant", "时间常数", "s"),
    metric("charge", "Plate charge", "正极板电荷量", "C"),
    metric("stored", "Stored energy", "储存电能", "J"),
    metric("heat", "Resistor heat", "电阻放热", "J"),
    metric("work", "Source work", "电源做功", "J"),
  ],
  init,
  step: tick,
  read(s, p) {
    const R = p.resistance * 1000,
      C = p.capacitance / 1000,
      tau = R * C;
    const z = -s.t / tau,
      remaining = Math.exp(z);
    const vc = p.voltage * (p.discharge ? remaining : -Math.expm1(z));
    const current = ((p.discharge ? -1 : 1) * p.voltage * remaining) / R;
    const charge = C * vc;
    return {
      vc,
      current,
      tau,
      charge,
      stored: (C * vc ** 2) / 2,
      heat: (-C * p.voltage ** 2 * Math.expm1(2 * z)) / 2,
      work: p.discharge ? 0 : p.voltage * charge,
    };
  },
});

// Horizontal bar, effective poles separated by 80 mm. Use the exterior
// equivalent pole model only. Wire passes through the origin along +z.
// x,y in metres, Bx and By in tesla. Angles positive anticlockwise.
export const halfBar = 0.04;
export function fieldAt(p: Values, x: number, y: number) {
  const sign = p.reverse ? -1 : 1;
  if (p.wire) {
    const k = (sign * 2e-7 * p.current) / (x * x + y * y);
    return { bx: -k * y, by: k * x };
  }
  const right = x - halfBar,
    left = x + halfBar;
  const rn = Math.hypot(right, y) ** -3,
    rs = Math.hypot(left, y) ** -3;
  const k = (sign * 1e-7 * p.moment) / (2 * halfBar);
  return { bx: k * (right * rn - left * rs), by: k * y * (rn - rs) };
}

const magnet = checked({
  fields: [
    field("x", "Probe x", "探针横坐标", "cm", -12, 12, 0.5, 0),
    field("y", "Probe y ↑", "探针纵坐标 ↑", "cm", 2, 8, 0.5, 3),
    field("wire", "Use straight wire", "切换为直导线", "", 0, 1, 1, 0),
    field("reverse", "Reverse polarity", "反向", "", 0, 1, 1, 0),
    field(
      "moment",
      "Bar dipole moment",
      "磁棒磁矩",
      "A·m²",
      0.02,
      0.2,
      0.01,
      0.1,
    ),
    field("current", "Wire current", "导线电流", "A", 0.5, 10, 0.5, 3),
  ],
  metrics: [
    metric("strength", "Field magnitude", "磁感应强度大小", "µT"),
    metric("bx", "Field x", "磁场水平分量", "µT"),
    metric("by", "Field y", "磁场竖直分量", "µT"),
    metric("angle", "Bearing from +x ↺", "从 +x 轴逆时针量角", "°"),
  ],
  init,
  step: tick,
  read(_, p) {
    const { bx, by } = fieldAt(p, p.x / 100, p.y / 100);
    return {
      strength: Math.hypot(bx, by) * 1e6,
      bx: bx * 1e6,
      by: by * 1e6,
      angle: (Math.atan2(by + 0, bx) * 180) / Math.PI,
    };
  },
});

// Approximate mean axial field at the pickup with a smooth localized
// profile. Phi is a per-turn flux. The meter is effectively open circuit.
export const coilArea = 0.001,
  width = 0.1,
  railEnd = 0.24;
const induction = checked({
  fields: [
    field("initial", "Release x", "起始位置 x", "m", -0.2, 0.2, 0.01, -0.1),
    field("speed", "Velocity →", "速度 →", "m/s", -0.15, 0.15, 0.01, 0.05),
    field("field", "Peak field", "峰值磁感应强度", "mT", 5, 40, 1, 20),
    field("turns", "Turns N", "线圈匝数 N", "", 50, 500, 10, 200),
    field("reverse", "Reverse poles", "反转磁极", "", 0, 1, 1, 0),
  ],
  metrics: [
    metric("emf", "Induced emf", "感应电动势", "V"),
    metric("x", "Magnet position", "磁铁位置", "m"),
    metric("b", "Mean axial field", "平均轴向磁场", "T"),
    metric("flux", "Flux per turn", "每匝磁通量", "Wb"),
    metric("linkage", "Flux linkage", "磁通链", "Wb·turn"),
  ],
  init: () => ({ t: 0, done: 0 }),
  step(s, p, h) {
    const end =
      p.speed === 0
        ? Infinity
        : (Math.sign(p.speed) * railEnd - p.initial) / p.speed;
    const t = s.t + h >= end - 1e-12 ? end : s.t + h;
    return { t, done: Number(t === end) };
  },
  read(s, p) {
    const pos = p.initial + s.t * p.speed;
    const x = Math.abs(pos) < 1e-12 ? 0 : pos;
    const u = x / width;
    const b = ((p.reverse ? -1 : 1) * p.field * 1e-3) / (1 + u * u) ** 1.5;
    const flux = b * coilArea,
      linkage = p.turns * flux;
    return {
      emf: (3 * linkage * p.speed * u) / (width * (1 + u * u)),
      x,
      b,
      flux,
      linkage,
    };
  },
});

export const models = { power, rc, magnet, induction };

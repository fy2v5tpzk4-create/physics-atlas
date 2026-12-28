import { models as builder } from "../modules/builder/models";
import { models as energy } from "../modules/energy/models";
import { models as electromagnetism } from "../modules/electromagnetism/models";
import { models as thermal } from "../modules/thermal/models";
import { models as dynamics } from "../modules/dynamics/models";
import { models as waves } from "../modules/waves/models";
import { models as lightguide } from "../modules/lightguide/models";
import { models as optics } from "../modules/optics/models";
import { models as circuits } from "../modules/circuits/models";
import { models as fluids } from "../modules/fluids/models";
import { models as mechanics } from "../modules/mechanics/models";
import type { Model, Values, Id } from "../core/types";
import { checked, field, metric, gravity, tick } from "./shared";
const kinetic = metric("kinetic", "Kinetic energy", "动能", "J");
const potential = metric("potential", "Potential energy", "重力势能", "J");
const velocity = metric("velocity", "Velocity ↓", "速度 ↓", "m/s");
const deg = Math.PI / 180;
const limit = 0.4;
// Exact equality on the classroom decimal grid can land one ulp above 0.4.
const exceedsSpringLimit = (p: Values) =>
  (2 * p.mass * p.gravity) / p.k > limit * (1 + 8 * Number.EPSILON);

// The API accepts up to 1/30 s, but at the upper drag limit one such
// step spans more than the initial deceleration time v/|a|. Cap RK4
// substeps at the existing 240 Hz replay interval.
function integrate(
  q: number,
  v: number,
  dt: number,
  a: (q: number, v: number) => number,
  steps = Math.ceil(dt * 240),
) {
  const h = dt / steps;
  for (let i = 0; i < steps; i++) {
    const a1 = a(q, v);
    const v2 = v + (h * a1) / 2,
      a2 = a(q + (h * v) / 2, v2);
    const v3 = v + (h * a2) / 2,
      a3 = a(q + (h * v2) / 2, v3);
    const v4 = v + h * a3,
      a4 = a(q + h * v3, v4);
    q += (h * (v + 2 * v2 + 2 * v3 + v4)) / 6;
    v += (h * (a1 + 2 * a2 + 2 * a3 + a4)) / 6;
  }
  return [q, v];
}

// Complete elliptic integral K via arithmetic-geometric mean.
// At zero amplitude, report the limit as the amplitude tends to zero.
function idealPeriod(p: Values) {
  let a = 1,
    b = Math.cos((p.angle * deg) / 2);
  for (let i = 0; i < 6; i++) [a, b] = [(a + b) / 2, Math.sqrt(a * b)];
  return (2 * Math.PI * Math.sqrt(p.length / p.gravity)) / a;
}

const pendulum = checked({
  fields: [
    field("length", "String length", "摆长", "m", 0.25, 2, 0.01, 1),
    field("angle", "Release angle", "初始角度", "°", -85, 85, 1, 30),
    gravity,
    field("damping", "Damping rate", "阻尼系数", "s⁻¹", 0, 2, 0.01, 0),
    field("mass", "Bob mass", "摆球质量", "kg", 0.1, 2, 0.05, 0.5),
  ],
  metrics: [
    metric("angle", "Angle", "摆角", "°"),
    metric("omega", "Angular velocity", "角速度", "rad/s"),
    metric("speed", "Speed", "速率", "m/s"),
    kinetic,
    potential,
    metric("period", "Undamped period", "无阻尼周期", "s"),
  ],
  init: (p) => ({ t: 0, theta: p.angle * deg, omega: 0 }),
  step(s, p, h) {
    const [theta, omega] = integrate(
      s.theta,
      s.omega,
      h,
      (q, v) => (-p.gravity / p.length) * Math.sin(q) - p.damping * v,
    );
    return { t: s.t + h, theta, omega };
  },
  read(s, p) {
    const speed = p.length * Math.abs(s.omega);
    return {
      angle: s.theta / deg,
      omega: s.omega,
      speed,
      kinetic: (p.mass * speed ** 2) / 2,
      potential: p.mass * p.gravity * p.length * 2 * Math.sin(s.theta / 2) ** 2,
      period: idealPeriod(p),
    };
  },
});

const drag = (p: Values, v: number) =>
  (-p.air * p.density * p.cd * p.area * v * Math.abs(v)) / 2;
const fall = checked({
  fields: [
    field("height", "Release height", "初始高度", "m", 1, 100, 0.5, 30),
    field("velocity", "Initial velocity ↓", "初速度 ↓", "m/s", -10, 20, 0.5, 0),
    field("mass", "Mass", "质量", "kg", 0.1, 5, 0.05, 1),
    gravity,
    field("air", "Air drag", "空气阻力", "", 0, 1, 1, 0),
    field("density", "Air density", "空气密度", "kg/m³", 0, 2, 0.005, 1.225),
    field("cd", "Drag coefficient", "阻力系数", "", 0, 2, 0.01, 0.47),
    field("area", "Frontal area", "迎风面积", "m²", 0.001, 0.1, 0.001, 0.01),
  ],
  metrics: [
    metric("displacement", "Displacement ↓", "位移 ↓", "m"),
    velocity,
    metric("acceleration", "Acceleration ↓", "加速度 ↓", "m/s²"),
    metric("drag", "Drag force ↓", "空气阻力 ↓", "N"),
    kinetic,
    potential,
  ],
  init: (p) => ({ t: 0, y: p.height, v: p.velocity, done: 0 }),
  step(s, p, h) {
    // q = −altitude, so positive velocity means down.
    // Keep the subdivision count fixed during impact bisection.
    const steps = Math.ceil(h * 240);
    const advance = (dt: number) =>
      integrate(
        -s.y,
        s.v,
        dt,
        (_, v) => p.gravity + drag(p, v) / p.mass,
        steps,
      );
    const [q, v] = advance(h);
    // Treat a residual altitude below 0.1 nm at the end of a tick as
    // contact. Otherwise exact-grid impacts can emit two nearly equal times.
    if (q < -1e-10) return { t: s.t + h, y: -q, v, done: 0 };
    if (q <= 0) return { t: s.t + h, y: 0, v, done: 1 };
    // Last state is just before impact. Do not include collision impulse.
    let low = 0,
      high = h;
    for (let i = 0; i < 40; i++) {
      const mid = (low + high) / 2;
      if (advance(mid)[0] < 0) low = mid;
      else high = mid;
    }
    return { t: s.t + high, y: 0, v: advance(high)[1], done: 1 };
  },
  read(s, p) {
    const force = drag(p, s.v) + 0; // Canonicalize signed zero for JSON snapshots.
    return {
      displacement: p.height - s.y,
      velocity: s.v,
      acceleration: p.gravity + force / p.mass,
      drag: force,
      kinetic: (p.mass * s.v ** 2) / 2,
      potential: p.mass * p.gravity * s.y,
    };
  },
});

const spring = checked({
  fields: [
    field("k", "Spring constant", "弹簧劲度系数", "N/m", 20, 200, 1, 50),
    field("mass", "Load mass", "悬挂质量", "kg", 0.05, 1, 0.01, 0.5),
    gravity,
  ],
  metrics: [
    metric("extension", "Extension", "伸长量", "m"),
    metric("equilibrium", "Ideal equilibrium", "理想平衡伸长", "m"),
    metric("weight", "Weight", "重力", "N"),
    metric("force", "Spring tension", "弹簧拉力", "N"),
    metric("elastic", "Elastic energy", "弹性势能", "J"),
    velocity,
    metric("period", "Ideal period", "理想周期", "s"),
  ],
  init: () => ({ t: 0, x: 0, v: 0, done: 0 }),
  step(s, p, h) {
    const eq = (p.mass * p.gravity) / p.k,
      w = Math.sqrt(p.k / p.mass);
    const end = exceedsSpringLimit(p)
      ? Math.acos(1 - limit / eq) / w
      : Infinity;
    const t = Math.min(s.t + h, end);
    return {
      t,
      x: t === end ? limit : eq * (1 - Math.cos(w * t)),
      v: eq * w * Math.sin(w * t),
      done: Number(t === end),
    };
  },
  read(s, p) {
    const weight = p.mass * p.gravity;
    return {
      extension: s.x,
      equilibrium: weight / p.k,
      weight,
      force: s.x * p.k,
      elastic: (p.k * s.x ** 2) / 2,
      velocity: s.v,
      period: 2 * Math.PI * Math.sqrt(p.mass / p.k),
    };
  },
  warning: (p) =>
    exceedsSpringLimit(p)
      ? [
          "Stops at 0.4 m. The linear law fails beyond this limit. Period and equilibrium assume an ideal spring.",
          "达到 0.4 m 时停止。超过弹性限度后线性模型失效，周期和平衡伸长仅为理想值。",
        ]
      : undefined,
});

const lever = checked({
  fields: [
    field("left", "Position A", "位置 A", "m", 0, 2, 0.01, 0.4),
    field("mass1", "Mass A", "质量 A", "kg", 0.1, 5, 0.1, 1),
    field("pivot", "Pivot", "支点", "m", 0, 2, 0.01, 1),
    field("right", "Position B", "位置 B", "m", 0, 2, 0.01, 1.6),
    field("mass2", "Mass B", "质量 B", "kg", 0.1, 5, 0.1, 1),
    gravity,
  ],
  metrics: [
    metric("net", "Net moment ↺", "合力矩 ↺", "N·m"),
    metric("cw", "Clockwise", "顺时针力矩", "N·m"),
    metric("ccw", "Anticlockwise", "逆时针力矩", "N·m"),
    metric("reaction", "Support force", "支撑力", "N"),
    metric("balanced", "Balanced (1 = yes)", "平衡（1 = 是）", ""),
  ],
  init: () => ({ t: 0 }),
  step: tick,
  read(_, p) {
    const a = p.mass1 * p.gravity * (p.pivot - p.left),
      b = p.mass2 * p.gravity * (p.pivot - p.right);
    const cw = Math.max(0, -a) + Math.max(0, -b),
      ccw = Math.max(0, a) + Math.max(0, b);
    const balanced = Math.abs(ccw - cw) < 1e-10;
    return {
      net: balanced ? 0 : ccw - cw,
      cw,
      ccw,
      reaction: (p.mass1 + p.mass2) * p.gravity,
      balanced: Number(balanced),
    };
  },
});

const ohm = checked({
  fields: [
    field("voltage", "Source voltage", "电源电压", "V", 0, 12, 0.1, 6),
    field("resistance", "Resistance", "电阻", "Ω", 1, 100, 1, 3),
    field("closed", "Closed switch", "开关闭合", "", 0, 1, 1, 1),
  ],
  metrics: [
    metric("current", "Current", "电流", "A"),
    metric("voltage", "Resistor voltage", "电阻两端电压", "V"),
    metric("resistance", "Resistance", "电阻", "Ω"),
    metric("power", "Power", "电功率", "W"),
    metric("energy", "Energy", "消耗电能", "J"),
  ],
  init: () => ({ t: 0 }),
  step: tick,
  read(s, p) {
    const voltage = p.closed * p.voltage,
      current = voltage / p.resistance,
      power = voltage * current;
    return {
      current,
      voltage,
      resistance: p.resistance,
      power,
      energy: s.t * power,
    };
  },
});

export const models: Record<Id, Model> = {
  ...lightguide,
  ...waves,
  ...dynamics,
  ...thermal,
  ...electromagnetism,
  ...energy,
  ...builder,
  ...optics,
  ...circuits,
  ...fluids,
  ...mechanics,
  pendulum,
  fall,
  spring,
  lever,
  ohm,
};

export { resistors } from "../modules/circuits/models";
export { hydrostatic } from "../modules/fluids/models";
export { refract } from "../modules/optics/models";

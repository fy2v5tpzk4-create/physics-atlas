import type { Values } from "../../core/types";
import { checked, field, metric, gravity, tick } from "../../engine/shared";

// Linear resistance per unit mass = −k v, positive y upwards.
// A and B are successive time integrals of the velocity decay exp(−kt).
export function ballAt(p: Values, t: number) {
  const angle = (p.angle * Math.PI) / 180;
  const ux = p.angle === 90 ? 0 : p.speed * Math.cos(angle);
  const uy = p.speed * Math.sin(angle);
  const k = p.drag,
    z = k * t;
  const A = k === 0 ? t : -Math.expm1(-z) / k;
  const B =
    z < 1e-3
      ? t * t * (0.5 - z * (1 / 6 - z * (1 / 24 - z / 120)))
      : (t - A) / k;
  const decay = Math.exp(-z);
  return {
    x: ux * A,
    height: p.height + uy * A - p.gravity * B,
    vx: ux * decay,
    vy: uy * decay - p.gravity * A,
  };
}

export function flight(p: Values) {
  const uy = p.speed * Math.sin((p.angle * Math.PI) / 180);
  const apexTime =
    p.drag === 0
      ? uy / p.gravity
      : Math.log1p((p.drag * uy) / p.gravity) / p.drag;
  const peak = ballAt(p, apexTime).height;
  // After the apex the ball moves strictly downwards. The root at release
  // height zero must not be confused with landing after a rising launch.
  let low = apexTime,
    high = apexTime + 1;
  if (peak === 0) high = 0;
  else {
    while (ballAt(p, high).height > 0) high = apexTime + 2 * (high - apexTime);
    for (let i = 0; i < 50; i++) {
      const mid = (low + high) / 2;
      if (ballAt(p, mid).height > 0) low = mid;
      else high = mid;
    }
  }
  return { peak, flightTime: high, range: ballAt(p, high).x };
}

const projectile = checked({
  fields: [
    field("speed", "Release speed", "初速率", "m/s", 1, 25, 0.5, 10),
    field("angle", "Release angle", "抛出角度", "°", 0, 90, 1, 45),
    field("height", "Release height", "抛出高度", "m", 0, 5, 0.1, 0),
    gravity,
    field("drag", "Linear drag rate", "线性阻力率", "s⁻¹", 0, 1, 0.05, 0),
    field("reference", "Comparison angle", "对照角度", "°", 0, 90, 1, 30),
  ],
  metrics: [
    metric("height", "Height", "高度", "m"),
    metric("x", "Horizontal travel", "水平位移", "m"),
    metric("vx", "Velocity →", "水平速度 →", "m/s"),
    metric("vy", "Velocity ↑", "竖直速度 ↑", "m/s"),
    metric("peak", "Predicted peak", "预计最大高度", "m"),
    metric("flightTime", "Predicted flight time", "预计飞行时间", "s"),
    metric("range", "Predicted range", "预计水平射程", "m"),
    metric("comparison", "Vacuum reference range", "真空对照射程", "m"),
  ],
  init(p) {
    const result = flight(p);
    return {
      t: 0,
      ...result,
      comparison: flight({ ...p, angle: p.reference, drag: 0 }).range,
      done: Number(result.flightTime === 0),
    };
  },
  step(s, _p, h) {
    const done = s.t + h >= s.flightTime - 1e-12;
    return { ...s, t: done ? s.flightTime : s.t + h, done: Number(done) };
  },
  read(s, p) {
    const b = ballAt(p, s.t);
    return {
      ...b,
      height: s.done ? 0 : b.height,
      peak: s.peak,
      flightTime: s.flightTime,
      range: s.range,
      comparison: s.comparison,
    };
  },
});

// A force-controlled cart with the same friction bound when static and moving.
// Starting from rest with constant forces precludes reversal in this trial.
function cartForces(p: Values) {
  const friction =
    -Math.sign(p.pull) * Math.min(Math.abs(p.pull), p.resistance) + 0;
  const net = p.pull + friction;
  return { friction, net, acceleration: net / p.mass };
}
const newton = checked({
  fields: [
    field("mass", "Loaded mass", "小车总质量", "kg", 0.5, 3, 0.25, 1),
    field("pull", "Sensor force →", "传感器示数 →", "N", -10, 10, 0.1, 5),
    field("resistance", "Friction limit", "摩擦力上限", "N", 0, 5, 0.1, 1),
  ],
  metrics: [
    metric("velocity", "Velocity →", "速度 →", "m/s"),
    metric("acceleration", "Acceleration →", "加速度 →", "m/s²"),
    metric("net", "Net force →", "合力 →", "N"),
    metric("friction", "Friction →", "摩擦力 →", "N"),
    metric("position", "Displacement →", "位移 →", "m"),
    metric("inverseMass", "Inverse mass", "质量倒数", "kg⁻¹"),
    metric("work", "Net work", "合力做功", "J"),
  ],
  init: () => ({ t: 0, done: 0 }),
  step(s, p, h) {
    const a = cartForces(p).acceleration;
    const end = a === 0 ? Infinity : Math.sqrt(4 / Math.abs(a));
    const t = s.t + h >= end - 1e-12 ? end : s.t + h;
    return { t, done: Number(t === end) };
  },
  read(s, p) {
    const forces = cartForces(p);
    const velocity = forces.acceleration * s.t,
      position = (velocity * s.t) / 2;
    return {
      ...forces,
      velocity,
      position,
      inverseMass: 1 / p.mass,
      work: forces.net * position,
    };
  },
});

const hydraulic = checked({
  fields: [
    field("small", "Input area A₁", "输入活塞面积 A₁", "cm²", 1, 10, 0.5, 5),
    field("large", "Output area A₂", "输出活塞面积 A₂", "cm²", 10, 40, 1, 20),
    field("force", "Input force", "输入力", "N", 0, 100, 1, 20),
    field("stroke", "Input travel ↓", "输入位移 ↓", "cm", 0, 10, 0.1, 8),
  ],
  metrics: [
    metric("output", "Output force ↑", "输出力 ↑", "N"),
    metric("pressure", "Gauge pressure", "表压", "Pa"),
    metric("lift", "Output travel ↑", "输出位移 ↑", "cm"),
    metric("gain", "Area ratio A₂/A₁", "面积比 A₂/A₁", ""),
    metric("displaced", "Transferred volume", "转移液体体积", "mL"),
    metric("workIn", "Input work", "输入功", "J"),
    metric("workOut", "Output work", "输出功", "J"),
  ],
  init: () => ({ t: 0 }),
  step: tick,
  read(_, p) {
    const a = p.small * 1e-4,
      b = p.large * 1e-4,
      x = p.stroke * 1e-2;
    const pressure = p.force / a,
      output = pressure * b,
      volume = a * x,
      y = volume / b;
    return {
      output,
      pressure,
      lift: y * 100,
      gain: b / a,
      displaced: volume * 1e6,
      workIn: p.force * x,
      workOut: output * y,
    };
  },
});
export const models = { projectile, newton, hydraulic };

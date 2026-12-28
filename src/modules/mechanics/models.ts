import type { Values } from "../../core/types";
import { checked, field, metric, gravity } from "../../engine/shared";

// The plane is fixed during each release. Positive is downhill.
function components(p: Values) {
  const angle = (p.angle * Math.PI) / 180;
  const normal = p.mass * p.gravity * Math.cos(angle);
  const drive = p.mass * p.gravity * Math.sin(angle) + p.force;
  const threshold = p.mu * normal;
  const kineticMu = p.mu * p.ratio;
  const sliding = Math.abs(drive) > threshold + 1e-12;
  const friction = sliding ? -Math.sign(drive) * kineticMu * normal : -drive;
  return {
    normal,
    threshold,
    kineticMu,
    sliding: Number(sliding),
    friction,
    acceleration: (drive + friction) / p.mass,
  };
}

const incline = checked({
  fields: [
    field("angle", "Slope angle", "斜面倾角", "°", 0, 45, 0.5, 30),
    field("mass", "Mass", "质量", "kg", 0.5, 5, 0.1, 1),
    field("mu", "Static μₛ", "静摩擦系数 μₛ", "", 0, 1, 0.01, 0.4),
    field(
      "ratio",
      "Kinetic ratio μₖ/μₛ",
      "动静摩擦系数比 μₖ/μₛ",
      "",
      0,
      1,
      0.01,
      0.75,
    ),
    field("force", "Applied force ↘", "外力（下坡为正）", "N", -30, 30, 0.1, 0),
    gravity,
  ],
  metrics: [
    metric("velocity", "Velocity ↘", "速度 ↘", "m/s"),
    metric("acceleration", "Acceleration ↘", "加速度 ↘", "m/s²"),
    metric("displacement", "Displacement ↘", "位移 ↘", "m"),
    metric("friction", "Friction ↘", "摩擦力 ↘", "N"),
    metric("normal", "Normal force", "支持力", "N"),
    metric("kineticMu", "Kinetic μₖ", "动摩擦系数 μₖ", ""),
    metric("threshold", "Static limit", "最大静摩擦力", "N"),
    metric("heat", "Dissipated energy", "耗散能量", "J"),
    metric("sliding", "Sliding (1 = yes)", "滑动趋势（1 = 是）", ""),
    metric("kinetic", "Kinetic energy", "动能", "J"),
  ],
  init: () => ({ t: 0, done: 0 }),
  step(s, p, h) {
    const a = components(p).acceleration;
    const end = a === 0 ? Infinity : Math.sqrt(8 / Math.abs(a));
    const t = s.t + h >= end - 1e-12 ? end : s.t + h;
    return { t, done: Number(t === end) };
  },
  read(s, p) {
    const forces = components(p);
    const velocity = forces.acceleration * s.t;
    const displacement = (velocity * s.t) / 2;
    return {
      ...forces,
      velocity,
      displacement,
      heat: Math.abs(forces.friction * displacement),
      kinetic: (p.mass * velocity ** 2) / 2,
    };
  },
});

// Both carts are 1 m long. Stop at first rail end (or the 12 s observation limit).
function railTime(x: number, v: number) {
  return v === 0 ? Infinity : (Math.sign(v) * 4.5 - x) / v;
}

function trajectory(p: Values) {
  const a = p.velocity1,
    b = p.velocity2,
    closing = a - b;
  const initialMomentum = p.mass1 * a + p.mass2 * b;
  const initialEnergy = (p.mass1 * a ** 2 + p.mass2 * b ** 2) / 2;
  const firstEnd = Math.min(12, railTime(-1.5, a), railTime(1.5, b));
  const contact = closing > 0 ? 2 / closing : Infinity;
  if (contact > firstEnd + 1e-12) {
    return {
      end: firstEnd,
      contact: Infinity,
      initialMomentum,
      initialEnergy,
      afterA: a,
      afterB: b,
    };
  }
  const centreVelocity = initialMomentum / (p.mass1 + p.mass2);
  const separation = p.restitution * closing;
  const afterA = centreVelocity - (p.mass2 * separation) / (p.mass1 + p.mass2);
  const afterB = centreVelocity + (p.mass1 * separation) / (p.mass1 + p.mass2);
  const remaining = Math.min(
    railTime(-1.5 + a * contact, afterA),
    railTime(1.5 + b * contact, afterB),
  );
  const end = Math.min(12, contact + Math.max(0, remaining));
  return { end, contact, initialMomentum, initialEnergy, afterA, afterB };
}

const collision = checked({
  fields: [
    field("mass1", "Mass A", "小车 A 质量", "kg", 0.5, 5, 0.1, 1),
    field("mass2", "Mass B", "小车 B 质量", "kg", 0.5, 5, 0.1, 1),
    field(
      "velocity1",
      "Initial velocity A",
      "小车 A 初速度",
      "m/s",
      -3,
      3,
      0.1,
      1,
    ),
    field(
      "velocity2",
      "Initial velocity B",
      "小车 B 初速度",
      "m/s",
      -3,
      3,
      0.1,
      -1,
    ),
    field("restitution", "Restitution e", "恢复系数 e", "", 0, 1, 0.01, 1),
  ],
  metrics: [
    metric("v1", "Velocity A", "小车 A 速度", "m/s"),
    metric("v2", "Velocity B", "小车 B 速度", "m/s"),
    metric("momentum", "Total momentum", "总动量", "kg·m/s"),
    metric("kinetic", "Total kinetic energy", "总动能", "J"),
    metric("loss", "Kinetic energy lost", "动能损失", "J"),
    metric("initialMomentum", "Initial momentum", "初始总动量", "kg·m/s"),
    metric("initialEnergy", "Initial kinetic energy", "初始总动能", "J"),
    metric("impulse", "Impulse on A", "小车 A 所受冲量", "N·s"),
    metric("hit", "Contact occurred (1 = yes)", "已碰撞（1 = 是）", ""),
    metric("x1", "Position A", "小车 A 位置", "m"),
    metric("x2", "Position B", "小车 B 位置", "m"),
  ],
  init: () => ({ t: 0, done: 0 }),
  step(s, p, h) {
    const { end } = trajectory(p);
    const t = s.t + h >= end - 1e-12 ? end : s.t + h;
    return { t, done: Number(t === end) };
  },
  read(s, p) {
    const { contact, initialMomentum, initialEnergy, afterA, afterB } =
      trajectory(p);
    const hit = s.t >= contact - 1e-12;
    const v1 = hit ? afterA : p.velocity1,
      v2 = hit ? afterB : p.velocity2;
    const first = Math.min(s.t, contact),
      last = s.t - first;
    const x1 = -1.5 + p.velocity1 * first + v1 * last;
    const x2 = 1.5 + p.velocity2 * first + v2 * last;
    const momentum = p.mass1 * v1 + p.mass2 * v2;
    const kinetic = (p.mass1 * v1 ** 2 + p.mass2 * v2 ** 2) / 2;
    const loss = hit
      ? ((1 - p.restitution ** 2) *
          p.mass1 *
          p.mass2 *
          (p.velocity1 - p.velocity2) ** 2) /
        (2 * (p.mass1 + p.mass2))
      : 0;
    return {
      v1,
      v2,
      x1,
      x2,
      momentum,
      kinetic,
      initialMomentum,
      initialEnergy,
      impulse: p.mass1 * (v1 - p.velocity1),
      loss,
      hit: Number(hit),
    };
  },
  warning: (p) =>
    trajectory(p).contact === Infinity
      ? [
          "No contact before the rail end or 12 s.",
          "在到达轨道端点或 12 秒前不会相撞。",
        ]
      : undefined,
});
export const models = { collision, incline };

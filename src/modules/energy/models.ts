import type { Values } from "../../core/types";
import { checked, field, metric, gravity } from "../../engine/shared";

// The point mass starts at the bottom of an inside ring. H is an energy
// equivalent, not the height of a second simulated track.
export function endpoint(head: number) {
  if (head <= 1) return { outcome: 1, angle: Math.acos(1 - head) };
  if (head < 2.5) return { outcome: 2, angle: Math.acos((2 - 2 * head) / 3) };
  return { outcome: 3, angle: Math.PI * 2 };
}
// Integrate theta'' = -g sin(theta) / R independently of the energy
// readout. This allows the learner to check the energy sum at every sample.
function integrate(a: number, w: number, k: number, h: number) {
  const b1 = -k * Math.sin(a);
  const v2 = w + 0.5 * h * b1,
    b2 = -k * Math.sin(a + 0.5 * h * w);
  const v3 = w + 0.5 * h * b2,
    b3 = -k * Math.sin(a + 0.5 * h * v2);
  const v4 = w + h * b3,
    b4 = -k * Math.sin(a + h * v3);
  return {
    a: a + (h / 6) * (w + 2 * (v2 + v3) + v4),
    w: w + (h / 6) * (b1 + 2 * (b2 + b3) + b4),
  };
}
const energy = checked({
  fields: [
    field("head", "Energy height H/R", "等效高度 H/R", "", 0.1, 4, 0.05, 2.5),
    field("radius", "Loop radius", "圆环半径", "m", 0.5, 2, 0.05, 1),
    field("mass", "Bead mass", "小球质量", "kg", 0.1, 2, 0.05, 0.5),
    gravity,
  ],
  metrics: [
    metric("kinetic", "Kinetic energy", "动能", "J"),
    metric("potential", "Gravitational energy", "重力势能", "J"),
    metric("total", "Mechanical energy", "机械能", "J"),
    metric("support", "Normal force", "支持力", "N"),
    metric("speed", "Speed", "速率", "m/s"),
    metric("height", "Height above bottom", "距底端高度", "m"),
    metric("angle", "Travel angle", "转过角度", "°"),
    metric(
      "threshold",
      "Minimum loop speed at base",
      "绕环所需最小初速",
      "m/s",
    ),
  ],
  init(p) {
    return {
      t: 0,
      a: 0,
      w: Math.sqrt((2 * p.gravity * p.head) / p.radius),
      done: 0,
    };
  },
  step(s, p, dt) {
    const k = p.gravity / p.radius;
    const { angle, outcome } = endpoint(p.head);
    const steps = Math.ceil(dt * 480),
      h = dt / steps;
    const ended = (r: { a: number; w: number }) =>
      outcome === 1 ? r.w <= 0 : r.a >= angle;
    let { a, w } = s;
    for (let i = 0; i < steps; i++) {
      const next = integrate(a, w, k, h);
      if (ended(next)) {
        let lo = 0,
          hi = h;
        for (let j = 0; j < 34; j++) {
          const m = (lo + hi) / 2;
          if (ended(integrate(a, w, k, m))) hi = m;
          else lo = m;
        }
        const last = integrate(a, w, k, hi);
        return {
          a: angle,
          w: outcome === 1 ? 0 : last.w,
          t: s.t + i * h + hi,
          done: 1,
        };
      }
      a = next.a;
      w = next.w;
    }
    return { a, w, t: s.t + dt, done: 0 };
  },
  read(s, p) {
    const speed = s.w * p.radius,
      height = p.radius * (1 - Math.cos(s.a));
    const kinetic = (p.mass * speed * speed) / 2,
      potential = p.mass * p.gravity * height;
    const normal = p.mass * (speed ** 2 / p.radius + p.gravity * Math.cos(s.a));
    const support =
      s.done && p.head >= 1 && p.head < 2.5 ? 0 : Math.max(0, normal);
    return {
      kinetic,
      potential,
      total: kinetic + potential,
      support,
      speed,
      height,
      angle: (s.a * 180) / Math.PI,
      threshold: Math.sqrt(5 * p.gravity * p.radius),
    };
  },
});
export const models = { energy };

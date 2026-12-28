import type { Values } from "../../core/types";
import { checked, field, metric, tick } from "../../engine/shared";

const tau = 2 * Math.PI;
const clock = { init: () => ({ t: 0 }), step: tick };
const frequency = field("frequency", "Frequency", "频率", "Hz", 0.5, 3, 0.1, 2);
const probe = field("probe", "Probe position", "探头位置", "m", 0, 4, 0.02, 1);
const displacement = metric(
  "displacement",
  "Probe displacement",
  "探头处位移",
  "m",
);
const period = metric("period", "Period", "周期", "s");

export function offset(p: Values, t: number, x: number) {
  return p.amplitude * Math.cos(tau * (p.frequency * t - x / p.wavelength));
}

const wave = checked({
  ...clock,
  fields: [
    frequency,
    field("wavelength", "Wavelength", "波长", "m", 0.5, 2, 0.05, 1),
    field("amplitude", "Amplitude", "振幅", "m", 0.005, 0.05, 0.005, 0.04),
    probe,
    field("longitudinal", "Longitudinal", "纵波", "", 0, 1, 1, 0),
  ],
  metrics: [
    displacement,
    metric("speed", "Wave speed", "波速", "m/s"),
    period,
    metric("velocity", "Particle velocity", "质点速度", "m/s"),
  ],
  read({ t }, p) {
    return {
      displacement: offset(p, t, p.probe),
      speed: p.frequency * p.wavelength,
      period: 1 / p.frequency,
      velocity:
        -tau *
        p.frequency *
        p.amplitude *
        Math.sin(tau * (p.frequency * t - p.probe / p.wavelength)),
    };
  },
});

// Coherent plane waves meet in a medium with v = 2 m/s.
export function pair(p: Values, t: number, x: number) {
  const phase = tau * p.frequency * (t - x / 2);
  const first = p.a * Math.cos(phase);
  const second = p.b * Math.cos(phase + (p.phase * tau) / 360);
  return { first, second, displacement: first + second };
}
const interference = checked({
  ...clock,
  fields: [
    field("phase", "B phase lead", "B 超前相位", "°", 0, 360, 5, 90),
    field("a", "Amplitude A", "A 振幅", "m", 0, 0.04, 0.001, 0.03),
    field("b", "Amplitude B", "B 振幅", "m", 0, 0.04, 0.001, 0.03),
    frequency,
    probe,
  ],
  metrics: [
    displacement,
    metric("first", "A displacement", "A 位移", "m"),
    metric("second", "B displacement", "B 位移", "m"),
    metric("resultant", "Resultant amplitude", "合振幅", "m"),
    metric("wavelength", "Wavelength", "波长", "m"),
  ],
  read({ t }, p) {
    const d = (p.phase * tau) / 360;
    const resultant =
      p.phase === 180
        ? Math.abs(p.a - p.b)
        : Math.hypot(p.a + p.b * Math.cos(d), p.b * Math.sin(d));
    const result = pair(p, t, p.probe);
    return {
      ...result,
      displacement: resultant === 0 ? 0 : result.displacement,
      resultant,
      wavelength: 2 / p.frequency,
    };
  },
});

// One selected normal mode driven by a force with the same spatial shape.
// The static deflection at an antinode specifies the modal forcing scale.
export const damping = 0.1;
export function shape(p: Values, fraction: number) {
  return Math.sin(Math.PI * (p.mode - 0.5 * p.free) * fraction);
}
const standing = checked({
  ...clock,
  fields: [
    field("drive", "Drive frequency", "驱动频率", "Hz", 0.1, 6, 0.01, 2),
    field("mode", "Mode number", "模态序号", "", 1, 5, 1, 2),
    field("length", "String length", "弦长", "m", 1, 2, 0.05, 1),
    field(
      "forceScale",
      "Static deflection",
      "静态形变幅值",
      "mm",
      0.5,
      4,
      0.1,
      3,
    ),
    field("free", "Free right end", "右端自由", "", 0, 1, 1, 0),
    field("position", "Probe position", "探头相对位置", "%", 0, 100, 1, 25),
  ],
  metrics: [
    displacement,
    metric("natural", "Natural frequency", "固有频率", "Hz"),
    metric("peak", "Response peak", "响应峰值频率", "Hz"),
    metric("wavelength", "Mode wavelength", "模态波长", "m"),
    metric("amplitude", "Antinode amplitude", "波腹振幅", "m"),
    metric("spacing", "Node spacing λ/2", "相邻波节间距 λ/2", "m"),
    metric("modal", "First antinode", "第一波腹位移", "m"),
  ],
  read({ t }, p) {
    if (!Number.isInteger(p.mode)) throw RangeError("mode");
    const wavelength = (2 * p.length) / (p.mode - p.free / 2);
    const natural = 2 / wavelength;
    const ratio = p.drive / natural;
    const lag = Math.atan2(2 * damping * ratio, 1 - ratio ** 2);
    const amplitude =
      (p.forceScale * 0.001) / Math.hypot(1 - ratio ** 2, 2 * damping * ratio);
    const modal = amplitude * Math.cos(tau * p.drive * t - lag);
    return {
      displacement: shape(p, p.position / 100) * modal,
      natural,
      peak: natural * Math.sqrt(1 - 2 * damping ** 2),
      wavelength,
      amplitude,
      spacing: wavelength / 2,
      modal,
    };
  },
});

export function lightAt(p: Values, mm: number) {
  const x = mm * 0.001;
  const sinTheta = x / Math.hypot(x, p.distance);
  const beta = ((Math.PI * (p.width * 1e-3)) / (p.light * 1e-9)) * sinTheta;
  return beta === 0 ? 1 : (Math.sin(beta) / beta) ** 2;
}
const diffraction = checked({
  ...clock,
  fields: [
    field("offset", "Detector offset", "探测器偏移", "mm", -50, 50, 0.1, 0),
    field("light", "Wavelength", "波长", "nm", 450, 700, 5, 500),
    field("width", "Slit width", "缝宽", "mm", 0.05, 0.15, 0.005, 0.1),
    field("distance", "Screen distance", "屏距", "m", 1, 2, 0.05, 1),
  ],
  metrics: [
    metric("intensity", "Relative intensity", "相对光强", ""),
    metric("angle", "Detector angle", "探测角", "°"),
    metric("minimum", "First dark fringe", "第一级暗纹位置", "mm"),
    metric("central", "Central width", "中央亮纹宽度", "mm"),
  ],
  read(_, p) {
    const theta = Math.asin((p.light * 1e-9) / (p.width * 1e-3));
    const minimum = 1000 * p.distance * Math.tan(theta);
    return {
      intensity: lightAt(p, p.offset),
      angle: (Math.atan((p.offset * 0.001) / p.distance) * 360) / tau,
      minimum,
      central: 2 * minimum,
    };
  },
});

export const sound = 340;
const optional = (key: string, en: string, zh: string, unit: string) => ({
  ...metric(key, en, zh, unit),
  optional: true,
});
const doppler = checked({
  ...clock,
  fields: [
    field("source", "Source velocity →", "声源速度 →", "m/s", -60, 60, 1, 40),
    field(
      "observer",
      "Observer velocity →",
      "观察者速度 →",
      "m/s",
      -60,
      60,
      1,
      0,
    ),
    field("tone", "Emission frequency", "发射频率", "Hz", 0.5, 3, 0.1, 1.5),
    field("gap", "Initial separation", "初始间距", "m", 100, 500, 5, 340),
  ],
  metrics: [
    metric("signal", "Received signal", "接收信号", ""),
    optional("received", "Received frequency", "接收频率", "Hz"),
    optional("wavelength", "Local wavelength", "接收侧波长", "m"),
    metric("relative", "Observer minus source", "观察者相对声源位置", "m"),
    metric("xs", "Source position", "声源位置", "m"),
    metric("xo", "Observer position", "观察者位置", "m"),
  ],
  read({ t }, p) {
    const xs = p.source * t,
      xo = p.gap + p.observer * t;
    const raw = p.gap + (p.observer - p.source) * t;
    const relative = Math.abs(raw) < 1e-8 ? 0 : raw;
    const direction = Math.sign(relative);
    const speed = sound - direction * p.source;
    const emission = t - Math.abs(relative) / speed;
    return {
      signal: Math.cos(tau * p.tone * emission),
      received: direction
        ? (p.tone * (sound - direction * p.observer)) / speed
        : NaN,
      wavelength: direction ? speed / p.tone : NaN,
      relative,
      xs,
      xo,
    };
  },
});
export const models = { wave, interference, standing, diffraction, doppler };

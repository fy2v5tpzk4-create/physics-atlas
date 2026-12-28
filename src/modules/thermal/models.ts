import type { Values } from "../../core/types";
import { checked, field, metric, tick } from "../../engine/shared";

const init = () => ({ t: 0 });
const initial = () => ({ t: 0, done: 0 });
const temperature = metric("temperature", "Temperature", "温度", "°C");
const power = metric("power", "Net heating rate", "净吸热功率", "W");
const energy = metric("energy", "Heat supplied", "输入热量", "J");
function until(s: Values, dt: number, end: number) {
  const t = s.t + dt;
  return t >= end - 1e-10 ? { t: end, done: 1 } : { t, done: 0 };
}

// Lumped thermal capacity. The room and block both start at 20 °C.
const specific = (p: Values) => (p.copper ? 385 : 900);
const heat = checked({
  fields: [
    field("mass", "Block mass", "金属块质量", "kg", 0.05, 0.5, 0.01, 0.1),
    field("heater", "Heater", "加热功率", "W", 10, 150, 1, 90),
    field(
      "copper",
      "Copper instead of Al",
      "换用铜块（默认铝）",
      "",
      0,
      1,
      1,
      0,
    ),
    field("loss", "Loss coefficient", "散热系数", "W/K", 0, 2, 0.01, 0),
  ],
  metrics: [
    temperature,
    energy,
    metric("gain", "Energy stored", "内能增加", "J"),
    metric("lost", "Heat lost", "散失热量", "J"),
    power,
    metric("specific", "Specific heat", "比热容", "J/(kg·K)"),
  ],
  init: initial,
  step(s, p, dt) {
    const C = p.mass * specific(p),
      ratio = (75 * p.loss) / p.heater;
    // At equality the equilibrium is approached asymptotically.
    // 75 × 1.64 / 123 rounds just below 1 in binary arithmetic.
    const end = !p.loss
      ? (C * 75) / p.heater
      : ratio >= 1 - 4 * Number.EPSILON
        ? Infinity
        : (-C * Math.log1p(-ratio)) / p.loss;
    return until(s, dt, end);
  },
  read(s, p) {
    const c = specific(p),
      C = c * p.mass,
      energy = p.heater * s.t;
    const gain = p.loss
      ? ((-C * p.heater) / p.loss) * Math.expm1((-p.loss * s.t) / C)
      : energy;
    const rise = gain / C;
    return {
      temperature: 20 + rise,
      energy,
      gain,
      lost: Math.max(0, energy - gain),
      // Avoid subtracting almost equal powers near thermal equilibrium.
      power: p.heater * Math.exp((-p.loss * s.t) / C),
      specific: c,
    };
  },
});

// Compare equal 200 J/K loads with the same exposed area. The jacket
// adds thermal resistance, reducing the effective conductance by 75%.
const cooling = checked({
  fields: [
    field("start", "Initial temperature", "初温", "°C", 45, 95, 1, 80),
    field("room", "Ambient", "室温", "°C", 5, 40, 1, 20),
    field("transfer", "Bare conductance", "裸杯热导", "W/K", 0.5, 10, 0.1, 4),
    field("jacket", "Foam jacket", "加泡沫保温层", "", 0, 1, 1, 0),
  ],
  metrics: [
    temperature,
    metric("other", "Comparison cup", "对照杯温度", "°C"),
    metric("excess", "Above ambient", "高于室温", "K"),
    metric("lossRate", "Heat loss rate", "散热功率", "W"),
    metric("lost", "Heat lost", "散失热量", "J"),
    metric("tau", "Time constant", "时间常数", "s"),
    metric("logRatio", "ln(ΔT / ΔT₀)", "对数温差比", ""),
  ],
  init,
  step: tick,
  read(s, p) {
    const d = p.start - p.room,
      k = p.transfer * (p.jacket ? 0.25 : 1),
      tau = 200 / k;
    const excess = d * Math.exp(-s.t / tau);
    const other =
      p.room + d * Math.exp((-p.transfer * (p.jacket ? 1 : 0.25) * s.t) / 200);
    return {
      temperature: p.room + excess,
      other,
      excess,
      lossRate: k * excess,
      lost: 200 * d * -Math.expm1(-s.t / tau),
      tau,
      logRatio: s.t === 0 ? 0 : -s.t / tau,
    };
  },
});

// Water enthalpy relative to ice at 0 °C at one atmosphere. At constant
// pressure the supplied heat equals ΔH. Treat phase boundaries as sharp.
const fusion = 334000,
  sensible = 4180 * 100,
  vaporization = 2256000;
const total = fusion + sensible + vaporization;
const phase = checked({
  fields: [
    field("mass", "Water mass", "水的总质量", "kg", 0.005, 0.05, 0.001, 0.01),
    field("rate", "Heat transfer rate", "传热功率", "W", 100, 1000, 10, 500),
    field("reverse", "Cool from steam", "从蒸汽开始冷却", "", 0, 1, 1, 0),
  ],
  metrics: [
    temperature,
    energy,
    metric("ice", "Solid mass fraction", "固体质量分数", "%"),
    metric("liquid", "Liquid mass fraction", "液体质量分数", "%"),
    metric("steam", "Vapour mass fraction", "气体质量分数", "%"),
    metric("enthalpy", "Specific enthalpy", "比焓", "kJ/kg"),
  ],
  init: initial,
  step(s, p, dt) {
    return until(s, dt, (total * p.mass) / p.rate);
  },
  read(s, p) {
    const energy = p.rate * s.t * (p.reverse ? -1 : 1);
    let h = Math.max(
      0,
      Math.min(total, (p.reverse ? total : 0) + energy / p.mass),
    );
    for (const boundary of [0, fusion, fusion + sensible, total])
      if (Math.abs(h - boundary) < 1e-5) h = boundary;
    const ice = Math.max(0, 100 * (1 - h / fusion)),
      steam = Math.max(0, (100 * (h - fusion - sensible)) / vaporization);
    const temperature = Math.max(0, Math.min(100, (h - fusion) / 4180));
    return {
      temperature,
      energy,
      ice,
      liquid: 100 - ice - steam,
      steam,
      enthalpy: h / 1000,
    };
  },
});

// Reference gas sample calibrated at 100 kPa, 1 L and 300 K.
const nR = (100000 * 0.001) / 300;
const gas = checked({
  fields: [
    field(
      "temperature",
      "Absolute temperature",
      "绝对温度",
      "K",
      225,
      450,
      1,
      300,
    ),
    field("volume", "Volume setting", "设定体积", "L", 0.5, 2, 0.01, 1),
    field("pressure", "Pressure setting", "设定压强", "kPa", 75, 150, 1, 100),
    field("loaded", "Use pressure setting", "改为指定压强", "", 0, 1, 1, 0),
  ],
  metrics: [
    metric("pressure", "Absolute pressure", "绝对压强", "kPa"),
    metric("volume", "Gas volume", "气体体积", "L"),
    metric("inverse", "1 / volume", "体积倒数", "L⁻¹"),
    metric("pv", "Pressure × volume", "压强 × 体积", "J"),
    metric("ratio", "pV / T", "pV / T", "J/K"),
  ],
  init,
  step: tick,
  read(_, p) {
    const pv = nR * p.temperature;
    const V = p.loaded ? pv / (p.pressure * 1000) : p.volume * 0.001;
    const P = p.loaded ? p.pressure * 1000 : pv / V;
    return {
      pressure: P / 1000,
      volume: V * 1000,
      inverse: 0.001 / V,
      pv: P * V,
      ratio: (P * V) / p.temperature,
    };
  },
  warning: (p) =>
    p.loaded
      ? [
          "Pressure sets the load. Volume is calculated.",
          "指定压强，体积由气体定律计算。",
        ]
      : [
          "Volume fixes the piston. Pressure is calculated.",
          "指定体积，压强由气体定律计算。",
        ],
});

// Exact solution to the 1D heat equation for one decaying spatial mode
// superimposed on the steady gradient. The lateral surface is insulated.
export function profile(p: Values, t: number, fraction: number) {
  const conductivity = p.copper ? 400 : 205;
  const capacity = p.copper ? 3450000 : 2430000;
  const diffusivity = conductivity / capacity;
  const tau = p.length ** 2 / (Math.PI ** 2 * diffusivity);
  const dT = p.hot - p.cold;
  const decay = p.transient ? Math.exp(-t / tau) : 0;
  const temperature =
    p.cold +
    dT * (1 - fraction - (Math.sin(Math.PI * fraction) * decay) / Math.PI);
  const gradient =
    (-dT / p.length) * (1 + Math.cos(Math.PI * fraction) * decay);
  return {
    temperature,
    gradient,
    flow: -conductivity * 1e-4 * gradient,
    conductivity,
    tau,
  };
}
const conduction = checked({
  fields: [
    field("probe", "Probe position", "探头位置", "%", 0, 100, 1, 50),
    field("length", "Rod length", "杆长", "m", 0.05, 0.3, 0.01, 0.1),
    field("hot", "Hot end", "热端温度", "°C", 50, 100, 1, 80),
    field("cold", "Cold end", "冷端温度", "°C", 0, 40, 1, 20),
    field(
      "copper",
      "Copper instead of Al",
      "换用铜杆（默认铝）",
      "",
      0,
      1,
      1,
      0,
    ),
    field("transient", "Transient heating", "瞬态升温", "", 0, 1, 1, 0),
  ],
  metrics: [
    temperature,
    metric("distance", "From hot end", "距热端", "m"),
    metric("gradient", "Local gradient", "局部温度梯度", "K/m"),
    metric("flow", "Local heat rate →", "局部热流率 →", "W"),
    metric("conductivity", "Conductivity", "热导率", "W/(m·K)"),
    metric("tau", "Mode time constant", "模态时间常数", "s"),
  ],
  init,
  step: tick,
  read(s, p) {
    return {
      ...profile(p, s.t, p.probe / 100),
      distance: (p.length * p.probe) / 100,
    };
  },
});
export const models = { heat, cooling, phase, gas, conduction };

import type { Values } from "../../core/types";
import { checked, gravity, tick, field, metric } from "../../engine/shared";

// Public SI kernel. Depth and volume may independently be zero.
export function hydrostatic(
  density: number,
  g: number,
  depth: number,
  volume: number,
) {
  if (![density, g].every((x) => Number.isFinite(x) && x > 0))
    throw new RangeError("density/gravity");
  if (![depth, volume].every((x) => Number.isFinite(x) && x >= 0))
    throw new RangeError("depth/volume");
  return { pressure: density * g * depth, buoyancy: density * g * volume };
}

const liquid = field(
  "density",
  "Liquid density",
  "液体密度",
  "kg/m³",
  600,
  1500,
  5,
  1000,
);
const init = () => ({ t: 0 });
const pressure = checked({
  fields: [
    field("depth", "Probe depth", "探头深度", "m", 0, 3, 0.01, 1),
    liquid,
    gravity,
    field(
      "surface",
      "Surface pressure",
      "液面大气压",
      "Pa",
      70000,
      110000,
      25,
      101325,
    ),
  ],
  metrics: [
    metric("gauge", "Gauge pressure", "表压", "Pa"),
    metric("absolute", "Absolute pressure", "绝对压强", "Pa"),
  ],
  init,
  step: tick,
  read(_, p) {
    const gauge = hydrostatic(p.density, p.gravity, p.depth, 0).pressure;
    return { gauge, absolute: gauge + p.surface };
  },
});

const buoyancy = checked({
  fields: [
    field("mass", "Block mass", "物块质量", "kg", 0.1, 3, 0.01, 1),
    field("volume", "Block volume", "物块体积", "L", 0.25, 2, 0.01, 1),
    liquid,
    gravity,
  ],
  metrics: [
    metric("objectDensity", "Block density", "物块密度", "kg/m³"),
    metric("displaced", "Displaced volume", "排液体积", "L"),
    metric("buoyancy", "Buoyant force ↑", "浮力 ↑", "N"),
    metric("weight", "Weight ↓", "重力 ↓", "N"),
    metric("support", "Mesh reaction ↑", "网架支持力 ↑", "N"),
    metric("fraction", "Submerged", "浸入比例", "%"),
  ],
  init,
  step: tick,
  read(_, p) {
    const volume = p.volume * 0.001,
      weight = p.mass * p.gravity;
    const displaced = Math.min(volume, p.mass / p.density);
    // For floating and neutral blocks use weight directly to avoid a
    // spurious support force from floating-point cancellation.
    const buoyancy =
      p.mass <= p.density * volume + 1e-14
        ? weight
        : hydrostatic(p.density, p.gravity, 0, displaced).buoyancy;
    return {
      objectDensity: p.mass / volume,
      displaced: displaced * 1000,
      buoyancy,
      weight,
      support: Math.max(0, weight - buoyancy),
      fraction: (displaced / volume) * 100,
    };
  },
});

// Quantize the configured decimal instrument units before conversion to SI.
// Inputs are nonnegative and exact ties round to the larger reading.
function quantize(value: number, step: number) {
  return +(Math.round(+(value / step).toFixed(10)) * step).toFixed(10);
}
function measure(p: Values) {
  const reading = quantize(p.mass + p.zero, p.balanceStep);
  const before = quantize(p.initial, p.cylinderStep);
  const after = quantize(p.initial + p.volume, p.cylinderStep);
  const displaced = +(after - before).toFixed(10);
  const mass = (reading - p.zero) * 1e-3,
    volume = displaced * 1e-6;
  const dm = (p.balanceStep * 1e-3) / 2,
    dv = p.cylinderStep * 1e-6;
  return {
    reading,
    before,
    after,
    displaced,
    apparent: (reading * 1e-3) / volume,
    corrected: mass / volume,
    low: (mass - dm) / (volume + dv),
    high: (mass + dm) / (volume - dv),
  };
}
const density = checked({
  fields: [
    field("mass", "Sample mass", "样品质量", "g", 20, 200, 0.1, 54),
    field("volume", "Sample volume", "样品体积", "mL", 10, 45, 0.1, 20),
    field("initial", "Water volume", "初始水量", "mL", 30, 50, 0.1, 50),
    field("zero", "Balance offset", "天平零点偏移", "g", -2, 2, 0.1, 0),
    field(
      "balanceStep",
      "Balance division",
      "天平分度值",
      "g",
      0.1,
      1,
      0.1,
      0.1,
    ),
    field(
      "cylinderStep",
      "Cylinder division",
      "量筒分度值",
      "mL",
      0.5,
      2,
      0.5,
      1,
    ),
  ],
  metrics: [
    metric("reading", "Balance reading", "天平读数", "g"),
    metric("before", "Before immersion", "浸入前", "mL"),
    metric("after", "After immersion", "浸入后", "mL"),
    metric("displaced", "Displaced volume", "排水体积", "mL"),
    metric("apparent", "Raw density", "未校正密度", "kg/m³"),
    metric("corrected", "Corrected density", "校正后密度", "kg/m³"),
    metric("low", "Lower bound", "密度下限", "kg/m³"),
    metric("high", "Upper bound", "密度上限", "kg/m³"),
  ],
  init,
  step: tick,
  read(_, p) {
    return measure(p);
  },
});
export const models = { pressure, buoyancy, density };

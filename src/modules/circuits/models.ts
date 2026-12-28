import type { Metric, Pair, Values } from "../../core/types";
import { checked, field, metric, tick } from "../../engine/shared";

export function resistors(a: number, b: number) {
  if (![a, b].every((v) => Number.isFinite(v) && v > 0))
    throw new RangeError("positive finite resistances required");
  return { series: a + b, parallel: 1 / (1 / a + 1 / b) };
}

const commonFields = [
  field("voltage", "Source voltage", "电源电压", "V", 0, 12, 0.1, 6),
  field("r1", "Resistance R₁", "电阻 R₁", "Ω", 1, 100, 1, 2),
  field("r2", "Resistance R₂", "电阻 R₂", "Ω", 1, 100, 1, 3),
];
const metrics: Metric[] = [
  metric("current", "Source current", "电源电流", "A"),
  { ...metric("resistance", "Equivalent R", "等效电阻", "Ω"), optional: true },
  metric("v1", "Voltage on R₁", "R₁ 两端电压", "V"),
  metric("v2", "Voltage on R₂", "R₂ 两端电压", "V"),
  metric("i1", "Current in R₁", "R₁ 中电流", "A"),
  metric("i2", "Current in R₂", "R₂ 中电流", "A"),
  metric("power", "Power supplied", "电源输出功率", "W"),
  metric("p1", "Power in R₁", "R₁ 消耗功率", "W"),
  metric("p2", "Power in R₂", "R₂ 消耗功率", "W"),
  metric("conductance", "Conductance", "等效电导", "S"),
];
const openMessage: Pair = [
  "Open circuit. The equivalent resistance tends to infinity. The full supply voltage appears across each open switch.",
  "电路开路，等效电阻趋于无穷大。每个断开开关的两端电压等于电源电压。",
];

// Topology determines conductance even at zero applied voltage. For an
// open circuit no finite resistance exists, and the optional cell is blank.
function readings(
  p: Values,
  conductance: number,
  current: number,
  i1: number,
  i2: number,
) {
  const v1 = i1 * p.r1,
    v2 = i2 * p.r2;
  return {
    current,
    conductance,
    resistance: conductance === 0 ? Number.NaN : 1 / conductance,
    i1,
    i2,
    v1,
    v2,
    power: p.voltage * current,
    p1: i1 * v1,
    p2: i2 * v2,
  };
}
const series = checked({
  fields: [
    ...commonFields,
    field("closed", "Closed switch", "开关闭合", "", 0, 1, 1, 1),
  ],
  metrics,
  init: () => ({ t: 0 }),
  step: tick,
  read(_, p) {
    const conductance = p.closed / resistors(p.r1, p.r2).series;
    const current = p.voltage * conductance;
    return readings(p, conductance, current, current, current);
  },
  warning: (p) => (p.closed ? undefined : openMessage),
});
const parallel = checked({
  fields: [
    ...commonFields,
    field("closed1", "S₁ closed", "S₁ 闭合", "", 0, 1, 1, 1),
    field("closed2", "S₂ closed", "S₂ 闭合", "", 0, 1, 1, 1),
  ],
  metrics,
  init: () => ({ t: 0 }),
  step: tick,
  read(_, p) {
    const g1 = p.closed1 / p.r1,
      g2 = p.closed2 / p.r2;
    const i1 = p.voltage * g1,
      i2 = p.voltage * g2;
    return readings(p, g1 + g2, i1 + i2, i1, i2);
  },
  warning: (p) => (p.closed1 || p.closed2 ? undefined : openMessage),
});
export const models = { series, parallel };

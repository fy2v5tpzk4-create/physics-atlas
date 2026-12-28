import type { Id, Metric, Values } from "../core/types";
import { models } from "../engine";

// A probe is an additional measurement of one numeric signal in the
// registered display unit. Never add noise to status flags, sample times,
// or a reading already rounded by the density apparatus.
const signals: Record<Id, string[]> = {
  pendulum: ["angle", "speed", "period"],
  fall: ["velocity", "acceleration", "displacement", "drag"],
  spring: ["weight", "extension", "force", "period"],
  lever: ["net", "cw", "ccw", "reaction"],
  ohm: ["current", "voltage", "power"],
  incline: ["acceleration", "velocity", "displacement", "friction"],
  collision: ["v1", "v2", "x1", "x2", "kinetic"],
  density: ["p.mass", "p.volume"],
  pressure: ["gauge", "absolute"],
  buoyancy: ["buoyancy", "weight", "support", "displaced"],
  series: ["v2", "current", "v1"],
  parallel: ["current", "i1", "i2", "v1"],
  reflection: ["reflected", "separation"],
  refraction: ["transmitted", "critical"],
  lens: ["image", "height", "blur"],
  tir: ["output", "leak", "critical"],
  wave: ["displacement", "speed", "period", "velocity"],
  interference: ["resultant", "displacement", "first", "second", "wavelength"],
  standing: ["amplitude", "displacement", "natural", "wavelength", "spacing"],
  diffraction: ["intensity", "angle", "minimum", "central"],
  doppler: ["received", "wavelength", "relative"],
  projectile: ["range", "height", "flightTime", "vx", "vy"],
  newton: ["acceleration", "velocity", "net", "position"],
  hydraulic: ["lift", "pressure", "output", "displaced"],
  heat: ["temperature", "power"],
  cooling: ["temperature", "other"],
  phase: ["temperature"],
  gas: ["pressure", "volume"],
  conduction: ["temperature", "flow"],
  power: ["power", "voltage", "current", "energy"],
  rc: ["vc", "current"],
  magnet: ["strength", "bx", "by"],
  induction: ["emf", "b"],
  energy: ["speed", "height", "support", "kinetic"],
  builder: ["current", "drop", "branch", "power"],
};

export function probes(id: Id): Metric[] {
  const model = models[id];
  return signals[id].map((key) => {
    if (key.startsWith("p.")) {
      const field = model.fields.find((f) => f.key === key.slice(2))!;
      return { key, label: field.label, unit: field.unit };
    }
    return model.metrics.find((m) => m.key === key)!;
  });
}

export type Instrument = {
  key: string;
  range: number;
  resolution: number;
  zero: number;
  noise: number;
  seed: number;
};

export function defaultInstrument(id: Id, key = signals[id][0]): Instrument {
  const unit = probes(id).find((m) => m.key === key)!.unit;
  const resolution =
    id === "induction" || (id === "rc" && key === "current")
      ? 0.00001
      : id === "lens"
        ? 0.0001
        : unit === "Pa"
          ? 1
          : ["°", "°C", "g", "mL", "Hz", "kPa"].includes(unit)
            ? 0.1
            : ["m", "A", "s", "", "L"].includes(unit)
              ? 0.001
              : 0.01;
  return {
    key,
    range: resolution * 1e6,
    resolution,
    noise: 2 * resolution,
    zero: 0,
    seed: 42,
  };
}

const uint32 = (n: number) => Number.isInteger(n) && n >= 0 && n <= 0xffffffff;
export function validInstrument(i: unknown, id: Id): i is Instrument {
  if (!i || typeof i !== "object" || Array.isArray(i)) return false;
  const { key, range, resolution, zero, noise, seed } = i as Instrument;
  return (
    Object.keys(i).length === 6 &&
    signals[id].includes(key) &&
    [range, resolution, zero, noise].every(Number.isFinite) &&
    uint32(seed) &&
    resolution >= 1e-9 &&
    resolution <= range &&
    range <= 1e9 &&
    range / resolution <= 1e8 &&
    Math.abs(zero) <= range &&
    noise >= 0 &&
    noise <= range
  );
}

// Counter-based generator with the MurmurHash3 32-bit finalizer. Rendering
// and unrecorded previews never advance the sequence. Use the midpoints of
// the 2³² equal-width bins on (−1, 1) to keep the distribution symmetric.
function uniform(seed: number, index: number) {
  let h = seed + Math.imul(index + 1, 0x9e3779b9);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 2 ** 31 + 2 ** -32 - 1;
}

export function measure(i: Instrument, value: number, index: number): number {
  // Decimal endpoints, e.g. 0.1 + 0.2, can exceed the nominal limit by a
  // rounding unit. Four ulps at full scale are < 10⁻⁷ divisions here.
  const limit = i.range * (1 + 4 * Number.EPSILON);
  if (!Number.isFinite(value) || Math.abs(value) > limit || !uint32(index))
    return NaN;
  const signal = value + i.zero + i.noise * uniform(i.seed, index);
  if (Math.abs(signal) > limit) return NaN;
  // Quantize about 0, ties away from zero. Stabilize decimal half ties
  // (e.g. 0.145 / 0.01) before applying integer rounding.
  const ticks = Math.round(+(Math.abs(signal) / i.resolution).toPrecision(15));
  const valueOut = +(ticks * i.resolution).toPrecision(15);
  if (valueOut > i.range) return NaN;
  return valueOut && signal < 0 ? -valueOut : valueOut;
}

// Type B approximation (JCGM 100:2008 §§4.3.7, 5.1.2). The zero offset
// is known and uncorrected, so is not a random contribution to u.
export function uncertainty(i: Instrument): number {
  return Math.hypot(i.noise / Math.sqrt(3), i.resolution / Math.sqrt(12));
}

export function instrumentNote(i: Instrument, lang: 0 | 1): string {
  const u = +uncertainty(i).toPrecision(4);
  return lang
    ? `手动模拟测量 · ${i.key}（本列单位）· 量程 ±${i.range}，零偏 ${i.zero}，均匀噪声 ±${i.noise} (a)，分辨率 ${i.resolution} (q)，种子 ${i.seed}。先加零偏与噪声，再就近舍入。误差棒为 ±1 个标准不确定度 u ≈ ${u}，按独立均匀误差估算，u² = a²/3 + q²/12。已知零偏单列，不计入 u。此估算不代表样本标准差或置信区间。`
    : `Manual simulation · ${i.key} (column units) · range ±${i.range}, offset ${i.zero}, uniform noise ±${i.noise} (a), resolution ${i.resolution} (q), seed ${i.seed}. Offset and noise precede rounding. Bars show ±1 standard uncertainty u ≈ ${u}, assuming independent uniform errors, u² = a²/3 + q²/12. Known bias is separate. This estimate describes neither sample SD nor a confidence interval.`;
}

export function percentError(
  value: number,
  reference: number,
  unit: string,
): number | null {
  const baseline = unit === "°C" ? reference + 273.15 : reference;
  if (!baseline || (unit === "°C" && baseline < 0)) return null;
  const percent = Math.abs((value - reference) / baseline) * 100;
  return Number.isFinite(percent) ? percent : null;
}

// Large-sample interval for the expected reading of an unchanged probe.
// No inference from time sweeps, varying signals or omitted observations.
export function repeatInterval(
  rows: Values[],
  key: string,
  n: number,
  mean: number,
  sd: number | null,
) {
  if (
    n < 30 ||
    n !== rows.length ||
    sd === null ||
    !(sd > 0) ||
    !Number.isFinite(mean + sd)
  )
    return null;
  const target = rows[0][key];
  const controls = Object.keys(rows[0]).filter((k) => k.startsWith("p."));
  if (
    !Number.isFinite(target) ||
    !rows.every(
      (r) => r[key] === target && controls.every((k) => r[k] === rows[0][k]),
    )
  )
    return null;
  const halfWidth = (1.96 * sd) / Math.sqrt(n);
  return [mean - halfWidth, mean + halfWidth];
}

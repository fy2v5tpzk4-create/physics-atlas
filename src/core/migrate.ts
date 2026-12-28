import type { Save } from "./run";
import type { Values } from "./types";
import { models } from "../modules/thermal/models";

// In preview.1, one combination on the C01 grid rounded 75K/P down
// from 1. This caused a spurious terminal sample between clock ticks.
// Allow ONLY that historical instant, with the complete physical reading.
// Cross-engine log1p and expm1 can differ by a few last-place bits.
const close = (a: number, b: number, scale = 1) =>
  Number.isFinite(a) &&
  Number.isFinite(b) &&
  Math.abs(a - b) <= 32 * Number.EPSILON * Math.max(scale, Math.abs(b));

export function legacyHeatSample(p: Values, row: Values): boolean {
  if (p.heater !== 123 || p.loss !== 1.64) return false;
  if (!models.heat.fields.every((f) => row["p." + f.key] === p[f.key]))
    return false;
  const C = p.mass * (p.copper ? 385 : 900);
  const t = (-C * Math.log1p(-((75 * 1.64) / 123))) / 1.64;
  if (!close(row.t, t)) return false;
  const r = models.heat.read({ t: row.t, done: 1 }, p);
  r.power = p.heater - p.loss * (r.gain / C);
  return models.heat.metrics.every(({ key }) =>
    close(row[key], r[key], key === "power" ? p.heater : 1),
  );
}

// Call only after structural validation. Never change a recorded time or
// measurement. Resume from the first complete clock tick after the old stop.
export function migrate(file: Save): Save {
  const { run } = file;
  if (run.id !== "heat" || run.s.done !== 1) return file;
  const terminal = run.rows.at(-1);
  if (
    !terminal ||
    run.s.t !== terminal.t ||
    !legacyHeatSample(run.p, terminal) ||
    run.ticks !== Math.ceil(terminal.t * 240)
  )
    return file;
  // Match replay's accumulated time bit for bit. Direct division creates
  // enough drift to skip a future sample in long runs (at most 2.42M ticks).
  let t = 0;
  for (let i = 0; i < run.ticks; i++) t += 1 / 240;
  return { ...file, run: { ...run, s: { t, done: 0 } } };
}

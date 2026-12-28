import { legacyHeatSample } from "./migrate";
import { decodeSnapshot, type Save } from "./run";
import type { Values } from "./types";
import { models } from "../engine";

export const maxBytes = 12 * 1024 * 1024;
const maxTicks = 3600000;

// Reproduce trajectories from their initial conditions rather than accepting
// arbitrary coordinates, derived measurements, or future event flags.
export function verifySnapshot(text: string): Save {
  if (text.length > maxBytes) throw Error("Size");
  const file = decodeSnapshot(text);
  const { run, marks } = file;
  if (Object.keys(run).length !== 5) throw Error("Schema");
  const model = models[run.id];
  const grouped = new Map<string, { p: Values; observations: Values[] }>();
  function key(p: Values) {
    return model.fields
      .map((f) => {
        const step = (p[f.key] - f.min) / f.step;
        if (Math.abs(step - Math.round(step)) > 1e-6) throw Error("Step");
        return p[f.key];
      })
      .join(",");
  }
  const current = key(run.p);
  grouped.set(current, { p: run.p, observations: [...run.rows] });
  for (const row of marks) {
    const p = Object.fromEntries(
      model.fields.map((f) => [f.key, row["p." + f.key]]),
    );
    const k = key(p);
    if (!grouped.has(k)) grouped.set(k, { p, observations: [] });
    grouped.get(k)!.observations.push(row);
  }
  function same(expected: number, observed: number) {
    if (Number.isNaN(expected) && Number.isNaN(observed)) return;
    if (
      !Number.isFinite(expected) ||
      !Number.isFinite(observed) ||
      Math.abs(expected - observed) > 1e-8 * Math.max(1, Math.abs(expected))
    )
      throw Error("Readings");
  }
  let budget = maxTicks;
  for (const [k, { p, observations }] of grouped) {
    let state = model.init(p),
      ticks = 0;
    // Manual readings survive a reset. A previous trial at identical settings
    // can have a later timestamp than the currently paused run.
    let savedState = run.ticks === 0 ? { ...state } : undefined;
    function step() {
      if (--budget < 0 || state.done) throw Error("Replay limit");
      state = model.step(state, p, 1 / 240);
      if (++ticks === run.ticks) savedState = { ...state };
    }
    for (const row of observations.sort((a, b) => a.t - b.t)) {
      if (run.id === "heat" && legacyHeatSample(p, row)) continue;
      while (state.t + 1e-10 < row.t) step();
      same(state.t, row.t);
      const r = model.read(state, p);
      for (const { key } of model.metrics) same(r[key], row[key]);
    }
    if (k === current) {
      if (run.ticks - ticks > budget) throw Error("Time");
      while (ticks < run.ticks) step();
      if (!savedState) throw Error("Missing state");
      for (const field of Object.keys(savedState))
        same(savedState[field], run.s[field]);
      run.s = savedState;
    }
  }
  return file;
}

import { Part } from "../src/modules/builder/network";
import { describe, it, expect } from "vitest";
import { advance, columns, record, start } from "../src/core/run";
import { ids, type Id, type Values } from "../src/core/types";
import { lessons } from "../src/education";
import {
  beginAssessment,
  evidence,
  kits,
  validAssessment,
  variables,
} from "../src/assessment/state";
import { tasks } from "../src/assessment/tasks";

// Each row is created by an actual workbench run. An empty parameter means
// the X values are obtained by progressing the simulation, in physics ticks.
const trials: Record<Id, [string, number[]]> = {
  fall: ["mass", [0.1, 1, 2]],
  projectile: ["angle", [10, 25, 60]],
  newton: ["pull", [2, 3, 5]],
  spring: ["mass", [0.1, 0.2, 0.3]],
  pendulum: ["length", [0.5, 1, 1.5]],
  collision: ["restitution", [0, 0.5, 1]],
  lever: ["right", [1.2, 1.5, 1.8]],
  incline: ["angle", [10, 25, 30]],
  energy: ["", [12, 24, 36]],
  ohm: ["voltage", [2, 4, 6]],
  builder: ["voltage", [2, 4, 6]],
  series: ["voltage", [2, 4, 6]],
  parallel: ["voltage", [2, 4, 6]],
  power: ["load", [1, 3, 5]],
  rc: ["", [60, 240, 480]],
  magnet: ["x", [-4, 0, 6]],
  induction: ["", [120, 480, 720]],
  heat: ["", [12, 120, 240]],
  cooling: ["", [240, 480, 720]],
  phase: ["", [480, 960, 2400]],
  gas: ["volume", [0.5, 1, 1.5]],
  conduction: ["probe", [0, 50, 100]],
  reflection: ["angle", [20, 30, 40]],
  refraction: ["angle", [10, 20, 30]],
  tir: ["angle", [35, 45, 55]],
  lens: ["object", [0.12, 0.2, 0.3]],
  wave: ["frequency", [1, 2, 3]],
  interference: ["phase", [0, 90, 180]],
  standing: ["drive", [1, 2, 3]],
  diffraction: ["offset", [-1, 0, 3]],
  doppler: ["source", [-40, 0, 40]],
  pressure: ["depth", [0.5, 1, 1.5]],
  buoyancy: ["mass", [0.5, 1, 2]],
  density: ["zero", [-1, 0, 1]],
  hydraulic: ["stroke", [2, 5, 10]],
};
function readings(
  id: Id,
  patch: Values = {},
  ticks = id === "collision" ? 360 : 0,
) {
  const [key, settings] = trials[id];
  return settings.map((v) => {
    const p = { ...start(id).p, ...patch };
    if (key) p[key] = v;
    return record(advance(start(id, p), key ? ticks : v, 20));
  });
}
function answer(id: Id) {
  const { x, y } = tasks[id];
  return {
    state: { ...beginAssessment(id), kit: id, independent: x, dependent: y },
    plot: { xKey: x, yKey: y, fit: false, scatter: true },
  };
}
describe("Investigation cards and assessment", () => {
  it.each(ids)("%s has bilingual content and obtainable evidence", (id) => {
    const { state, plot } = answer(id);
    const { method, question } = tasks[id];
    const choices = variables(id).map((v) => v.key);
    for (const key of [plot.xKey, plot.yKey]) {
      expect(choices).toContain(key);
      expect(columns(id).map((a) => a.key)).toContain(key);
    }
    expect(kits(id)).toHaveLength(4);
    for (const lang of [0, 1] as const) {
      expect(
        new Set(kits(id).map((k) => lessons[k].apparatus[lang])).size,
      ).toBe(4);
      for (const text of [method, question])
        expect(text[lang]).toMatch(lang ? /[\u4e00-\u9fff]/ : /[a-z]/);
    }
    expect(validAssessment(JSON.parse(JSON.stringify(state)), id)).toBe(true);
    const { rubric } = evidence(state, readings(id), plot, true);
    expect(rubric).toEqual({
      equipment: true,
      variables: true,
      readings: true,
      controls: true,
      plot: true,
    });
  });
  it("requires current in a loaded circuit and both thermal regimes for phase change", () => {
    const circuit = answer("builder");
    const open = readings("builder", { e4: Part.Open });
    expect(
      evidence(circuit.state, open, circuit.plot, true).rubric.readings,
    ).toBe(false);
    const thermal = answer("phase");
    const early = [120, 240, 480].map((n) =>
      record(advance(start("phase"), n, 20)),
    );
    expect(
      evidence(thermal.state, early, thermal.plot, true).rubric.readings,
    ).toBe(false);
  });
  it("rejects incompatible or malformed saves including supplied scores", () => {
    const state = beginAssessment("collision");
    for (const value of [
      null,
      [],
      {},
      { ...state, id: "ohm" },
      { ...state, kit: "NOT_A_KIT" },
      { ...state, independent: "p.unknown" },
      { ...state, dependent: "p.e0" },
      { ...state, version: 2 },
      { ...state, evaluation: " ".repeat(1801) },
      { ...state, checked: 1 },
      { ...state, score: 5 },
    ])
      expect(validAssessment(value, "collision")).toBe(false);
  });
  it("checks the manual selection, variables, control settings and graph separately", () => {
    const { state, plot } = answer("series");
    const rows = readings("series");
    expect(evidence(state, rows, plot, false).rubric.readings).toBe(false);
    expect(
      evidence(state, [rows[0], rows[1], rows[1]], plot, true).rubric.readings,
    ).toBe(false);
    expect(
      evidence(
        { ...state, independent: "p.r2", kit: "" },
        rows,
        { ...plot, xKey: "p.r2" },
        true,
      ).rubric,
    ).toEqual({
      equipment: false,
      variables: false,
      readings: true,
      controls: true,
      plot: false,
    });
    rows[1] = readings("series", { r1: 6 })[1];
    const check = evidence(state, rows, plot, true);
    expect(check.changed).toBe(1);
    expect(check.rubric.controls).toBe(false);
  });
  it("flags invalid physical conditions and missing signals without assigning open-response points", () => {
    for (const [id, rows] of [
      ["collision", readings("collision", {}, 0)],
      ["series", readings("series", { closed: 0 })],
      ["parallel", readings("parallel", { closed2: 0 })],
      ["fall", readings("fall", { air: 1 })],
      ["lens", readings("lens", { focal: 0.2 })],
      ["pendulum", readings("pendulum", { damping: 0.2 })],
      ["refraction", readings("refraction", { n1: 2.5, n2: 1 })],
      ["incline", readings("incline", {}, 24)],
    ] as const) {
      const { state, plot } = answer(id);
      const result = evidence(
        { ...state, explained: true, evaluated: true },
        rows,
        plot,
        true,
      );
      expect(result.errors, id).toBeGreaterThanOrEqual(0);
      expect(result.rubric.readings, id).toBe(false);
      expect(result.rubric.plot, id).toBe(false);
    }
  });
});

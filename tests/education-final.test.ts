import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Card } from "../src/assessment/Card";
import { Assessment } from "../src/assessment/Assessment";
import { tasks } from "../src/assessment/tasks";
import { beginAssessment } from "../src/assessment/state";
import { advance, columns, record, start } from "../src/core/run";
import { ids } from "../src/core/types";
import { lessons } from "../src/education";

const text = (html: string) =>
  html
    .replace(/<[^>]+>/g, " ")
    .replaceAll("&#x27;", "'")
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">");
test("Every bilingual inquiry card renders its question, correct axes and model caveats", () => {
  for (const id of ids)
    for (const lang of [0, 1] as const) {
      const q = tasks[id],
        l = lessons[id];
      const markup = renderToStaticMarkup(createElement(Card, { id, lang }));
      const card = text(markup);
      for (const field of [q.question, q.method, l.assumptions, l.theory])
        expect(card, id).toContain(field[lang]);
      const definitions = Array.from(
        markup.matchAll(/<dd>(.*?)<\/dd>/gs),
        (m) => text(m[1]),
      );
      expect(definitions.slice(0, 2), id).toEqual(
        [q.x, q.y].map((k) => {
          const m = columns(id).find((c) => c.key === k)!;
          return m.unit ? m.label[lang] + " (" + m.unit + ")" : m.label[lang];
        }),
      );
      expect(card, id).toContain(lang ? "模拟读数" : "simulated readings");
    }
});
test("Assessment launch keeps solutions out of the rendered prompt in both languages", () => {
  for (const id of ids)
    for (const lang of [0, 1] as const) {
      const q = tasks[id],
        l = lessons[id],
        state = beginAssessment(id);
      const view = (checked: boolean) =>
        text(
          renderToStaticMarkup(
            createElement(Assessment, {
              id,
              lang,
              state: { ...state, checked },
              marks: [],
              options: { xKey: q.x, yKey: q.y, fit: false, scatter: true },
              manual: true,
              notes: "",
              change: () => {},
              exit: () => {},
            }),
          ),
        );
      const initial = view(false);
      expect(initial, id).toContain(q.question[lang]);
      for (const field of [l.check, l.theory, l.analysis, q.method, ...l.steps])
        expect(initial, id).not.toContain(field[lang]);
      const result = view(true);
      expect(result, id).toContain("0 / 5");
      expect(result, id).toContain(lang ? "不自动计分" : "ungraded");
    }
});
test("Reproduce revised teaching instructions with the public simulation clock", () => {
  // The point of zero particle speed is not a stationary crest.
  const wave = record(start("wave"));
  expect(wave.velocity).toBeCloseTo(0, 12);
  expect(wave.speed).toBe(2);
  // Crossing H/R = 1 separates a turning point from detachment.
  const loop = record(
    advance(start("energy", { ...start("energy").p, head: 1 }), 480, 20),
  );
  expect(loop.angle).toBeCloseTo(90, 9);
  expect(loop.support).toBe(0);
  expect(loop.speed).toBe(0);
  // Moving the jacket to the left interchanges the two modeled temperatures.
  const cold = record(advance(start("cooling"), 12000, 20));
  const insulated = record(
    advance(start("cooling", { ...start("cooling").p, jacket: 1 }), 12000, 20),
  );
  expect(insulated.other).toBeCloseTo(cold.temperature, 10);
  expect(insulated.temperature).toBeCloseTo(cold.other, 10);
  // 0.010 kg at 334 kJ/kg needs 3340 J. Bracket each transition to one clock tick.
  for (const [rate, t] of [
    [500, 6.68],
    [1000, 3.34],
  ]) {
    const trial = start("phase", { ...start("phase").p, rate });
    expect(record(advance(trial, Math.floor(t * 240), 60)).ice).toBeGreaterThan(
      0,
    );
    expect(record(advance(trial, Math.ceil(t * 240), 60)).ice).toBe(0);
  }
});

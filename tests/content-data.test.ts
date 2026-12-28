// Selected observations from the added investigations. Each pair is a
// controlled comparison for the default manual plot. Use the public clock
// and raw sample path, rather than repeating equations from the engines.
import { expect, test } from "vitest";
import { catalog } from "../src/catalog";
import { advance, columns, record, start } from "../src/core/run";
import { groups } from "../src/core/groups";
import { describe } from "../src/core/stats";
import type { Id, Values } from "../src/core/types";

type Trial = [conditions: Values, seconds: number];
type Comparison = [Id, Trial, Trial, metric: string, expected: number];
const pairs: Comparison[] = [
  [
    "projectile",
    [{ gravity: 10 }, 0],
    [{ gravity: 10, angle: 30 }, 0],
    "range",
    10,
  ],
  ["newton", [{}, 0.5], [{ pull: 3 }, 0.5], "position", 0.5],
  ["energy", [{ gravity: 10 }, 0], [{ gravity: 10 }, 0.25], "total", 12.5],
  ["builder", [{}, 0], [{ voltage: 4 }, 0], "current", 1.2],
  ["power", [{}, 10], [{ load: 9 }, 10], "energy", 30],
  ["rc", [{}, 1], [{}, 2], "vc", 6 * (1 - 1 / Math.E)],
  ["magnet", [{ wire: 1 }, 0], [{ wire: 1, x: 4 }, 0], "strength", 20],
  ["induction", [{}, 2], [{}, 1], "linkage", 0.004],
  ["heat", [{}, 10], [{}, 20], "temperature", 30],
  ["cooling", [{}, 50], [{}, 25], "temperature", 20 + 60 / Math.E],
  ["phase", [{}, 10], [{}, 20], "energy", 5000],
  ["gas", [{ volume: 2 }, 0], [{}, 0], "pressure", 50],
  ["conduction", [{}, 0], [{ probe: 100 }, 0], "flow", 12.3],
  ["tir", [{}, 0], [{ angle: 35 }, 0], "output", 10],
  ["wave", [{}, 0.25], [{ frequency: 3 }, 0.25], "speed", 2],
  ["interference", [{ phase: 0 }, 0], [{ phase: 180 }, 0], "resultant", 0.06],
  ["standing", [{}, 0], [{ drive: 3 }, 0], "amplitude", 0.015],
  ["diffraction", [{}, 0], [{ offset: 5 }, 0], "intensity", 1],
  ["doppler", [{}, 0], [{ source: 0 }, 0], "received", 1.7],
  ["hydraulic", [{}, 0], [{ stroke: 4 }, 0], "workOut", 1.6],
];
for (const [id, first, second, key, expected] of pairs) {
  test(
    catalog[id].code + " calculation matches recorded value and plot variables",
    () => {
      const readings = [first, second].map(([settings, duration]) => {
        const run = advance(
          start(id, { ...start(id).p, ...settings }),
          duration * 240,
          20,
        );
        const row = record(run);
        expect(run.rows.at(-1)).toEqual(row);
        return row;
      });
      expect(readings[0][key]).toBeCloseTo(expected, 8);
      const { byCondition } = groups(id, readings, columns(id), 1);
      expect(byCondition.size).toBe(1);
      const [x, y] = catalog[id].axes;
      const points = readings.map((row) => ({ x: row[x], y: row[y] }));
      expect(points[0].x).not.toBeCloseTo(points[1].x, 8);
      expect(points[0].y).not.toBeCloseTo(points[1].y, 8);
      expect(Number.isFinite(describe(points)?.fit?.slope)).toBe(true);
    },
  );
}

import { expect, test } from "vitest";
import { ids } from "../src/core/types";
import { models } from "../src/engine";
import { template } from "../src/editor/template";
import {
  allowed,
  decodeActivity,
  maxActivityBytes,
  validActivity,
  type Activity,
} from "../src/editor/config";

test("every bilingual template round-trips with the exact model field set, including hidden controls", () => {
  for (const id of ids)
    for (const lang of [0, 1] as const) {
      const a = template(id, lang);
      expect(decodeActivity(JSON.stringify(a, null, 2))).toEqual(a);
      expect(allowed(a, a.initial), id).toBe(true);
      const m = models[id];
      const s = m.init(a.initial);
      expect(Object.keys(m.read(s, a.initial)).sort()).toEqual(
        m.metrics.map((metric) => metric.key).sort(),
      );
    }
});
test("bounded fields honour both inclusive endpoints, step size, hidden locks and simultaneous edits", () => {
  const a = template("pendulum", 1);
  a.ranges = { length: { min: 0.5, max: 1 } };
  expect(validActivity(a)).toBe(true);
  for (const length of [0.5, 1])
    expect(allowed(a, { ...a.initial, length })).toBe(true);
  for (const length of [0.49, 0.501, 1.01, Infinity, NaN])
    expect(allowed(a, { ...a.initial, length })).toBe(false);
  expect(allowed(a, { ...a.initial, length: 0.5, angle: 20 })).toBe(false);
  expect(allowed(a, { ...a.initial, extra: 0 })).toBe(false);
  expect(allowed(a, { length: 1 })).toBe(false);
  const b = template("builder", 0);
  delete b.ranges.e1;
  expect(validActivity(b)).toBe(true);
  expect(allowed(b, { ...b.initial, e2: 3, probe: 2 })).toBe(true);
  expect(allowed(b, { ...b.initial, e2: 3, probe: 2, e1: 0 })).toBe(false);
  expect(allowed(b, { ...b.initial, probe: 0.01 })).toBe(false);
});
test("reject malformed, incompatible or unusable activities before starting", () => {
  const invalid: Array<(a: Activity) => void> = [
    (a) => Object.assign(a, { version: 2 }),
    (a) => Object.assign(a, { id: "constructor" }),
    (a) => {
      a.initial.length = Number.NaN;
    },
    (a) => {
      delete a.initial.mass;
    },
    (a) => {
      a.initial.untrusted = 0;
    },
    (a) => {
      a.ranges.mass.min = a.ranges.mass.max;
    },
    (a) => {
      a.ranges.length.max = 0.5;
    },
    (a) => {
      a.ranges.length.min = 0.503;
    },
    (a) => {
      a.ranges.length.min = -2;
    },
    (a) => {
      a.ranges.other = { min: 0, max: 1 };
    },
    (a) => {
      a.ranges = {};
    },
    (a) => {
      a.question = " ";
    },
    (a) => {
      a.title = "a".repeat(101);
    },
    (a) => {
      a.theory = "x\x01";
    },
    (a) => {
      a.steps = [];
    },
    (a) => {
      a.steps = Array(11).fill("text");
    },
    (a) => {
      a.steps = ["x".repeat(501)];
    },
    (a) => {
      a.minRecords = 1.5;
    },
    (a) => {
      a.hz = 7;
    },
    (a) => {
      Object.assign(a, { script: "bad()" });
    },
    (a) => {
      Object.assign(a.ranges.angle, { script: "bad()" });
    },
  ];
  for (const change of invalid) {
    const a = template("pendulum", 0);
    change(a);
    expect(validActivity(a), String(change)).toBe(false);
    expect(() => decodeActivity(JSON.stringify(a))).toThrow();
  }
  const fall = template("fall", 1);
  fall.initial.air = 0;
  fall.ranges = { area: fall.ranges.area };
  expect(validActivity(fall)).toBe(false);
  const b = template("builder", 0);
  b.ranges = { e0: b.ranges.e0 };
  b.initial.probe = 1;
  expect(validActivity(b)).toBe(false);
  b.initial.probe = 0;
  expect(validActivity(b)).toBe(true);
  b.initial.e0 = 14;
  expect(validActivity(b)).toBe(false);
});
test("size limit in bytes, no prototype merging and plain text content", () => {
  const a = template("lens", 1);
  a.question = '<img src=x onerror="throw 1">';
  const json = JSON.stringify(a);
  expect(decodeActivity(json).question).toBe(a.question);
  expect(() =>
    decodeActivity(json.replace("{", '{"__proto__":{"polluted":true},')),
  ).toThrow();
  expect(() =>
    decodeActivity(" ".repeat(maxActivityBytes - json.length) + json),
  ).toThrow();
  expect(() => decodeActivity("[]")).toThrow();
  expect(() => decodeActivity("invalid")).toThrow();
});

import { test, expect } from "vitest";
import {
  append,
  createBook,
  graph,
  practice,
  readBook,
  resize,
  summarize,
  number,
  sig,
  variables,
  row,
} from "../src/classroom/book";
import { classroomCsv } from "../src/classroom/csv";
import { record, start } from "../src/core/run";
import { ids } from "../src/core/types";
import { sheet } from "../src/classroom/task";

test("Flagging preserves raw data and units; mean and resolution combine before presentation", () => {
  const b = createBook(null);
  b.names = ["Time", "s", "Length", "m"];
  b.rows[0].x = "1";
  b.rows[1].x = "2";
  b.rows[2].x = "3";
  b.rows[0].cells = [
    { raw: "1.0", flag: false },
    { raw: "3.0", flag: false },
    { raw: "99", flag: true },
  ];
  b.rows[1].cells[0].raw = "4";
  b.rows[2].cells[0].raw = "6";
  const { mean, u, n } = summarize(b.rows[0], b.q);
  expect(n).toBe(2);
  expect(mean).toBe(2);
  expect(u).toBeCloseTo(Math.sqrt(1 + 0.01 ** 2 / 12), 12);
  expect(sig(mean, b.digits)).toBe("2.00");
  const g = graph(b);
  expect(g.stats?.fit?.slope).toBe(2);
  expect(g.unit).toBe("m/s");
  expect(resize(b, 2)).toBe(b);
  expect(classroomCsv(b, 0)).toContain('"99","1"');
  b.options.xKey = "mean";
  b.options.yKey = "x";
  expect(graph(b).unit).toBe("s/m");
  expect(graph(b).stats?.fit?.slope).toBe(0.5);
  b.rows[0].cells[2].flag = false;
  expect(summarize(b.rows[0], b.q).mean).toBeCloseTo(103 / 3);
});
for (const id of ["series", "parallel", "lens"] as const)
  test(id + " physical sampling → repeat → fit → reopen", () => {
    const s = practice(id, 1);
    const xs = id === "lens" ? [0.2, 0.3, 0.5] : [3, 6, 9];
    const values = xs.map((x) =>
      record(start(id, { ...s.activity.initial, [s.xKey.slice(2)]: x })),
    );
    const b = append(createBook(s, id === "lens"), [...values, values[0]]);
    const data = graph(readBook(JSON.stringify(b)));
    expect(summarize(b.rows[0], b.q).n).toBe(2);
    expect(data.stats?.fit?.slope).toBeCloseTo(
      id === "lens" ? -1 : id === "series" ? 0.2 : 5 / 6,
      9,
    );
    expect(data.stats?.fit?.intercept).toBeCloseTo(id === "lens" ? 10 : 0, 8);
    expect(data.unit).toBe(id === "lens" ? "1" : "A/V");
    if (id === "lens")
      expect(data.rows[0].u).toBeCloseTo(0.0001 / Math.sqrt(12) / 0.04, 12);
  });
test("All registered sheets roundtrip with canonical units", () => {
  for (const id of ids) {
    const b = createBook(sheet(id, 0));
    const [x, y] = variables(readBook(JSON.stringify(b)));
    expect(x.key).not.toBe(y.key);
    expect(y.unit).toBeDefined();
    const sampled = append(b, [record(start(id))]);
    expect(graph(readBook(JSON.stringify(sampled))).stats?.n, id).toBe(1);
  }
});
test("Reject missing or invalid samples atomically, never aggregate unlike settings", () => {
  const s = sheet("series", 1),
    b = createBook(s);
  const v = record(start("series"));
  expect(() => append(b, [v, { ...v, current: NaN }])).toThrow("missing");
  expect(b.rows[0].x).toBe("");
  const m = append(b, [v, { ...v, "p.r1": 42 }]);
  expect(m.rows[1].x).toBe(m.rows[0].x);
  expect(() =>
    append(
      {
        ...m,
        rows: Array.from({ length: 100 }, () => ({ ...row(3), x: "10" })),
      },
      [v],
    ),
  ).toThrow("full");
  expect(() =>
    readBook(JSON.stringify({ ...m, options: { ...m.options, yKey: "r15" } })),
  ).toThrow();
});
test("Zero reciprocals, invalid hand entries, and malicious spreadsheet formulas", () => {
  const b = createBook(null, true);
  for (const v of ["", "1e-500", "1e", "2 m", "Infinity", "0x01"])
    expect(number(v)).toBeNaN();
  b.rows[0].x = "0";
  b.rows[0].cells[0].raw = "1";
  b.conclusion = " =2+3";
  expect(graph(b).stats).toBeNull();
  expect(classroomCsv(b, 1)).toContain("' =2+3");
});

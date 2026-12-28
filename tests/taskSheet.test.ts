import { describe, expect, it } from "vitest";
import { ids } from "../src/core/types";
import { lessons } from "../src/education";
import { allowed } from "../src/editor/config";
import { decodeSheet, sheet, maxSheetBytes } from "../src/classroom/task";
import {
  references,
  studentTask,
  studentHtml,
  teacherHtml,
} from "../src/classroom/printTask";

describe("classroom task sheets", () => {
  it.each(ids)("generates safe EN and ZH worksheets for %s", (id) => {
    for (const lang of [0, 1] as const) {
      const s = sheet(id, lang);
      const student = studentHtml(s, lang);
      const json = JSON.stringify(studentTask(s));
      const worked = lessons[id].check[lang];
      const answer = "指引-private-TeacherOnly";
      expect(decodeSheet(json)).toEqual(s);
      for (const out of [json, student]) {
        expect(out).not.toContain(worked);
        expect(out).not.toContain(lessons[id].theory[lang]);
        expect(out).not.toContain(answer);
      }
      expect(teacherHtml(s, answer, lang)).toContain(answer);
      expect(student.match(/<td><\/td>/g)).toHaveLength(
        (s.repeats + 2) * s.activity.minRecords,
      );
      expect(student).not.toMatch(/<td>[^<]/);
    }
  });
  it("retains permitted settings, honors exact grid locks and rejects forged task data", () => {
    const s = sheet("series", 1);
    s.activity.initial.r1 = 6;
    delete s.activity.ranges.r1;
    const a = s.activity;
    expect(allowed(a, { ...a.initial, voltage: 8 })).toBe(true);
    expect(allowed(a, { ...a.initial, r1: 2 })).toBe(false);
    expect(decodeSheet(JSON.stringify(s))).toEqual(s);
    for (const extra of [
      { answer: "secret" },
      { xKey: s.yKey },
      { yKey: "toString" },
      { repeats: 0 },
      { repeats: 9 },
      { repeats: 1.5 },
      { resolution: 0 },
      { resolution: 1e10 },
      { figures: 1 },
      { figures: 9 },
      { prediction: "  " },
      { controls: "a".repeat(601) },
      { activity: { ...a, answer: "secret" } },
      { activity: { ...a, ranges: {} } },
      { activity: { ...a, minRecords: 101 } },
      { activity: { ...a, initial: { ...a.initial, voltage: 2.032 } } },
      { activity: { ...a, initial: { ...a.initial, extra: 6 } } },
      {
        activity: { ...a, ranges: { ...a.ranges, extra: { min: 1, max: 2 } } },
      },
    ]) {
      const malformed = { ...s, ...extra };
      expect(() => decodeSheet(JSON.stringify(malformed))).toThrow();
      expect(() => studentTask(malformed)).toThrow();
    }
    expect(() =>
      decodeSheet(" ".repeat(maxSheetBytes) + JSON.stringify(s)),
    ).toThrow();
  });
  it("escapes author text and prints no scripts, embedded assets, hidden answers or results", () => {
    const s = sheet("lens", 1);
    const html = '</style><script>alert("⚠")</script>';
    s.prediction = html;
    s.repeats = 8;
    s.activity.minRecords = 10;
    expect(studentHtml(s, 1)).toContain("&lt;script&gt;");
    expect(studentHtml(s, 1)).not.toMatch(
      /<script|hidden|<iframe|<img|<input|data:/,
    );
    expect(studentHtml(s, 1).match(/<td><\/td>/g)).toHaveLength(100);
    expect(teacherHtml(s, html, 1)).not.toContain("<script>");
  });
  it("derives teacher references from assigned settings, including the focal singularity", () => {
    const s = sheet("series", 0);
    expect(references(s)[0][1]).toBe(6);
    expect(references(s)[0][2]).toBeCloseTo(1.2);
    s.activity.initial.r1 = 6;
    delete s.activity.ranges.r1;
    expect(references(s)[0][2]).toBeCloseTo(6 / 9);
    expect(references(sheet("parallel", 0))[0][2]).toBeCloseTo(5);
    const lens = sheet("lens", 1);
    expect(references(lens)[0][2]).toBeCloseTo(0.15);
    lens.activity.initial.object = 0.1;
    expect(teacherHtml(lens, "", 1)).toContain("<td>—</td>");
  });
});

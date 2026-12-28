import { crc32, deflateSync } from "node:zlib";
import { describe, it, expect } from "vitest";
import { version } from "../package.json";
import { reportData, tables, type ReportInput } from "../src/reports/model";
import { reportHtml } from "../src/reports/html";
import { reportDocx } from "../src/reports/docx";
import { reportPlot } from "../src/reports/plot";
import { beginAssessment } from "../src/assessment/state";
import { catalog } from "../src/catalog";
import { columns, start, limit, valid } from "../src/core/run";
import { ids, type Id } from "../src/core/types";

function input(id: Id = "ohm"): ReportInput {
  const run = start(id);
  const [xKey, yKey] = catalog[id].axes;
  return {
    file: {
      version: 1,
      date: Date.UTC(2026, 0, 2, 3, 4, 5),
      notes: "",
      run,
      hz: 10,
      marks: [],
    },
    displayId: id,
    rows: run.rows,
    manual: true,
    frozen: false,
    lang: 0,
    metrics: columns(id),
    options: { xKey, yKey, fit: true, scatter: true },
  };
}
function sweep() {
  const data = input();
  data.options.xKey = "voltage";
  data.options.yKey = "current";
  data.rows = [2, 4, 6].map(
    (voltage) => start("ohm", { voltage, closed: 1, resistance: 2 }).rows[0],
  );
  return data;
}

// Independent ZIP checks, including official Node zlib CRCs and the
// correspondence between the end index and local records.
async function unpack(blob: Blob) {
  const bytes = await blob.arrayBuffer();
  const view = new DataView(bytes);
  const u16 = (i: number) => view.getUint16(i, true);
  const u32 = (i: number) => view.getUint32(i, true);
  const read = (i: number, n: number) => new Uint8Array(bytes, i, n);
  const text = (i: number, n: number) => new TextDecoder().decode(read(i, n));
  const end = bytes.byteLength - 22;
  expect(u32(end)).toBe(0x06054b50);
  let central = u32(end + 16);
  expect(central + u32(end + 12)).toBe(end);
  const files: Record<string, Uint8Array> = {};
  for (let i = 0; i < u16(end + 10); i++) {
    expect(u32(central)).toBe(0x02014b50);
    const offset = u32(central + 42);
    expect(u32(offset)).toBe(0x04034b50);
    expect(u16(offset + 8)).toBe(0);
    const name = text(central + 46, u16(central + 28));
    expect(text(offset + 30, u16(offset + 26))).toBe(name);
    const content = read(
      offset + 30 + u16(offset + 26) + u16(offset + 28),
      u32(offset + 18),
    );
    expect(crc32(content)).toBe(u32(offset + 14));
    expect(crc32(content)).toBe(u32(central + 16));
    files[name] = content;
    central += 46 + u16(central + 28) + u16(central + 30) + u16(central + 32);
  }
  expect(central).toBe(end);
  return files;
}

describe("Lab reports", () => {
  it("uses every workbench's display labels, units and columns", () => {
    for (const id of ids) {
      for (const lang of [0, 1] as const) {
        const data = input(id),
          r = reportData({ ...data, lang });
        expect(r.title).toContain(catalog[id].name[lang]);
        expect(r.metadata).toContain(version);
        expect(r.metadata).toContain("2026-01-02 03:04:05 UTC");
        expect(r.stamp).toContain(lang ? "模拟数据" : "Simulated data");
        expect(r.columns).toHaveLength(data.metrics.length);
        expect(new Set(r.columns.map((m) => m.key))).toEqual(
          new Set(Object.keys(data.rows[0])),
        );
        expect(r.caption).toContain(r.columns[0].label);
        expect(r.caption).toContain(r.columns[1].label);
        const html = reportHtml(r, "");
        expect(html.slice(html.indexOf("<article>"))).not.toMatch(
          /NaN|Infinity|undefined/,
        );
        expect(html).toContain(
          lang ? "学生尚未填写结论" : "No student conclusion entered",
        );
      }
    }
  });

  it("uses selected rows, not live controls, for conditions, axes, fit and spread", () => {
    const data = sweep();
    const r = reportData({ ...data, manual: false, frozen: true });
    expect(data.file.run.p.resistance).toBe(3);
    expect(r.selection).toContain("Frozen");
    expect(r.initial.flat()).toContain(
      "Resistance (Ω) = 2    ·    Closed switch = 1",
    );
    expect(r.fit?.slope).toBe(0.5);
    expect(r.fit?.intercept).toBe(0);
    expect(r.fit?.r2).toBe(1);
    expect(r.ending[0][1]).toContain("Sample SD 1");
    expect(r.ending[0][1]).toContain("Slope 0.5 (A)/(V)");
    expect([...tables(r)][0].body.map((row) => row.slice(0, 3))).toEqual([
      ["1", "2", "1"],
      ["2", "4", "2"],
      ["3", "6", "3"],
    ]);
    data.options.fit = false;
    expect(reportData(data).fit).toBeNull();
  });

  it("keeps measured and theoretical readings separate in the same sample table", () => {
    const data = sweep();
    data.metrics.push({
      key: "observed",
      label: ["Probe current", "探头电流"],
      unit: "A",
    });
    data.rows.forEach((row, i) => (row.observed = [1.2, 2.3, 3.4][i]));
    data.options.yKey = "observed";
    const r = reportData({
      ...data,
      measurementNote: "Offset 0.3",
      uncertainty: 0.01,
    });
    expect(r.fit?.slope).toBeCloseTo(0.55, 12);
    expect(r.ending[1][1]).toContain("Offset 0.3");
    expect(r.ending[1][1]).toContain("±0.01 A");
    expect([...tables(r)][0].body[0]).toEqual(["1", "2", "1.2", "0", "1"]);
  });

  it("withholds a fit when data are missing or X is constant and never fabricates points", async () => {
    const data = sweep();
    data.rows[1].current = NaN;
    data.rows[2].voltage = 2;
    const r = reportData(data);
    expect(r.rows.length).toBe(3);
    expect(r.points.length).toBe(2);
    expect(r.fit).toBeNull();
    expect(reportHtml(r, "")).toContain("<td>—</td>");
    data.rows.forEach((row) => (row.current = NaN));
    const empty = reportData(data);
    expect(reportPlot(empty)).toBe("");
    expect(reportHtml(empty, "")).toContain("No finite pairs");
    const files = await unpack(reportDocx(empty, ""));
    expect(files["word/media/chart.png"]).toBeUndefined();
    expect(new TextDecoder().decode(files["word/document.xml"])).not.toContain(
      "w:drawing",
    );
    expect(() => reportData({ ...data, rows: [] })).toThrow();
    expect(() =>
      reportData({ ...data, options: { ...data.options, xKey: "bad" } }),
    ).toThrow();
  });

  it("retains every value, including the first and final record at the rolling limit", () => {
    const data = input();
    const rows = Array.from({ length: limit }, (_, i) => ({
      ...data.rows[0],
      t: i / 60,
    }));
    const r = reportData({ ...data, rows });
    const regions = [...tables(r)];
    const offset = r.columns.findIndex((m) => m.key === "t");
    const times = regions[Math.floor(offset / 4)].body.flatMap((line) =>
      line[(offset % 4) + 1].split("\n"),
    );
    expect(times).toEqual(rows.map((row) => String(row.t)));
    expect(() => reportData({ ...data, rows: [...rows, rows[0]] })).toThrow();
  });

  it("preserves student text in escaped UTF-8, and packages a real PNG in a valid DOCX archive", async () => {
    const data = input("lens");
    data.file.lesson = {
      prediction: "<em>预计放大</em>",
      parallel: false,
      step: 0,
    };
    data.file.notes =
      "Test </p><script>alert(1)</script> & 10⁻⁶ 😃\nNext\u0001";
    data.file.report = { method: "操作步骤", evaluation: "调整刻度" };
    expect(valid(data.file)).toBe(true);
    const report = reportData({ ...data, lang: 1 });
    // Generate a 1 x 1 RGB test chart locally, with no external image data.
    const chunk = (type: string, data: Buffer) => {
      const payload = Buffer.concat([Buffer.from(type), data]);
      const result = Buffer.alloc(payload.length + 8);
      result.writeUInt32BE(data.length);
      payload.copy(result, 4);
      result.writeUInt32BE(crc32(payload), payload.length + 4);
      return result;
    };
    const pixels = Buffer.concat([
      Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
      chunk("IHDR", Buffer.from([0, 0, 0, 1, 0, 0, 0, 1, 8, 2, 0, 0, 0])),
      chunk("IDAT", deflateSync(Buffer.from([0, 36, 96, 237]))),
      chunk("IEND", Buffer.alloc(0)),
    ]);
    const png = "data:image/png;base64," + pixels.toString("base64");
    const html = reportHtml(report, png);
    expect(html).toContain('src="' + png + '"');
    expect(html).toContain("Content-Security-Policy");
    const blob = reportDocx(report, png);
    expect(blob.type).toContain("wordprocessingml.document");
    const files = await unpack(blob);
    const text = (name: string) => new TextDecoder().decode(files[name]);
    expect(text("_rels/.rels")).toContain('Target="word/document.xml"');
    expect(text("word/_rels/document.xml.rels")).toContain(
      'Target="media/chart.png"',
    );
    expect(text("[Content_Types].xml")).toContain("image/png");
    expect(Buffer.from(files["word/media/chart.png"]).toString("base64")).toBe(
      png.split(",")[1],
    );
    const doc = text("word/document.xml");
    expect(doc).toContain('<a:blip r:embed="rId1"');
    expect(doc).toContain("<w:tbl>");
    for (const output of [html, doc]) {
      expect(output).toContain("&lt;em&gt;预计放大&lt;/em&gt;");
      expect(output).toContain(
        "&lt;script&gt;alert(1)&lt;/script&gt; &amp; 10⁻⁶ 😃",
      );
      expect(output).toContain("Next�");
      expect(output).toContain("操作步骤");
      expect(output).toContain("调整刻度");
      expect(output).not.toContain("<script>");
    }
  });

  it("includes the assigned task and assessment responses without inserting model answers", () => {
    const data = input();
    data.file.activity = {
      version: 1,
      id: "ohm",
      title: "<Custom>",
      theory: "My theory",
      question: "My question",
      steps: ["Step one"],
      initial: data.file.run.p,
      ranges: {},
      hz: 10,
      minRecords: 1,
    };
    const html = reportHtml(reportData(data), "");
    expect(html).toContain("&lt;Custom&gt;");
    expect(html).toContain("My question");
    expect(html).toContain("1. Step one");
    delete data.file.activity;
    data.file.assessment = {
      ...beginAssessment("ohm"),
      kit: "ohm",
      evaluation: "Repeat with another meter",
    };
    const assessment = reportHtml(reportData(data), "");
    expect(assessment).toContain("Repeat with another meter");
    expect(assessment).toContain("Student kit selection");
    expect(assessment).not.toContain("Model limits");
  });
});

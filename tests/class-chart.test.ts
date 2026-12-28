import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { Chart } from "../src/components/Chart";

const options = { xKey: "v", yKey: "i", fit: true, scatter: true };
function plot(overrides: Partial<ComponentProps<typeof Chart>> = {}) {
  return renderToStaticMarkup(
    createElement(Chart, {
      options,
      change: () => {},
      frozen: false,
      lang: 0,
      rows: [
        { v: 2, i: 1, u: 1 },
        { v: 4, i: 2, u: 3 },
        { v: 6, i: 3, u: 2 },
      ],
      metrics: [
        { key: "v", label: ["Voltage", "电压"], unit: "V" },
        { key: "i", label: ["Current", "电流"], unit: "A" },
      ],
      ...overrides,
    }),
  );
}
function bars(markup: string) {
  const path = markup.match(/data-error-bars="" d="([^"]+)"/)?.[1] ?? "";
  return Array.from(path.matchAll(/M[.\d]+ ([.\d-]+)V([.\d-]+)/g), (m) => {
    const a = +m[1],
      b = +m[2];
    expect(a).toBeLessThanOrEqual(190);
    expect(b).toBeGreaterThanOrEqual(22);
    return a - b;
  });
}
it("scales bars to their own row and fits unrounded Y with explicit slope units", () => {
  const html = plot({ uncertaintyKey: "u", significantFigures: 3 });
  const lengths = bars(html);
  expect(lengths).toHaveLength(3);
  expect(lengths[1] / lengths[0]).toBeCloseTo(3, 2);
  expect(lengths[2] / lengths[0]).toBeCloseTo(2, 2);
  expect(html).toContain("Slope 0.500 (A)/(V)");
  expect(html).toContain("Intercept 0.00 A");
  expect(html).toContain("±1 standard uncertainty per point");
  expect(html).not.toContain("percent error");
});
it("changing axes changes slope units and bars can be turned off", () => {
  const html = plot({
    options: { ...options, xKey: "i", yKey: "v" },
    lang: 1,
    significantFigures: 4,
  });
  expect(html).toContain("斜率 2.000 (V)/(A)");
  expect(html).not.toContain("data-error-bars");
  expect(html).not.toContain("模拟数据图表");
});
it("retains points with absent uncertainty but omits invalid whiskers", () => {
  const rows = [
    { v: 1, i: 1, u: NaN },
    { v: 2, i: 3, u: -1 },
    { v: 3, i: 5, u: 0.1 },
    { v: 4, i: 7, u: 0 },
    { v: 5, i: NaN, u: 0.2 },
  ];
  const html = plot({ rows, uncertaintyKey: "u", significantFigures: 2 });
  expect(bars(html)).toHaveLength(1);
  expect(html).toContain("Slope 2.0 (A)/(V)");
  expect(html).not.toContain("NaN");
});
it("keeps the original single-probe chart behavior", () => {
  const html = plot({ uncertainty: 0.2, referenceKey: "i" });
  expect(html).toContain("Standard uncertainty ±0.2 A");
  expect(html).toContain("Slope 0.5 (A)/(V)");
  expect(html).toContain("percent error");
  const lengths = bars(html);
  expect(lengths).toHaveLength(3);
  for (const length of lengths) expect(length).toBeCloseTo(lengths[0], 1);
});

it("rounds only after fitting when displayed values coincide", () => {
  const rows = [
    { v: 1, i: 10.01 },
    { v: 2, i: 10.02 },
    { v: 3, i: 10.03 },
  ];
  expect(plot({ rows, significantFigures: 2 })).toContain(
    "Slope 0.010 (A)/(V)",
  );
});

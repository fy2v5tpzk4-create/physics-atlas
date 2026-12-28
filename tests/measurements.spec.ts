import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import type { Id } from "../src/core/types";

type Reading = Record<string, number | null>;
type Case = {
  id: Id;
  field: string;
  inputs: [number, number];
  axes: [string, string];
  expected: [Reading, Reading];
  steps?: number;
};

// Independent reference readings, without importing the model or its configuration.
// For equal and opposite unit cart speeds, the loss after contact is 1 − e² J.
// Down the 30° incline a = 9.81 (1/2 − 0.30 √3/2). At 0° the block stays put.
const cases: Case[] = [
  {
    id: "collision",
    field: "restitution",
    inputs: [1, 0.5],
    axes: ["p.restitution", "loss"],
    steps: 21,
    expected: [
      { hit: 1, v1: -1, v2: 1, loss: 0 },
      { hit: 1, v1: -0.5, v2: 0.5, loss: 0.75 },
    ],
  },
  {
    id: "incline",
    field: "angle",
    inputs: [30, 0],
    axes: ["p.angle", "acceleration"],
    steps: 1,
    expected: [
      { acceleration: 2.3562872366624, velocity: 0.11781436183312 },
      { acceleration: 0, velocity: 0 },
    ],
  },
  {
    id: "series",
    field: "voltage",
    inputs: [6, 10],
    axes: ["p.voltage", "v2"],
    expected: [
      { resistance: 5, current: 1.2, v2: 3.6 },
      { resistance: 5, current: 2, v2: 6 },
    ],
  },
  {
    id: "parallel",
    field: "voltage",
    inputs: [6, 3],
    axes: ["p.voltage", "current"],
    expected: [
      { current: 5, i1: 3, i2: 2 },
      { current: 2.5, i1: 1.5, i2: 1 },
    ],
  },
  {
    id: "pressure",
    field: "depth",
    inputs: [1, 2],
    axes: ["p.depth", "gauge"],
    expected: [
      { gauge: 9810, absolute: 111135 },
      { gauge: 19620, absolute: 120945 },
    ],
  },
  {
    id: "buoyancy",
    field: "mass",
    inputs: [1, 0.5],
    axes: ["displaced", "buoyancy"],
    expected: [
      { displaced: 1, buoyancy: 9.81, fraction: 100 },
      { displaced: 0.5, buoyancy: 4.905, fraction: 50 },
    ],
  },
  // Equal masses and different volumes test raw density, not a fit to one material.
  {
    id: "density",
    field: "volume",
    inputs: [20, 40],
    axes: ["displaced", "reading"],
    expected: [
      { displaced: 20, reading: 54, corrected: 2700 },
      { displaced: 40, reading: 54, corrected: 1350 },
    ],
  },
  {
    id: "reflection",
    field: "angle",
    inputs: [40, 60],
    axes: ["p.angle", "reflected"],
    expected: [
      { reflected: 40, separation: 80, turn: 100 },
      { reflected: 60, separation: 120, turn: 60 },
    ],
  },
  {
    id: "refraction",
    field: "angle",
    inputs: [30, 0],
    axes: ["sinI", "sinT"],
    expected: [
      { sinI: 0.5, sinT: 1 / 3, transmitted: 19.47122063449, critical: null },
      { sinI: 0, sinT: 0, transmitted: 0, critical: null },
    ],
  },
  {
    id: "lens",
    field: "object",
    inputs: [0.3, 0.1],
    axes: ["inverseObject", "inverseImage"],
    expected: [
      {
        inverseObject: 10 / 3,
        inverseImage: 20 / 3,
        image: 0.15,
        magnification: -0.5,
      },
      { inverseObject: 10, inverseImage: 0, image: null, magnification: null },
    ],
  },
];

async function download(page: Page, type: "CSV" | "JSON") {
  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name: type, exact: true }).click();
  const file = await pending;
  expect(file.suggestedFilename()).toMatch(
    type === "CSV" ? /-manual\.csv$/ : /\.json$/,
  );
  return readFile(await file.path(), "utf8");
}

function checkReading(row: Reading, expected: Reading) {
  for (const [key, value] of Object.entries(expected)) {
    if (value === null) expect(row[key], key).toBeNull();
    else expect(row[key], key).toBeCloseTo(value, 9);
  }
}

for (const { id, field, inputs, axes, expected, steps = 0 } of cases) {
  test(
    id + " · manual measurements, exports and offline notebook",
    async ({ page, context }) => {
      test.setTimeout(30_000);
      await page.goto("/#" + id);
      await expect(page.locator(".ready")).toHaveCount(1);
      const input = page.locator(
        '.params [data-field="' + field + '"] input[type=number]',
      );
      const notes = "观察 · " + id + " · " + inputs.join(" → ");
      const checkGraph = async () => {
        await expect(page.getByLabel("横轴", { exact: true })).toHaveValue(
          axes[0],
        );
        await expect(page.getByLabel("纵轴", { exact: true })).toHaveValue(
          axes[1],
        );
        await expect(page.locator(".atlas-chart")).toContainText(/n = 2\b/);
      };
      for (const i of [0, 1] as const) {
        if (i) {
          await input.fill(String(inputs[i]));
          await input.press("Enter");
        }
        await expect(input).toHaveValue(String(inputs[i]));
        for (let n = 0; n < steps; n++)
          await page.getByLabel("单步", { exact: true }).click();
        for (const [key, value] of Object.entries(expected[i])) {
          const text = await page
            .locator('[data-reading="' + key + '"]')
            .innerText();
          if (value === null) expect(text).toBe("—");
          else
            expect(Math.abs(Number(text) - value), key).toBeLessThanOrEqual(
              Math.max(1e-9, Math.abs(value) * 5e-6),
            );
        }
        await page.locator(".readings button").click();
      }
      await checkGraph();
      await page.locator("textarea").fill(notes);
      const csv = await download(page, "CSV");
      const [header, ...lines] = csv.trim().split(/\r?\n/);
      const keys = header.split(",").map((s) => s.split(" [")[0]);
      expect(lines).toHaveLength(2);
      const snapshot = JSON.parse(await download(page, "JSON"));
      expect(snapshot).toMatchObject({
        version: 1,
        notes,
        run: { id, p: { [field]: inputs[1] } },
      });
      expect(snapshot.marks).toHaveLength(2);
      for (const i of [0, 1] as const) {
        const cells = lines[i].split(",");
        expect(cells).toHaveLength(keys.length);
        const row = Object.fromEntries(
          keys.map((k, j) => [k, cells[j] === "" ? null : Number(cells[j])]),
        );
        checkReading(row, {
          ...expected[i],
          ["p." + field]: inputs[i],
          t: steps * 0.05,
        });
        expect(snapshot.marks[i]).toEqual(row);
      }
      expect(snapshot.run.rows.at(-1)).toEqual(snapshot.marks[1]);
      await page.getByRole("button", { name: "保存", exact: true }).click();
      await expect(page.locator(".notice")).toContainText("已保存");
      await context.setOffline(true);
      await page.reload();
      await expect(page.locator("textarea")).toHaveValue("");
      await page.getByRole("button", { name: "实验记录", exact: true }).click();
      await page.locator(".saved .plain").click();
      await expect(page.locator("textarea")).toHaveValue(notes);
      await expect(input).toHaveValue(String(inputs[1]));
      await checkGraph();
      expect(await download(page, "CSV")).toBe(csv);
    },
  );
}

test("terminal samples on exact ticks, and a spring turning exactly at its limit", async ({
  page,
}) => {
  test.setTimeout(60000);
  for (const [id, fields, steps, terminal] of [
    ["fall", { height: 2, gravity: 1 }, 40, true],
    ["incline", { angle: 0, gravity: 10, force: 5 }, 40, true],
    ["spring", { mass: 0.4, gravity: 12, k: 24 }, 12, false],
  ] as const) {
    await page.goto("/#" + id);
    for (const [key, value] of Object.entries(fields)) {
      const field = page.locator(
        '[data-field="' + key + '"] input[type=number]',
      );
      await field.fill(String(value));
      await field.press("Enter");
    }
    const step = page.getByRole("button", { name: "单步", exact: true });
    for (let i = 0; i < steps; i++) await step.click();
    await expect(page.locator("output")).toHaveText(
      (steps * 0.05).toFixed(3) + " s",
    );
    if (terminal) await expect(step).toBeDisabled();
    else await expect(step).toBeEnabled();
    const snapshot = JSON.parse(await download(page, "JSON"));
    expect(snapshot.run.s.done).toEqual(Number(terminal));
    expect(snapshot.run.ticks).toBe(steps * 12);
    expect(snapshot.run.rows).toHaveLength((steps * snapshot.hz) / 20 + 1);
  }
});

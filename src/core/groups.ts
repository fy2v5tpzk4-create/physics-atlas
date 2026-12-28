import type { Id, Values, Metric } from "./types";

// Default manual plots are meaningful within the conditions of a trial.
// Users may select all rows explicitly for a different investigation.
const controls: Partial<Record<Id, string[]>> = {
  ohm: ["p.resistance"],
  spring: ["p.k"],
  density: ["p.zero", "p.balanceStep", "p.cylinderStep"],
  collision: ["hit", "p.mass1", "p.mass2", "p.velocity1", "p.velocity2"],
  series: ["p.r1", "p.r2", "p.closed"],
  parallel: ["p.r1", "p.r2", "p.closed1", "p.closed2"],
  pressure: ["p.density", "p.gravity", "p.surface"],
  buoyancy: ["p.density", "p.gravity"],
  refraction: ["p.n1", "p.n2"],
  tir: ["p.core", "p.outside", "p.parallel"],
  wave: ["p.wavelength"],
  interference: ["p.a", "p.b"],
  standing: ["p.length", "p.mode", "p.free", "p.forceScale"],
  diffraction: ["p.width", "p.distance", "p.light"],
  doppler: ["p.tone", "p.observer"],
  projectile: ["p.speed", "p.height", "p.gravity", "p.drag"],
  newton: ["p.mass"],
  hydraulic: ["p.small", "p.large"],
  heat: ["p.copper", "p.mass", "p.heater", "p.loss"],
  cooling: ["p.transfer", "p.jacket"],
  phase: ["p.mass", "p.reverse"],
  gas: ["p.temperature"],
  conduction: ["p.length", "p.hot", "p.cold", "p.copper", "p.transient"],
  power: ["p.emf", "p.internal"],
  rc: ["p.resistance", "p.capacitance", "p.voltage", "p.discharge"],
  magnet: ["p.wire", "p.current", "p.moment", "p.reverse", "p.y"],
  induction: ["p.turns", "p.speed", "p.field", "p.reverse"],
  energy: ["p.mass", "p.head", "p.radius", "p.gravity"],
  builder: [
    "p.r1",
    "p.r2",
    "p.variable",
    ...Array.from({ length: 17 }, (_, i) => "p.e" + i),
  ],
  lens: ["signedFocal"],
};
export function groups(
  id: Id,
  marks: Values[],
  metrics: Metric[],
  lang: 0 | 1,
) {
  const keys = controls[id] ?? [];
  const columns = keys.map((k) => metrics.find((m) => m.key === k)!);
  const varying = columns.filter((m) =>
    marks.some((row) => row[m.key] !== marks[0][m.key]),
  );
  const byCondition = new Map<string, { name: string; rows: Values[] }>();
  let last = "";
  for (const row of marks) {
    const key = keys.map((k) => row[k]).join("/");
    if (!byCondition.has(key)) {
      const name = (varying.length ? varying : columns)
        .map((a) => a.label[lang] + " " + row[a.key] + " " + a.unit)
        .join(" · ");
      byCondition.set(key, { name, rows: [] });
    }
    byCondition.get(key)!.rows.push(row);
    last = key;
  }
  return { byCondition, last };
}

// The same row objects feed the plot and every report format. Keep the
// worksheet in acquisition order even when the drawing separates conditions.
export const symbols = [
  { glyph: "●", color: "#3678e4", path: "m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0z" },
  { glyph: "■", color: "#de6531", path: "m-3 -3h6v6h-6z" },
  { glyph: "▲", color: "#059883", path: "m0 -4l4 7h-8z" },
  { glyph: "◆", color: "#aa61cc", path: "m0 -4l4 4 -4 4 -4 -4z" },
  { glyph: "✚", color: "#b58513", path: "m-1 -4h2v3h3v2h-3v3h-2v-3h-3v-2h3z" },
  { glyph: "▼", color: "#d44979", path: "m0 4l4 -7h-8z" },
];
export function compareConditions(
  byCondition: ReturnType<typeof groups>["byCondition"],
) {
  if (byCondition.size < 2) return;
  const index = new Map<Values, number>();
  const labels: string[] = [];
  if (byCondition.size <= symbols.length)
    for (const { name, rows } of byCondition.values()) {
      const n = labels.length;
      labels.push(symbols[n].glyph + " " + name);
      for (const row of rows) index.set(row, n);
    }
  return { labels, index };
}
export type Comparison = ReturnType<typeof compareConditions>;

import type { Pair, Values } from "../../core/types";

// The sign of a slot selects its terminal order. Empty slots are absent.
export enum Part {
  Empty,
  Wire,
  DC,
  Cell,
  R1,
  R2,
  Rheostat,
  Lamp,
  Shut,
  Open,
  Ammeter,
  Voltmeter,
  Diode,
  Capacitor,
}
export const symbols = [
  "",
  "—",
  "DC",
  "1.5V",
  "R₁",
  "R₂",
  "R↗",
  "L",
  "S",
  "S",
  "A",
  "V",
  "D",
  "C",
];
export const names: Pair[] = [
  ["Empty", "空插槽"],
  ["Wire", "导线"],
  ["DC supply", "直流电源"],
  ["1.5 V cell", "1.5 V 电池"],
  ["Resistor R₁", "电阻 R₁"],
  ["Resistor R₂", "电阻 R₂"],
  ["Rheostat", "变阻器"],
  ["Lamp", "灯泡"],
  ["Closed switch", "闭合开关"],
  ["Open switch", "断开开关"],
  ["Ammeter", "电流表"],
  ["Voltmeter", "电压表"],
  ["Diode", "二极管"],
  ["Capacitor", "电容器"],
];
export const links = Array.from({ length: 17 }, (_, i) => {
  const a = i < 9 ? i + Math.floor(i / 3) : i - 9;
  return { a, b: a + (i < 9 ? 1 : 4), key: "e" + i, i };
});
export const example: number[] = [
  Part.R1,
  Part.R2,
  0,
  Part.Wire,
  Part.Shut,
  0,
  0,
  0,
  0,
  Part.DC,
  Part.Voltmeter,
  Part.Ammeter,
  0,
  0,
  0,
  0,
  0,
];
type Branch = { i: number; a: number; b: number; part: Part };
export function branches(p: Values): Branch[] {
  return links.flatMap(({ i, a, b, key }) => {
    const part = Math.abs(p[key]);
    if (!Number.isInteger(part) || part > Part.Capacitor) throw RangeError(key);
    if (!part) return [];
    return [{ i, a: p[key] > 0 ? a : b, b: p[key] > 0 ? b : a, part }];
  });
}
export const source = (part: Part) => part === Part.DC || part === Part.Cell;
const zero = (part: Part) =>
  part === Part.Shut || part === Part.Wire || part === Part.Ammeter;
const conductor = (part: Part) =>
  ![Part.Open, Part.Capacitor, Part.Voltmeter].includes(part);
export const messages = {
  ok: ["DC solution", "直流稳态"],
  open: ["Open path · no load current", "开路 · 无负载电流"],
  floating: [
    "Floating terminals · connect all branches",
    "悬空端子 · 请连接各支路",
  ],
  supply: ["Place a cell or supply", "请接入电池或电源"],
  short: ["Short across source", "电源短路"],
  currentMeter: ["Ammeter shorts the source", "电流表导致电源短路"],
  voltageMeter: [
    "Check V in series · open load branch",
    "负载支路开路 · 检查电压表是否误串联",
  ],
  bypass: ["Check ammeter · load bypassed", "检查电流表 · 负载被旁路"],
  conflict: ["Inconsistent source constraints", "理想电源电压约束冲突"],
  redundant: ["Ideal loop · current not unique", "理想支路成环 · 电流不唯一"],
  failed: ["Solver limit · revise wiring", "未收敛 · 请检查接线"],
  overload: ["Meter overload · ±5 A / ±12 V", "仪表超量程 · ±5 A / ±12 V"],
} satisfies Record<string, Pair>;
type Status = keyof typeof messages;
export type Flow = { v: number; i: number; power: number; over: boolean };
export type Solution = {
  status: Status;
  volts: number[];
  flow: Map<number, Flow>;
  total: number;
  current: number;
  reference: number;
};
function invalid(status: Status): Solution {
  return {
    status,
    volts: [],
    flow: new Map(),
    total: NaN,
    current: NaN,
    reference: -1,
  };
}
// Signed ideal voltage constraints. A path of ideal elements already
// determines the potential difference. Adding an edge may contradict it.
function connected(edges: Branch[], start: number) {
  const seen = new Set([start]);
  for (const n of seen)
    for (const { a, b } of edges) {
      if (a === n) seen.add(b);
      if (b === n) seen.add(a);
    }
  return seen;
}
function drop(part: Part, p: Values) {
  return part === Part.Cell ? 1.5 : part === Part.DC ? p.voltage : 0;
}
function constraintError(ideal: Branch[], p: Values): Status | undefined {
  const levels = new Map<number, number>();
  let cycle = false;
  for (const { a } of ideal) {
    if (levels.has(a)) continue;
    const queue = [a];
    const used = new Set<number>();
    levels.set(a, 0);
    for (const node of queue) {
      for (const e of ideal) {
        if (used.has(e.i) || (e.a !== node && e.b !== node)) continue;
        used.add(e.i);
        const other = e.a === node ? e.b : e.a;
        const value =
          levels.get(node)! + (node === e.a ? -1 : 1) * drop(e.part, p);
        if (levels.has(other)) {
          if (Math.abs(levels.get(other)! - value) > 1e-9) return "conflict";
          cycle = true;
        } else {
          levels.set(other, value);
          queue.push(other);
        }
      }
    }
  }
  if (cycle) return "redundant";
}
// Gaussian elimination with partial pivoting on the augmented MNA system.
function eliminate(rows: number[][]) {
  const n = rows.length;
  for (let i = 0; i < n; i++) {
    let pivot = i;
    for (let j = i + 1; j < n; j++)
      if (Math.abs(rows[j][i]) > Math.abs(rows[pivot][i])) pivot = j;
    [rows[i], rows[pivot]] = [rows[pivot], rows[i]];
    const d = rows[i][i];
    if (Math.abs(d) < 1e-13) return;
    for (let k = i; k <= n; k++) rows[i][k] /= d;
    for (let j = 0; j < n; j++) {
      if (i === j) continue;
      const f = rows[j][i];
      if (f === 0) continue;
      for (let k = i; k <= n; k++) rows[j][k] -= f * rows[i][k];
    }
  }
  const x = rows.map((row) => row[n]);
  if (x.every(Number.isFinite)) return x;
}
// Diode: 1 MΩ leakage in parallel with max(0,(V−0.65)/5) A.
// For a fixed active set each passive element has I = gV + c.
function stamp(part: Part, p: Values, on: boolean): [number, number] {
  switch (part) {
    case Part.R1:
      return [1 / p.r1, 0];
    case Part.R2:
      return [1 / p.r2, 0];
    case Part.Rheostat:
      return [1 / p.variable, 0];
    case Part.Lamp:
      return [1 / 12, 0];
    case Part.Diode:
      return [1e-6 + (on ? 0.2 : 0), on ? -0.13 : 0];
    default:
      return [0, 0];
  }
}
// Identify loads that can participate in a supply loop, independently of
// bias. A balanced bridge may read zero but still belongs to such a loop.
// Contract all ideal shorts first. On this fixed 12-node board we can walk
// simple return paths, excluding each source in turn. A spur or a shunted
// chain of loads would revisit its attachment node, hence is never marked.
function loopLoads(active: Branch[], wires: Branch[], supplies: Branch[]) {
  const bus = Array.from({ length: 12 }, (_, i) =>
    Math.min(...connected(wires, i)),
  );
  const reduced = active
    .filter((e) => !zero(e.part))
    .map((e) => ({ ...e, a: bus[e.a], b: bus[e.b] }));
  const live = new Set<number>();
  for (const supply of supplies) {
    const path = new Set<number>();
    function visit(node: number): boolean {
      if (node === bus[supply.b]) return true;
      path.add(node);
      let returns = false;
      for (const edge of reduced) {
        if (edge.i === supply.i || (edge.a !== node && edge.b !== node))
          continue;
        const other = edge.a === node ? edge.b : edge.a;
        if (path.has(other) || !visit(other)) continue;
        live.add(edge.i);
        returns = true;
      }
      path.delete(node);
      return returns;
    }
    visit(bus[supply.a]);
  }
  return live;
}
export function solve(p: Values): Solution {
  const parts = branches(p);
  const supplies = parts.filter((e) => source(e.part));
  if (!supplies.length) return invalid("supply");
  const ref = (supplies.find((e) => e.part === Part.DC) ?? supplies[0]).b;
  const wires = parts.filter((e) => zero(e.part));
  const ideal = [...supplies, ...wires];
  for (const e of supplies) {
    if (connected(wires, e.a).has(e.b)) {
      return invalid(
        connected(
          wires.filter((w) => w.part !== Part.Ammeter),
          e.a,
        ).has(e.b)
          ? "short"
          : "currentMeter",
      );
    }
  }
  const issue = constraintError(ideal, p);
  if (issue) return invalid(issue);
  const active = parts.filter((e) => conductor(e.part));
  const seen = connected(active, ref);
  if (parts.some((e) => !seen.has(e.a) || !seen.has(e.b)))
    return invalid("floating");
  const nodes = [...seen].filter((x) => x !== ref);
  const N = nodes.length + ideal.length;
  const diodes = parts.filter((e) => e.part === Part.Diode);
  let on = new Set<number>();
  for (let pass = 0; pass < 32; pass++) {
    const rows = Array.from({ length: N }, () => Array<number>(N + 1).fill(0));
    for (const edge of parts) {
      const { a, b, part, i } = edge;
      const k = ideal.indexOf(edge);
      const [g, c] = stamp(part, p, on.has(i));
      const u = nodes.indexOf(a),
        v = nodes.indexOf(b);
      for (const [here, there, sign] of [
        [u, v, 1],
        [v, u, -1],
      ]) {
        if (here < 0) continue;
        if (k >= 0) {
          const j = nodes.length + k;
          rows[here][j] += sign;
          rows[j][here] += sign;
          rows[j][N] = drop(part, p);
        } else {
          rows[here][here] += g;
          if (there >= 0) rows[here][there] -= g;
          rows[here][N] -= sign * c;
        }
      }
    }
    const x = eliminate(rows);
    if (!x) return invalid("failed");
    const volts = Array<number>(12).fill(NaN);
    volts[ref] = 0;
    nodes.forEach((node, j) => (volts[node] = x[j]));
    const next = new Set(
      diodes
        .filter((e) => volts[e.a] - volts[e.b] > 0.65 + 1e-10)
        .map((e) => e.i),
    );
    if (diodes.some((e) => next.has(e.i) !== on.has(e.i))) {
      on = next;
      continue;
    }
    const flow = new Map<number, Flow>();
    const residual = Array<number>(12).fill(0);
    let total = 0,
      imbalance = 0;
    for (const edge of parts) {
      const v = volts[edge.a] - volts[edge.b];
      const k = ideal.indexOf(edge);
      const [g, c] = stamp(edge.part, p, on.has(edge.i));
      const i = k >= 0 ? x[nodes.length + k] : g * v + c;
      if (k >= 0 && Math.abs(v - drop(edge.part, p)) > 1e-8)
        return invalid("failed");
      residual[edge.a] += i;
      residual[edge.b] -= i;
      const power = v * i;
      imbalance += power;
      if (source(edge.part)) total -= power;
      const over =
        (edge.part === Part.Ammeter && Math.abs(i) > 5 + 1e-9) ||
        (edge.part === Part.Voltmeter && Math.abs(v) > 12 + 1e-9);
      flow.set(edge.i, { v, i, power, over });
    }
    if (Math.abs(imbalance) > 1e-7 || residual.some((v) => Math.abs(v) > 1e-8))
      return invalid("failed");
    const drive = supplies.find((e) => e.part === Part.DC) ?? supplies[0];
    const current = -flow.get(drive.i)!.i;
    let status: Status = "ok";
    if (
      supplies.every(
        (e) =>
          !connected(
            active.filter((w) => w !== e),
            e.a,
          ).has(e.b),
      )
    ) {
      status = "open";
    }
    const meters = parts.filter(
      (e) => e.part === Part.Voltmeter || e.part === Part.Ammeter,
    );
    if (meters.length) {
      const live = loopLoads(active, wires, supplies);
      const powered = active.filter(
        (e) => source(e.part) || zero(e.part) || live.has(e.i),
      );
      const idle = active.filter((e) => !source(e.part) && !live.has(e.i));
      // A voltmeter in series separates a load from a possible supply
      // loop. Preserve valid open-circuit EMF and idle shunt readings.
      if (
        meters.some(
          (m) =>
            m.part === Part.Voltmeter &&
            !connected(powered, m.a).has(m.b) &&
            !connected(idle, m.a).has(m.b),
        )
      )
        status = "voltageMeter";
      // If an alternative path through idle loads connects the ammeter
      // terminals, the zero-resistance meter is shunting that path.
      // Pure wire cycles were rejected earlier by constraintError.
      if (
        meters.some(
          (m) =>
            m.part === Part.Ammeter &&
            connected(
              idle.filter((e) => e !== m),
              m.a,
            ).has(m.b),
        )
      )
        status = "bypass";
    }
    if ([...flow.values()].some((v) => v.over)) status = "overload";
    return { status, volts, flow, total, current, reference: ref };
  }
  return invalid("failed");
}

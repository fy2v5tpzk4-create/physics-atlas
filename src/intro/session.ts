import {
  Part as P,
  solve,
  links,
  type Solution,
} from "../modules/builder/network";
import type { Values } from "../core/types";

export type Meter = P.Empty | P.Ammeter | P.Voltmeter;
export type Slot = "inline" | "across";
export type Lead = "returnWire" | "join" | "feed";
export type Board = Record<Lead, boolean> &
  Record<Slot, Meter> & { voltage: number; removed: boolean };
export type Prediction = "out" | "same" | "change" | "unsure";
export type Session = {
  version: 1;
  prediction: Prediction | null;
  board: Board;
  captures: Board[];
  explanation: string;
  finished: boolean;
  method: string;
  evaluation: string;
};
export const storageKey = "atlas.first.series.v1";
export const firstPath = "#lesson/series/first";
export const choices: Prediction[] = ["out", "same", "change", "unsure"];
export const supplies = [3, 6, 9];
export function blank(): Session {
  return {
    version: 1,
    prediction: null,
    board: {
      returnWire: false,
      join: false,
      feed: false,
      inline: 0,
      across: 0,
      voltage: 6,
      removed: false,
    },
    captures: [],
    explanation: "",
    finished: false,
    method: "",
    evaluation: "",
  };
}

// Map each visible lead to one original B02 grid edge.
// Top rail 0–1–2, lamp 1 on 1–5, lamp 2 on 7–11, supply 0–4.
// V spans 6–10 (lamp 2 together with the zero-drop ammeter on 6–7).
export function parameters(b: Board): Values {
  const slots = [
    P.Wire,
    P.Wire,
    0,
    b.returnWire ? P.Wire : 0,
    b.join ? P.Wire : 0,
    b.inline,
    P.Wire,
    P.Wire,
    P.Wire,
    P.DC,
    b.removed ? P.Open : P.Lamp,
    b.feed ? P.Wire : 0,
    0,
    P.Wire,
    0,
    b.across,
    P.Lamp,
  ];
  return {
    voltage: b.voltage,
    r1: 2,
    r2: 3,
    variable: 10,
    probe: 16,
    ...Object.fromEntries(links.map(({ key, i }) => [key, slots[i]])),
  };
}
const epsilon = 1e-9;
const tidy = (n: number) => (Math.abs(n) < epsilon ? 0 : n);
export function inspect(b: Board) {
  const result = solve(parameters(b));
  const inferred = topology(b, result);
  const meterIssue =
    b.inline === P.Voltmeter
      ? "voltageMeter"
      : b.across === P.Ammeter
        ? "bypass"
        : null;
  const problem = !["ok", "open"].includes(result.status)
    ? result.status
    : meterIssue;
  const validMeters = b.inline === P.Ammeter && b.across === P.Voltmeter;
  const usable = validMeters && !problem && inferred !== null;
  const flow = (id: number) => result.flow.get(id);
  const reading = usable
    ? {
        current: tidy(flow(5)!.i),
        volts: tidy(flow(15)!.v),
        first: tidy(flow(10)!.i),
        supply: tidy(result.current),
        power: tidy(flow(16)!.power),
      }
    : null;
  return { result, inferred, problem, reading };
}
// A valid route must also project to the right electrical nodes in the
// solved network. A live lamp alone cannot identify the intended wiring.
function topology(b: Board, r: Solution) {
  if (!r.flow.size) return null;
  const same = (x: number, y: number) =>
    Math.abs(r.volts[x] - r.volts[y]) < epsilon;
  if (b.returnWire && !b.join && b.feed && same(5, 4) && same(6, 0))
    return "parallel";
  if (!b.returnWire && b.join && !b.feed && same(5, 6)) return "series";
  return null;
}
export const circuit = (index: number) => (index < 2 ? "parallel" : "series");
export const rowFor = (board: Board, index: number) => {
  const { reading, inferred } = inspect(board);
  if (
    !reading ||
    inferred !== circuit(index) ||
    board.removed !== (index % 2 === 1)
  )
    throw Error("Invalid trial");
  return {
    trial: index + 1,
    parallel: Number(inferred === "parallel"),
    removed: Number(board.removed),
    voltage: board.voltage,
    ...reading,
  };
};
export function capture(s: Session): Session {
  const i = s.captures.length;
  if (i >= 4 || !s.prediction || s.finished) return s;
  const { inferred, reading } = inspect(s.board);
  if (!reading || inferred !== circuit(i) || s.board.removed !== (i % 2 === 1))
    return s;
  const captures = [...s.captures, s.board];
  // Keep the two meter placements and voltage when changing topology.
  return {
    ...s,
    captures,
    board: i === 1 ? { ...s.board, removed: false } : s.board,
  };
}
export function changeBoard(s: Session, patch: Partial<Board>): Session {
  const n = s.captures.length;
  if (!s.prediction || s.finished || n === 4) return s;
  if (n % 2 === 1)
    return patch.removed === undefined
      ? s
      : { ...s, board: { ...s.board, removed: patch.removed } };
  const b = { ...s.board, ...patch, removed: false };
  if (n > 0) b.voltage = s.board.voltage;
  if (!isBoard(b)) return s;
  return { ...s, board: b };
}
function isBoard(b: Board) {
  return (
    b &&
    typeof b === "object" &&
    Object.keys(b).length === 7 &&
    [b.returnWire, b.join, b.feed, b.removed].every(
      (v) => typeof v === "boolean",
    ) &&
    supplies.includes(b.voltage) &&
    [b.inline, b.across].every((v) =>
      [0, P.Ammeter, P.Voltmeter].includes(v),
    ) &&
    (!b.inline || b.inline !== b.across)
  );
}
function sameBoard(a: Board, b: Board) {
  return (Object.keys(a) as (keyof Board)[]).every(
    (k) => k === "removed" || a[k] === b[k],
  );
}
// Never trust stored meter numbers. Re-solve the recorded wiring on restore.
export function decode(raw: string): Session {
  if (raw.length > 15000) throw Error();
  const s: Session = JSON.parse(raw);
  if (
    s.version !== 1 ||
    !(s.prediction === null || choices.includes(s.prediction)) ||
    !isBoard(s.board) ||
    !Array.isArray(s.captures) ||
    s.captures.length > 4 ||
    typeof s.finished !== "boolean" ||
    [s.explanation, s.method, s.evaluation].some(
      (v) => typeof v !== "string" || v.length > 1600,
    )
  )
    throw Error();
  const n = s.captures.length;
  if (
    (!s.prediction && n > 0) ||
    (s.finished && (n !== 4 || !s.explanation.trim())) ||
    (n % 2 === 0 && s.board.removed !== (n === 4)) ||
    ((n % 2 === 1 || n === 4) && !sameBoard(s.board, s.captures[n - 1]))
  )
    throw Error();
  s.captures.forEach((b, i) => {
    if (
      !isBoard(b) ||
      b.voltage !== s.board.voltage ||
      (i % 2 === 1 && !sameBoard(b, s.captures[i - 1]))
    )
      throw Error();
    rowFor(b, i);
  });
  return s;
}
export function restore(read = () => localStorage.getItem(storageKey)) {
  try {
    const raw = read();
    return { session: raw ? decode(raw) : blank(), unavailable: false };
  } catch {
    return { session: blank(), unavailable: true };
  }
}

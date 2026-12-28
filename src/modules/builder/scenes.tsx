import { useEffect, useRef, useState, type PointerEvent } from "react";
import { scenePoint } from "../../instruments/parts";
import type { SceneProps, Values } from "../../core/types";
import { solution } from "./models";
import {
  Part,
  branches,
  links,
  messages,
  names,
  source,
  symbols,
  type Solution,
} from "./network";

const x = (i: number) => 39 + 141 * (i % 4);
const y = (i: number) => 39 + 115 * Math.floor(i / 4);
const slots = links.map((e) => ({
  ...e,
  x: (x(e.a) + x(e.b)) / 2,
  y: (y(e.a) + y(e.b)) / 2,
  vertical: e.b - e.a === 4,
}));
const blue = "#2870ee",
  ink = "var(--ink)",
  card = "var(--card)",
  line = "var(--line)",
  teal = "#079988";
const show = (n: number) =>
  Number.isFinite(n)
    ? String(Number((Math.abs(n) < 1e-11 ? 0 : n).toPrecision(4)))
    : "—";
const tools = [
  0,
  -1,
  -2,
  Part.Wire,
  Part.DC,
  Part.Cell,
  Part.R1,
  Part.R2,
  Part.Rheostat,
  Part.Lamp,
  Part.Shut,
  Part.Diode,
  Part.Ammeter,
  Part.Voltmeter,
  Part.Capacitor,
  -3,
];
function Glyph({ kind, lit }: { kind: Part; lit: number }) {
  if (!kind)
    return (
      <path d="M-5 0h10M0 -5v10" stroke="var(--muted)" strokeWidth="1.5" />
    );
  if (kind === Part.Wire) return null;
  if (kind === Part.Shut || kind === Part.Open)
    return (
      <g stroke={ink} strokeWidth="3" fill={card}>
        <path d={kind === Part.Shut ? "M-14 0H14" : "M-14 0L12 -14"} />
        <circle cx="-14" r="3" />
        <circle cx="14" r="3" />
      </g>
    );
  if (kind === Part.Diode)
    return (
      <g stroke={ink} strokeWidth="3">
        <path d="M-10 -12L10 0L-10 12Z" fill={ink} />
        <path d="M10 -12V12" />
      </g>
    );
  if (kind === Part.Cell || kind === Part.Capacitor)
    return (
      <path
        d={kind === Part.Cell ? "M-5 -16V16M5 -8V8" : "M-5 -14V14M5 -14V14"}
        stroke={ink}
        strokeWidth="4"
      />
    );
  if (kind === Part.Lamp)
    return (
      <g stroke={ink} strokeWidth="2">
        <circle r="14" fill={card} />
        <circle r="13" fill="#ffbd34" stroke="none" opacity={lit} />
        <path d="M-10 -10L10 10M10 -10L-10 10" />
      </g>
    );
  if ([Part.DC, Part.Ammeter, Part.Voltmeter].includes(kind))
    return (
      <circle
        r="15"
        fill={card}
        stroke={kind === Part.DC ? blue : ink}
        strokeWidth="2.5"
      />
    );
  return (
    <rect
      x="-19"
      y="-10"
      width="38"
      height="20"
      rx="3"
      fill="url(#pa-metal)"
      stroke="#5e748c"
      strokeWidth="1.8"
    />
  );
}
// Leave a dead zone over the terminals. Normalized elliptical distance
// disambiguates neighbouring horizontal and vertical slots at the corners.
function nearestSlot(pt: DOMPoint) {
  let best = 1,
    target = -1;
  for (const slot of slots) {
    const d =
      ((pt.x - slot.x) / (slot.vertical ? 31 : 57)) ** 2 +
      ((pt.y - slot.y) / (slot.vertical ? 44 : 29)) ** 2;
    if (d < best) {
      best = d;
      target = slot.i;
    }
  }
  return target;
}
// Annotate the solver's existing verdict, never infer a missing reading.
// Only flag terminals or branches whose involvement can be established.
function flaggedSlots(p: Values, network: Solution) {
  const slots = new Set<number>();
  const { status } = network;
  if (status === "overload") {
    for (const [i, flow] of network.flow) if (flow.over) slots.add(i);
  }
  if (!["floating", "short", "currentMeter"].includes(status)) return slots;
  const edges = branches(p);
  const supplies = edges.filter((e) => source(e.part));
  const floating = status === "floating";
  const paths = edges.filter((e) =>
    floating
      ? ![Part.Voltmeter, Part.Capacitor, Part.Open].includes(e.part)
      : [Part.Shut, Part.Wire, Part.Ammeter].includes(e.part),
  );
  // Trace one connecting path in breadth-first order. For a floating
  // network only the first supply defines the reference potential.
  const ref = supplies.find((e) => e.part === Part.DC) ?? supplies[0];
  for (const supply of floating ? [ref] : supplies) {
    const path = new Map<number, number[]>([[supply.b, []]]);
    for (const [node, via] of path) {
      for (const edge of paths) {
        if (node !== edge.a && node !== edge.b) continue;
        const other = node === edge.a ? edge.b : edge.a;
        if (!path.has(other)) path.set(other, [...via, edge.i]);
      }
    }
    if (floating) {
      for (const edge of edges)
        if (!path.has(edge.a) || !path.has(edge.b)) slots.add(edge.i);
      break;
    }
    const loop = path.get(supply.a);
    if (loop) {
      slots.add(supply.i);
      for (const i of loop) slots.add(i);
      break;
    }
  }
  return slots;
}

function Builder({ p, r, lang, set, setMany }: SceneProps) {
  const [tool, choose] = useState(0);
  const [hover, highlight] = useState(-1);
  const [carried, carry] = useState<number>();
  const [note, notify] = useState<
    "miss" | "same" | "empty" | "cancel" | "undo"
  >();
  const [moving, setMoving] = useState<{ from?: number; pick: number }>();
  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    slot?: number;
    pick: number;
    moved: boolean;
  } | null>(null);
  // Rotation may invalidate the slots' CSS positions mid-gesture.
  useEffect(() => {
    const abort = () => {
      if (!drag.current) return;
      drag.current = null;
      highlight(-1);
      setMoving(undefined);
      notify("cancel");
    };
    window.addEventListener("blur", abort);
    window.addEventListener("resize", abort);
    return () => {
      window.removeEventListener("blur", abort);
      window.removeEventListener("resize", abort);
    };
  }, []);
  useEffect(() => {
    if (!note) return;
    const timer = window.setTimeout(() => notify(undefined), 3000);
    return () => window.clearTimeout(timer);
  }, [note]);
  const [previous, undo] = useState<Values>();
  const t = (en: string, zh: string) => (lang ? zh : en);
  const name = (value: number) =>
    value === 0
      ? t("Probe", "探针")
      : value === -1
        ? t("Erase", "擦除")
        : value === -2
          ? t("Flip", "换向")
          : value === -3
            ? t("Undo", "撤回")
            : names[value][lang];
  function edit(patch: Values) {
    if (Object.keys(patch).every((k) => p[k] === patch[k])) return;
    undo(Object.fromEntries(Object.keys(patch).map((k) => [k, p[k]])));
    if (setMany) setMany(patch);
    else for (const [k, v] of Object.entries(patch)) set(k, v);
  }
  function apply(i: number, pick: number, from?: number) {
    const key = slots[i].key,
      old = p[key];
    if (from !== undefined && pick === 0) {
      if (from === i) {
        notify("same");
        return;
      }
      const origin = slots[from].key;
      if (!p[origin]) {
        notify("empty");
        return;
      }
      edit({ [key]: p[origin], [origin]: old, probe: i });
    } else if (pick === -2 || pick === -1) {
      if (!old) {
        notify("empty");
        return;
      }
      edit({ [key]: pick === -2 ? -old : 0, probe: i });
    } else if (pick > 0) edit({ [key]: pick, probe: i });
    else if (Math.abs(old) === Part.Shut || Math.abs(old) === Part.Open) {
      edit({
        [key]:
          Math.sign(old) *
          (Math.abs(old) === Part.Shut ? Part.Open : Part.Shut),
        probe: i,
      });
    } else if (!old) {
      notify("empty");
      return;
    } else set("probe", i);
    choose(0);
  }
  function activate(pick: number, i?: number) {
    notify(undefined);
    if (i !== undefined) apply(i, pick, carried);
    else if (pick === -3) {
      if (previous) edit(previous);
      else notify("undo");
      choose(0);
    } else choose(pick);
    carry(undefined);
  }
  function cancel() {
    drag.current = null;
    setMoving(undefined);
    highlight(-1);
    carry(undefined);
    choose(0);
    notify("cancel");
  }
  function destination(e: PointerEvent<SVGGElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return -1;
    // CSS pixels, independent of zoom and of the SVG viewBox scale.
    const threshold = e.pointerType === "touch" ? 9 : 4;
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > threshold)
      d.moved = true;
    if (!d.moved) return -1;
    const pt = scenePoint(e);
    return pt ? nearestSlot(pt) : -1;
  }
  function control(label: string, pick: number, i?: number) {
    const draggable =
      i === undefined ? pick > 0 : !!p[slots[i].key] && pick === 0;
    const slot = i !== undefined;
    return {
      tabIndex: 0,
      role: "button",
      "aria-label": label,
      "aria-description": slot
        ? t(
            "Enter to use the tool. Shift + Enter picks up a part. Enter on a second slot moves or swaps it. Escape cancels.",
            "回车使用工具。Shift 加回车拿起元件，在另一插槽按回车移动或交换。Esc 取消。",
          )
        : t("Enter to select. Escape cancels.", "回车选择，Esc 取消。"),
      className: draggable ? "atlas-slot atlas-grip" : "atlas-slot",
      style: {
        cursor: draggable ? "grab" : "pointer",
        touchAction: draggable ? "none" : "manipulation",
      },
      onKeyDown: (e: React.KeyboardEvent<SVGGElement>) => {
        if (e.key === "Escape") {
          e.preventDefault();
          cancel();
          return;
        }
        if (drag.current) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (e.repeat) return;
          if (e.shiftKey && i !== undefined) {
            if (!p[slots[i].key]) {
              notify("empty");
              return;
            }
            notify(undefined);
            choose(0);
            carry(i);
          } else activate(pick, i);
        }
      },
      onClick: (e: React.MouseEvent<SVGGElement>) => {
        // VoiceOver can send an activation with no pointer stream.
        if (e.detail === 0 && !drag.current) activate(pick, i);
      },
      onPointerDown: (e: PointerEvent<SVGGElement>) => {
        if (!e.isPrimary || e.button !== 0 || drag.current) return;
        notify(undefined);
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = {
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          slot: i,
          pick,
          moved: false,
        };
      },
      onPointerMove: (e: PointerEvent<SVGGElement>) => {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        const dest = destination(e);
        if (!d.moved || !draggable) return;
        setMoving((current) => current ?? { from: d.slot, pick: d.pick });
        highlight(dest);
      },
      onPointerCancel: (e: PointerEvent<SVGGElement>) => {
        if (drag.current?.id === e.pointerId) cancel();
      },
      onLostPointerCapture: (e: PointerEvent<SVGGElement>) => {
        if (drag.current?.id === e.pointerId) cancel();
      },
      onPointerUp: (e: PointerEvent<SVGGElement>) => {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        const dest = destination(e);
        if (!d.moved) activate(d.pick, d.slot);
        else if (draggable) {
          carry(undefined);
          if (dest < 0) notify("miss");
          else apply(dest, d.pick, d.slot);
        }
        drag.current = null;
        highlight(-1);
        setMoving(undefined);
      },
    };
  }
  const sublabels: Record<number, string> = {
    [Part.R1]: p.r1 + " Ω",
    [Part.R2]: p.r2 + " Ω",
    [Part.Rheostat]: p.variable + " Ω",
    [Part.Capacitor]: "100 µF",
    [Part.Cell]: t("Cell", "电池"),
    [Part.Shut]: t("Switch", "开关"),
    [Part.DC]: p.voltage + " V",
    [Part.Ammeter]: t("Amps", "电流表"),
    [Part.Voltmeter]: t("Volts", "电压表"),
  };
  const network = solution(p);
  const flagged = flaggedSlots(p, network);
  const selected = p.probe;
  const picked = Math.abs(p[slots[selected].key]);
  const info = network.flow.get(selected);
  const location = (i: number) => slots[i].a + "–" + slots[i].b;
  const notices = {
    miss: t(
      "Missed slot · drop between two nodes",
      "落点未对准插槽，请移到两节点之间",
    ),
    same: t("Still in the same slot", "落点仍在原插槽"),
    empty: t("This slot is empty", "此插槽没有元件"),
    cancel: t("Cancelled · wiring unchanged", "已取消，接线未改变"),
    undo: t("No wiring edit to undo", "暂无可撤销的接线操作"),
  };
  const movingPart =
    moving && moving.from !== undefined
      ? Math.abs(p[slots[moving.from].key])
      : moving?.pick;
  const preview = moving
    ? hover < 0
      ? t("Move over a slot", "请移到插槽上方")
      : hover === moving.from
        ? notices.same
        : (p[slots[hover].key]
            ? moving.from !== undefined
              ? t("Swap at ", "交换至 ")
              : t("Replace at ", "替换 ")
            : t("Place at ", "放置到 ")) + location(hover)
    : undefined;
  const diagnostics: Partial<Record<Solution["status"], string>> = {
    floating: t("!   Floating branch", "!   支路存在悬空端"),
    short: t("!   Short across source", "!   电源短路路径"),
    currentMeter: t("!   Short through ammeter", "!   电流表所在路径短路"),
    overload: t("!   Meter outside its range", "!   仪表读数超量程"),
  };
  const problem = flagged.size ? diagnostics[network.status] : undefined;
  const hint =
    preview ??
    (note
      ? notices[note]
      : carried !== undefined
        ? t("Pick a second slot · Esc cancels", "请选择第二个插槽，Esc 取消")
        : (problem ?? messages[network.status][lang]));
  const action = movingPart
    ? name(movingPart)
    : carried !== undefined
      ? location(carried)
      : name(tool);
  return (
    <>
      <rect
        x="3"
        y="3"
        width="516"
        height="295"
        rx="15"
        fill={card}
        stroke={line}
      />
      {slots.map(({ i, key, x, y, vertical, a, b }) => {
        const value = p[key],
          kind = Math.abs(value),
          back = value < 0,
          flow = network.flow.get(i);
        const label =
          names[kind][lang] + " · " + (back ? b : a) + " → " + (back ? a : b);
        const rot = (vertical ? 90 : 0) + (back ? 180 : 0);
        const length = vertical ? 57.5 : 70.5;
        const gap =
          kind === Part.Wire
            ? 0
            : kind === Part.Cell || kind === Part.Capacitor
              ? 5
              : kind === Part.Diode
                ? 10
                : 14;
        const destination = hover === i && i !== moving?.from;
        const active =
          destination || i === (moving?.from ?? carried ?? selected);
        const meter = kind === Part.Ammeter || kind === Part.Voltmeter;
        const current = !!flow && Math.abs(flow.i) > 1e-10;
        return (
          <g
            key={i}
            transform={`translate(${x},${y})`}
            {...control(label, tool, i)}
            aria-pressed={i === selected}
            aria-invalid={flagged.has(i) || undefined}
          >
            <title>{flagged.has(i) ? label + " · " + problem : label}</title>
            <g transform={`rotate(${rot})`}>
              <rect
                x={-length + 12}
                y="-24"
                width={2 * length - 24}
                height="48"
                rx="9"
                fill={destination ? teal : active ? blue : "transparent"}
                fillOpacity={destination ? 0.18 : active ? 0.12 : 0}
                stroke={destination ? teal : active ? blue : "none"}
                strokeWidth={destination ? 3 : 1.6}
                strokeDasharray={destination ? "6 3" : undefined}
              />
              {kind ? (
                <path
                  d={`M${-length} 0H${-gap} M${gap} 0H${length}`}
                  stroke={current ? teal : "#8494a9"}
                  strokeWidth="3"
                />
              ) : (
                <path
                  d={`M${-length + 15} 0H-11 M11 0H${length - 15}`}
                  stroke="#acbed1"
                  strokeDasharray="4 5"
                  strokeWidth="1.5"
                />
              )}
              <Glyph
                kind={kind}
                lit={Math.min(1, Math.sqrt(Math.abs(flow?.power ?? 0) / 3))}
              />
              {!!kind && <circle cx="-27" r="4" fill={blue} />}
              {current && flow && (
                <path
                  d="M-5 -6L5 0L-5 6Z"
                  fill={teal}
                  transform={`translate(32 0) rotate(${flow.i > 0 ? 0 : 180})`}
                />
              )}
            </g>
            {(meter ||
              kind === Part.DC ||
              [Part.Rheostat, Part.R1, Part.R2].includes(kind)) && (
              <text
                y="5"
                fill={meter || kind === Part.DC ? ink : "#213a5c"}
                fontSize="13"
              >
                {symbols[kind]}
              </text>
            )}
            {flagged.has(i) && (
              <g
                pointerEvents="none"
                transform={vertical ? "translate(-17,0)" : "translate(0,-17)"}
              >
                <circle
                  r="10"
                  fill="#ffcc67"
                  stroke="#66380a"
                  strokeWidth="1.5"
                />
                <text y="5" fontSize="15" fill="#4e2a09" fontWeight="800">
                  !
                </text>
              </g>
            )}
            {meter && (
              <text
                x={vertical ? 20 : 0}
                y={vertical ? 4 : 30}
                textAnchor={vertical ? "start" : "middle"}
                fontSize="12"
                fill={flow?.over ? "#d24535" : ink}
              >
                {flow?.over
                  ? "OL"
                  : flow
                    ? show(kind === Part.Ammeter ? flow.i : flow.v)
                    : "—"}
              </text>
            )}
          </g>
        );
      })}
      <g pointerEvents="none">
        {moving && hover >= 0 && hover !== moving.from && (
          <g transform={`translate(${slots[hover].x},${slots[hover].y})`}>
            <rect
              x="-22"
              y="-15"
              width="44"
              height="30"
              rx="8"
              fill="#006958"
              stroke="white"
              strokeWidth="2"
            />
            <text y="5" fill="white">
              {symbols[movingPart ?? 0]}
            </text>
          </g>
        )}
        {Array.from({ length: 12 }, (_, i) => (
          <g key={i} transform={`translate(${x(i)} ${y(i)})`}>
            <circle r="12" fill="url(#pa-steel)" stroke="#8b9cb0" />
            <circle r="9.5" fill={network.reference === i ? blue : "#2b435c"} />
            <text y="4" fontSize="11" fill="#fff">
              {i}
            </text>
            {Number.isFinite(network.volts[i]) && (
              <text x="10" y="-14" fontSize="12" fill={ink} textAnchor="start">
                {show(network.volts[i])}V
              </text>
            )}
          </g>
        ))}
      </g>
      <rect x="3" y="307" width="516" height="78" rx="11" fill="#182d47" />
      <text
        x="18"
        y="334"
        textAnchor="start"
        aria-live="polite"
        fill={
          note || (!preview && network.status !== "ok") ? "#ffcf80" : "#68f3c7"
        }
        fontSize="15"
      >
        {hint}
      </text>
      <text x="504" y="334" textAnchor="end" fill="#9bcaff">
        {action}
      </text>
      <text x="18" y="366" fill="white" textAnchor="start">
        {names[picked][lang]}
      </text>
      <text
        x="504"
        y="366"
        fill="white"
        fontFamily="monospace"
        textAnchor="end"
      >
        {info?.over
          ? "OL"
          : show(r.drop) +
            " V   " +
            show(r.branch) +
            " A   " +
            show(r.absorbed) +
            " W"}
      </text>
      {tools.map((n, i) => {
        const label = name(n),
          selected = n === tool;
        return (
          <g
            key={n}
            transform={`translate(${562 + (i % 2) * 64},${26 + 48 * Math.floor(i / 2)})`}
            {...control(label, n)}
            aria-pressed={selected}
            opacity={n === -3 && !previous ? 0.5 : 1}
          >
            <title>{label}</title>
            <rect
              x="-30"
              y="-21"
              width="60"
              height="42"
              rx="8"
              stroke={selected ? blue : line}
              fill={selected ? blue : card}
            />
            <text
              y={n <= 0 ? 5 : -2}
              fontSize="14"
              fill={selected ? "#fff" : ink}
            >
              {n <= 0 ? label : symbols[n]}
            </text>
            {n > 0 && (
              <text
                y="14"
                fill={selected ? "#fff" : "var(--muted)"}
                fontSize="11"
              >
                {sublabels[n] ?? label}
              </text>
            )}
          </g>
        );
      })}
    </>
  );
}
export const scenes = { builder: Builder };

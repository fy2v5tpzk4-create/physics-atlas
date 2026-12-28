import {
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import "./interaction.css";
import type { SceneProps, Model } from "../core/types";

const blue = "#266aea",
  ink = "var(--ink)",
  dim = "var(--muted)",
  card = "var(--card)";
const steel = "url(#pa-steel)",
  metal = "url(#pa-metal)",
  dark = "url(#pa-dark)",
  enamel = "url(#pa-enamel)";
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const at = (x: number, y: number) => `translate(${x},${y})`;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

type Tip = {
  x: number;
  y: number;
  label: string;
  value: string;
  limit?: string;
};
type Grip = {
  id: number;
  element: SVGGElement;
  originX: number;
  originY: number;
  moved: boolean;
  initial: number;
  offset: number;
  threshold: number;
};
// SVG groups can be rendered again between pointer events. Associate each
// gesture with its original surface so a second touch cannot change its field.
const grips = new WeakMap<SVGSVGElement, Grip>();
const tips = new WeakMap<SVGSVGElement, (tip?: Tip) => void>();
function Materials() {
  const ref = useRef<SVGDefsElement>(null);
  const [tip, setTip] = useState<Tip>();
  useEffect(() => {
    const root = ref.current?.ownerSVGElement;
    if (!root) return;
    tips.set(root, setTip);
    // A fast drag can prime the browser's inertial-scroll recognizer and
    // swallow the next tap (including Step). Only consume handle drags.
    const handleMove = (e: TouchEvent) => {
      if (
        e.cancelable &&
        e.target instanceof Element &&
        e.target.closest(".atlas-grip")
      )
        e.preventDefault();
    };
    root.addEventListener("touchmove", handleMove, { passive: false });
    const stop = () => releaseGrip(root);
    window.addEventListener("blur", stop);
    window.addEventListener("resize", stop);
    return () => {
      window.removeEventListener("blur", stop);
      window.removeEventListener("resize", stop);
      root.removeEventListener("touchmove", handleMove);
      tips.delete(root);
      stop();
    };
  }, []);
  return (
    <>
      {tip &&
        createPortal(
          <div
            className="atlas-grip-tip"
            aria-hidden="true"
            style={{ left: tip.x, top: tip.y }}
          >
            {tip.label} <strong>{tip.value}</strong>
            {tip.limit && <span>{tip.limit}</span>}
          </div>,
          document.body,
        )}
      <defs ref={ref}>
        {(
          [
            [
              "pa-metal",
              ["#aebbcf", "#f7faff", "#d8e3f0", "#b2bed1", "#8595af"],
            ],
            [
              "pa-steel",
              [
                "#778ba9",
                "#c3d1e2",
                "#f7fbff",
                "#d2deed",
                "#9aacc2",
                "#687c97",
              ],
            ],
            ["pa-dark", ["#55677e", "#37485e", "#253347"]],
            [
              "pa-enamel",
              [
                "#143ea0",
                "#2266e8",
                "#448aff",
                "#286fef",
                "#174dc9",
                "#103e9d",
              ],
            ],
            [
              "pa-copper",
              [
                "#a64112",
                "#eb7829",
                "#ffa35a",
                "#f88936",
                "#d05514",
                "#a13609",
              ],
            ],
          ] as const
        ).map(([id, stops]) => (
          <linearGradient
            id={id}
            key={id}
            x2={id === "pa-metal" || id === "pa-dark" ? 0 : 1}
            y2={id === "pa-metal" || id === "pa-dark" ? 1 : 0}
          >
            {stops.map((c, i) => (
              <stop key={i} offset={i / (stops.length - 1)} stopColor={c} />
            ))}
          </linearGradient>
        ))}
        <radialGradient id="pa-ball" cx=".31" cy=".22" r=".82">
          <stop stopColor="#deeaff" />
          <stop offset=".18" stopColor="#71afff" />
          <stop offset=".48" stopColor="#2b79ff" />
          <stop offset=".86" stopColor="#0e41b2" />
          <stop offset="1" stopColor="#386dd8" />
        </radialGradient>
        <radialGradient id="pa-shadow">
          <stop stopColor="#243652" stopOpacity=".23" />
          <stop offset="1" stopColor="#243652" stopOpacity="0" />
        </radialGradient>
        <pattern
          id="pa-knurl"
          width="4"
          height="4"
          patternUnits="userSpaceOnUse"
        >
          <path d="M0 0V4" stroke="#14253c" opacity=".32" />
        </pattern>
      </defs>
    </>
  );
}

function Bolt({ x, y, r = 5 }: { x: number; y: number; r?: number }) {
  return (
    <g transform={at(x, y)}>
      <circle r={r} fill={metal} stroke="#657993" />
      <path
        d={`M${-r * 0.55} ${r * 0.35}L${r * 0.55} ${-r * 0.35}`}
        stroke="#495d78"
        strokeWidth="1.5"
      />
    </g>
  );
}

function Rail({ y = 24 }: { y?: number }) {
  return (
    <g transform={at(330, y)}>
      <rect x="-126" y="2" width="252" height="18" rx="4" fill={dark} />
      <rect
        x="-126"
        width="252"
        height="16"
        rx="3"
        fill={metal}
        stroke="#8397b4"
      />
      <path d="M-116 8H116" stroke="#8091aa" strokeWidth="2" />
      {[-111, 111].map((x) => (
        <Bolt key={x} x={x} y={8} r={4} />
      ))}
      <rect
        x="-18"
        y="-4"
        width="36"
        height="28"
        rx="5"
        fill={dark}
        stroke="#24344a"
      />
      <rect x="-14" y="1" width="28" height="15" rx="2" fill={metal} />
      <Bolt x={0} y={8} />
      <path d="M0 21V34" stroke="#687c98" strokeWidth="7" />
    </g>
  );
}

function Tag({
  x,
  y,
  children,
  color = ink,
  w = 85,
}: {
  x: number;
  y: number;
  children: ReactNode;
  color?: string;
  w?: number;
}) {
  return (
    <g pointerEvents="none" transform={at(x, y)}>
      <rect
        x={-w / 2}
        y="-14"
        width={w}
        height="28"
        rx="7"
        stroke="var(--line)"
        fill={card}
        fillOpacity=".95"
      />
      <text y="5" fontSize="14" fill={color}>
        {children}
      </text>
    </g>
  );
}

// Always use the root SVG transform. A rotating or moving inner group
// would otherwise change the coordinates of a stationary finger.
export function scenePoint(e: PointerEvent<SVGGElement>) {
  const matrix = e.currentTarget.ownerSVGElement?.getScreenCTM();
  if (!matrix) return;
  const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(
    matrix.inverse(),
  );
  if (Number.isFinite(point.x) && Number.isFinite(point.y)) return point;
}

function releaseGrip(root: SVGSVGElement) {
  const grip = grips.get(root);
  if (!grip) return;
  grips.delete(root);
  tips.get(root)?.();
  grip.element.removeAttribute("data-held");
  if (grip.element.hasPointerCapture(grip.id))
    grip.element.releasePointerCapture(grip.id);
}

function drag(
  props: SceneProps,
  model: Model,
  key: string,
  fromPoint: (x: number, y: number) => number,
  description: string,
) {
  const field = model.fields.find((f) => f.key === key)!;
  const { min, max, step, unit } = field;
  const quantize = (v: number) =>
    +clamp(min + Math.round((v - min) / step) * step, min, max).toFixed(6);
  const change = (v: number) => {
    const q = quantize(v);
    if (Number.isFinite(q) && q !== props.p[key]) props.set(key, q);
  };
  const format = (v: number) => (v + " " + unit).trim();
  function show(root: SVGSVGElement, e: PointerEvent<SVGGElement>, v: number) {
    const margin = Math.min(innerWidth * 0.5, 130);
    const outside = v < min - 1e-9 || v > max + 1e-9;
    tips.get(root)?.({
      x: clamp(e.clientX, margin, innerWidth - margin),
      y: e.clientY < 110 ? e.clientY + 45 : e.clientY - 98,
      label: field.label[props.lang],
      value: format(quantize(v)),
      limit: outside
        ? (props.lang ? "超出范围 · " : "Outside range · ") +
          min +
          " – " +
          format(max)
        : undefined,
    });
  }
  function current(e: PointerEvent<SVGGElement>) {
    const root = e.currentTarget.ownerSVGElement;
    const g = root && grips.get(root);
    if (g && g.id === e.pointerId && g.element === e.currentTarget)
      return { root, g };
  }
  function move(e: PointerEvent<SVGGElement>) {
    const active = current(e);
    if (!active) return;
    const { root, g } = active;
    if (
      !g.moved &&
      Math.hypot(e.clientX - g.originX, e.clientY - g.originY) < g.threshold
    )
      return;
    const at = scenePoint(e);
    if (!at) return;
    g.moved = true;
    const v = fromPoint(at.x, at.y) + g.offset;
    if (!Number.isFinite(v)) return;
    show(root, e, v);
    change(v);
  }
  function end(e: PointerEvent<SVGGElement>) {
    const active = current(e);
    if (active) releaseGrip(active.root);
  }
  return {
    role: "slider",
    className: "atlas-grip",
    tabIndex: 0,
    "aria-valuenow": props.p[key],
    "aria-valuetext": format(props.p[key]),
    "aria-valuemin": min,
    "aria-valuemax": max,
    "aria-label": description,
    "aria-description": props.lang
      ? "方向键微调，Page Up 和 Page Down 调十格。Home、End 跳到两端。"
      : "Use arrows for one division, Page Up or Page Down for ten, and Home or End for the limits.",
    style: { touchAction: "none", outlineOffset: "4px" },
    onPointerDown: (e: PointerEvent<SVGGElement>) => {
      const root = e.currentTarget.ownerSVGElement;
      if (!root || !e.isPrimary || e.button !== 0 || grips.has(root)) return;
      const at = scenePoint(e);
      if (!at) return;
      const initial = props.p[key];
      // Grip small handles off-centre without jumping. Broad absolute
      // controls such as a track or dial still accept a distant starting point.
      const delta = initial - fromPoint(at.x, at.y);
      const offset = Math.abs(delta) < 0.08 * (max - min) ? delta : 0;
      e.currentTarget.setPointerCapture(e.pointerId);
      e.currentTarget.setAttribute("data-held", "");
      grips.set(root, {
        id: e.pointerId,
        element: e.currentTarget,
        originX: e.clientX,
        originY: e.clientY,
        initial,
        offset,
        moved: false,
        threshold: e.pointerType === "touch" ? 5 : 2,
      });
      show(root, e, initial);
    },
    onPointerMove: move,
    onPointerUp: (e: PointerEvent<SVGGElement>) => {
      move(e);
      end(e);
    },
    onPointerCancel: end,
    onLostPointerCapture: end,
    onKeyDown: (e: React.KeyboardEvent<SVGGElement>) => {
      const root = e.currentTarget.ownerSVGElement;
      const grip = root && grips.get(root);
      if (e.key === "Escape" && root && grip) {
        releaseGrip(root);
        if (grip.element === e.currentTarget) change(grip.initial);
        return;
      }
      const offset = (
        {
          ArrowRight: 1,
          ArrowUp: 1,
          ArrowDown: -1,
          ArrowLeft: -1,
          PageUp: 10,
          PageDown: -10,
        } as Record<string, number>
      )[e.key];
      if (e.key === "Home" || e.key === "End") {
        e.preventDefault();
        change(e.key === "Home" ? min : max);
      } else if (offset) {
        e.preventDefault();
        change(props.p[key] + offset * step);
      }
    },
  };
}

function Ball({ radius }: { radius: number }) {
  return (
    <>
      <circle r={radius} fill="url(#pa-ball)" stroke="#144dba" />
      <ellipse
        cx={-radius * 0.3}
        cy={-radius * 0.5}
        rx={radius * 0.36}
        ry={radius * 0.15}
        transform="rotate(-30)"
        fill="white"
        opacity=".32"
      />
      <circle r={Math.max(radius, 32)} fill="transparent" />
    </>
  );
}

function Weight({
  x,
  y,
  m,
  warm = false,
}: {
  x: number;
  y: number;
  m: number;
  warm?: boolean;
}) {
  return (
    <g transform={at(x, y)}>
      <rect
        x="-8"
        y="-8"
        width="16"
        height="16"
        rx="4"
        fill={steel}
        stroke="#6a819f"
      />
      <rect
        x="-32"
        width="64"
        height="47"
        rx="7"
        fill={warm ? "url(#pa-copper)" : enamel}
        stroke={warm ? "#b84f15" : "#1243ab"}
      />
      <path d="M-30 6H30M-30 40H30" stroke="white" opacity=".4" />
      <rect
        x="-29"
        y="11"
        width="58"
        height="24"
        rx="4"
        fill="#172847"
        opacity=".63"
      />
      <text y="28" fontSize="13" fill="white">
        {+m.toFixed(2)} kg
      </text>
    </g>
  );
}

export {
  Materials,
  Bolt,
  Rail,
  Tag,
  drag,
  Ball,
  Weight,
  blue,
  ink,
  dim,
  card,
  steel,
  metal,
  dark,
  enamel,
  range,
  at,
  clamp,
};

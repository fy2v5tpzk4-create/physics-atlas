import type { SceneProps } from "../../core/types";
import {
  Tag,
  Ball,
  drag,
  blue,
  ink,
  dim,
  metal,
  steel,
  dark,
  card,
  range,
} from "../../instruments/parts";
import { models, endpoint } from "./models";

function Loop(props: SceneProps) {
  const { p, s, r, lang } = props;
  const t = (en: string, zh: string) => (lang ? zh : en);
  const fmt = (n: number) => String(Number(n.toPrecision(4)));
  const cx = 185,
    cy = 184,
    rad = 132,
    x = cx + rad * Math.sin(s.a),
    y = cy + rad * Math.cos(s.a);
  const { outcome } = endpoint(p.head);
  const E0 = p.mass * p.gravity * p.radius * p.head;
  const length = Math.min(74, (52 * r.support) / (p.mass * p.gravity * 4));
  const angle = 180 - (s.a * 180) / Math.PI;
  const handle = 385 + (233 * (p.head - 0.1)) / 3.9;
  return (
    <>
      <g transform={`translate(${cx} ${cy})`}>
        <rect x="-87" y="143" width="174" height="13" rx="6" fill={dark} />
        {[-1, 1].map((side) => (
          <path
            key={side}
            d={`M${side * 67} 146L${side * 43} 121`}
            stroke={steel}
            strokeWidth="10"
          />
        ))}
        <circle r={rad + 13} stroke="#607490" strokeWidth="13" fill="none" />
        <circle r={rad + 13} stroke={metal} strokeWidth="10" fill="none" />
        {range(36).map((i) => (
          <path
            key={i}
            transform={`rotate(${i * 10})`}
            d={`M0 -151v${i % 9 ? 4 : 10}`}
            stroke={dim}
          />
        ))}
        <circle
          r={rad}
          stroke={blue}
          strokeDasharray="3 6"
          fill="none"
          opacity=".4"
        />
        <circle
          r={rad}
          stroke={blue}
          strokeWidth="3"
          strokeDasharray={`${s.a * rad} 1000`}
          transform="rotate(90) scale(1,-1)"
          fill="none"
        />
        <path
          d={`M0 0L${x - cx} ${y - cy}`}
          stroke={dim}
          strokeDasharray="4 4"
        />
        <circle r="4" fill={ink} />
      </g>
      <Tag x={cx} y={cy - 28} w={116}>
        R = {p.radius} m
      </Tag>
      <Tag x={cx} y={cy + 28} w={126}>
        h = {fmt(r.height)} m
      </Tag>
      <g transform={`translate(${x} ${y}) rotate(${angle})`}>
        {length > 1 && (
          <path
            d={`M0 8v${length}m-5 -7l5 7 5 -7`}
            stroke="#eb813b"
            strokeWidth="3.5"
            fill="none"
          />
        )}
      </g>
      <g transform={`translate(${x} ${y})`}>
        <Ball radius={10} />
      </g>
      <text x={cx} y="371" fill="#d87524">
        {t("Normal force", "支持力")} · {fmt(r.support)} N
      </text>
      <rect
        x="358"
        y="27"
        width="286"
        height="326"
        rx="17"
        fill={card}
        stroke="var(--line)"
      />
      <text x="383" y="58" textAnchor="start">
        {t("Energy height", "等效高度")}
      </text>
      <text x="619" y="58" textAnchor="end" fill={blue}>
        H/R = {p.head}
      </text>
      <path
        d="M385 86H618"
        stroke="var(--line)"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path
        d={`M385 86H${handle}`}
        stroke={blue}
        strokeWidth="7"
        strokeLinecap="round"
      />
      {[1, 2.5].map((n) => (
        <g key={n} transform={`translate(${385 + (233 * (n - 0.1)) / 3.9} 86)`}>
          <path d="M0 8V14" stroke={dim} />
          <text y="29" fontSize="11">
            {n}
          </text>
        </g>
      ))}
      <g
        {...drag(
          props,
          models.energy,
          "head",
          (x) => 0.1 + ((x - 385) * 3.9) / 233,
          t("Energy height H/R", "等效高度 H/R"),
        )}
      >
        <circle cx={handle} cy="86" r="20" fill="transparent" />
        <circle
          cx={handle}
          cy="86"
          r="10"
          fill={blue}
          stroke="white"
          strokeWidth="2"
        />
      </g>
      {[
        [t("Kinetic", "动能"), r.kinetic, blue],
        [t("Potential", "势能"), r.potential, "#0caa91"],
        [t("Total", "机械能"), r.total, ink],
      ].map(([label, value, color], i) => (
        <g key={i} transform={`translate(385 ${148 + 51 * i})`}>
          <text textAnchor="start" fill={String(color)}>
            {label}
          </text>
          <text x="233" textAnchor="end">
            {fmt(+value)} J
          </text>
          <rect y="10" width="233" height="10" rx="5" fill="var(--line)" />
          <rect
            y="10"
            width={233 * Math.min(1, +value / E0)}
            height="10"
            rx="5"
            fill={String(color)}
          />
        </g>
      ))}
      <rect
        x="377"
        y="294"
        width="248"
        height="39"
        rx="11"
        fill={blue}
        opacity=".09"
      />
      <text x="501" y="318" fill={ink}>
        {s.done
          ? [
              t("Turning point", "到达折返点"),
              t("Contact lost", "脱离轨道"),
              t("One full loop", "完成整圈"),
            ][outcome - 1]
          : t("Speed", "当前速率") + " · " + fmt(r.speed) + " m/s"}
      </text>
    </>
  );
}
export const scenes = { energy: Loop };

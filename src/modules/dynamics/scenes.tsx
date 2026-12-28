import { useMemo } from "react";
import type { SceneProps } from "../../core/types";
import {
  Bolt,
  Tag,
  at,
  blue,
  card,
  dark,
  dim,
  drag,
  enamel,
  metal,
  range,
  steel,
} from "../../instruments/parts";
import { ballAt, flight, models } from "./models";

const amber = "#d97706",
  cyan = "#08939a";
const fmt = (v: number) => Number(v.toPrecision(4));
function Projectile(props: SceneProps) {
  const { p, s, r, lang } = props;
  const { scale, left, ref, trial } = useMemo(() => {
    const comparison = { ...p, angle: p.reference, drag: 0 };
    const second = flight(comparison),
      first = flight(p);
    const width = Math.max(first.range, second.range);
    const scale = Math.min(
      524 / Math.max(1, width),
      219 / Math.max(first.peak, second.peak, 0.25),
    );
    return {
      scale,
      left: 70 + (524 - scale * width) / 2,
      ref: { params: comparison, ...second },
      trial: first,
    };
  }, [p]);
  const project = (params: typeof p, t: number) => {
    const pt = ballAt(params, t);
    return [left + pt.x * scale, 312 - pt.height * scale];
  };
  const trace = (params: typeof p, time: number) =>
    range(81)
      .map((i) => project(params, (time * i) / 80).join(","))
      .join(" ");
  const dialX = 113 + 42 * Math.cos((p.angle * Math.PI) / 180),
    dialY = 110 - 42 * Math.sin((p.angle * Math.PI) / 180);
  const maxY = Math.max(ref.peak, trial.peak);
  const ballX = left + scale * r.x,
    ballY = 312 - scale * r.height;
  return (
    <>
      <g>
        <path
          d="M70 312H615M70 312V93"
          stroke={dim}
          strokeWidth="1.5"
          fill="none"
        />
        <text x="40" y="68" fill={dim}>
          y / m
        </text>
        <text x="632" y="296" fill={dim}>
          x / m
        </text>
        {maxY * scale > 24 && (
          <>
            <path
              d={`M65 ${312 - scale * maxY}H603`}
              stroke={dim}
              strokeDasharray="2 6"
              opacity=".6"
            />
            <text x={38} y={317 - scale * maxY} fill={dim}>
              {fmt(maxY)}
            </text>
          </>
        )}
        <text x={left} y={334} fill={dim}>
          0
        </text>
        <path
          d={`M${left} 312v${-p.height * scale}`}
          stroke={steel}
          strokeWidth="9"
        />
        {trial.range * scale > 65 && (
          <>
            <path
              d={`M${left + trial.range * scale} 312v7`}
              stroke={dim}
              strokeWidth={2}
            />
            <text x={left + trial.range * scale} y="335" fill={blue}>
              {fmt(trial.range)}
            </text>
          </>
        )}
        <g transform="translate(0,-62)">
          <text x="75" y="97" fill={blue}>
            {p.angle}°
          </text>
          <path
            d="M113 68A42 42 0 0 1 155 110"
            stroke={dim}
            strokeWidth={2}
            strokeDasharray="2 5"
            fill="none"
          />
          <path
            d="M113 110H165M113 110V68"
            stroke={dim}
            strokeWidth={1.6}
            fill="none"
          />
          <path
            d={`M113 110L${dialX} ${dialY}`}
            stroke={blue}
            strokeWidth={4}
          />
          <Bolt x={113} y={110} />
          <g
            {...drag(
              props,
              models.projectile,
              "angle",
              (x, y) =>
                (Math.atan2(Math.max(0, 48 - y), Math.max(0, x - 113)) * 180) /
                Math.PI,
              lang ? "改变抛出角度" : "Adjust release angle",
            )}
          >
            <circle cx={dialX} cy={dialY} r="19" fill="transparent" />
            <circle
              cx={dialX}
              cy={dialY}
              r="9"
              fill={enamel}
              stroke="#fff"
              strokeWidth="2"
            />
          </g>
        </g>
        <path d="M225 38h34" stroke={blue} strokeWidth={3} />
        <text x="319" y="43">
          {lang ? "本次抛球" : "Trial"} · {p.angle}°
        </text>
        <path
          d="M398 38h34"
          stroke={amber}
          strokeDasharray="6 4"
          strokeWidth={3}
        />
        <text x="523" y="43">
          {lang ? "真空对照" : "Vacuum"} · {p.reference}°
        </text>
        <polyline
          points={trace(ref.params, ref.flightTime)}
          stroke={amber}
          strokeWidth={2.7}
          strokeDasharray="7 5"
          fill="none"
        />
        <polyline
          points={trace(p, trial.flightTime)}
          stroke={blue}
          strokeWidth="3"
          fill="none"
          opacity=".35"
        />
        <polyline
          points={trace(p, s.t)}
          stroke={blue}
          strokeWidth="3"
          fill="none"
        />
        <g transform={at(ballX, ballY)} pointerEvents="none">
          <circle r="11" fill="url(#pa-ball)" stroke={card} strokeWidth="2" />
          <path
            d="M-9 -4Q3 -1 -1 10M0 -10Q-2 -4 9 3"
            stroke="white"
            fill="none"
            opacity=".85"
          />
        </g>
        <Tag x={182} y={365} w={239}>
          vₓ = {fmt(r.vx)} m/s
        </Tag>
        <Tag x={467} y={365} w={239}>
          vᵧ = {fmt(r.vy)} m/s
        </Tag>
      </g>
    </>
  );
}

function Arrow({
  x,
  y,
  dx,
  dy,
  color,
}: {
  x: number;
  y: number;
  dx: number;
  dy: number;
  color: string;
}) {
  if (!dx && !dy) return null;
  return (
    <g
      transform={`${at(x, y)} rotate(${(Math.atan2(dy, dx) * 180) / Math.PI})`}
    >
      <path d={`M0 0H${Math.hypot(dx, dy)}`} stroke={color} strokeWidth="4" />
      <path
        d="M0 0l-10 -6v12Z"
        fill={color}
        transform={at(Math.hypot(dx, dy), 0)}
      />
    </g>
  );
}

function Newton(props: SceneProps) {
  const { p, r, lang } = props;
  const x = 330 + 111 * r.position;
  const n = Math.round((p.mass - 0.5) / 0.25);
  return (
    <>
      <rect x="107" y="21" width="446" height="66" rx="12" fill={dark} />
      <rect x="120" y="31" width="176" height="46" rx="6" fill="#0d1f31" />
      <text x="208" y="60" fill="#81f4da" fontSize="19">
        F = {p.pull.toFixed(1)} N
      </text>
      <path
        d="M322 55H530"
        stroke="#879dbb"
        strokeWidth={7}
        strokeLinecap="round"
      />
      {range(11).map((i) => (
        <path key={i} d={`M${322 + 20.8 * i} 44v-6`} stroke="#dbeafc" />
      ))}
      <text x="322" y="77" fill="#fff" fontSize={12}>
        −10
      </text>
      <text x="426" y="77" fill="#fff" fontSize={12}>
        0
      </text>
      <text x="530" y="77" fill="#fff" fontSize={12}>
        10
      </text>
      <g
        {...drag(
          props,
          models.newton,
          "pull",
          (x) => (x - 426) / 10.4,
          lang ? "传感器拉力" : "Applied force",
        )}
      >
        <circle cx={426 + p.pull * 10.4} cy="55" r="20" fill="transparent" />
        <circle
          cx={426 + p.pull * 10.4}
          cy="55"
          r="11"
          fill={enamel}
          stroke="#fff"
          strokeWidth="2.5"
        />
      </g>
      <text x="86" y="120" fill={blue}>
        {lang ? "外力" : "Applied"}
      </text>
      <text x="86" y="151" fill={amber}>
        {lang ? "摩擦力" : "Friction"}
      </text>
      <path d="M330 98V162" stroke={dim} strokeDasharray="3 4" fill="none" />
      <Arrow x={330} y={115} dx={p.pull * 17} dy={0} color={blue} />
      <Arrow x={330} y={146} dx={r.friction * 17} dy={0} color={amber} />
      <text x="578" y="120" fill={blue}>
        {fmt(p.pull)} N
      </text>
      <text x="578" y="151" fill={amber}>
        {fmt(r.friction)} N
      </text>
      <rect x="34" y="268" width="592" height="23" rx="6" fill={dark} />
      <rect
        x="34"
        y="268"
        width="592"
        height="14"
        rx="4"
        fill={metal}
        stroke="#8090a9"
      />
      {[52, 608].map((xx) => (
        <Bolt key={xx} x={xx} y={275} />
      ))}
      {range(41).map((i) => (
        <g transform={at(108 + 11.1 * i, 268)} key={i}>
          <path
            d={`M0 0v${i % 10 === 0 ? 13 : i % 5 ? 5 : 9}`}
            stroke="#41546b"
          />
          {i % 10 === 0 && <text y={45}>{i / 10 - 2} m</text>}
        </g>
      ))}
      <g transform={at(x, 0)}>
        {range(n).map((i) => (
          <rect
            key={i}
            x={-42 + 44 * (i % 2)}
            y={215 - 8 * Math.floor(i / 2)}
            width={40}
            height={8}
            rx="2"
            fill="url(#pa-copper)"
            stroke="#934616"
          />
        ))}
        <rect x="-55" y="223" width="110" height="32" rx="8" fill={enamel} />
        <text fill="#fff" y={244}>
          {p.mass} kg
        </text>
        {[-36, 36].map((dx) => (
          <g key={dx}>
            <circle cx={dx} cy="255" r="13" fill={dark} />
            <Bolt x={dx} y={255} r={7} />
          </g>
        ))}
        <path d="M-6 253H6L0 268Z" fill="#db4453" />
      </g>
      <Tag x={205} y={353} w={217}>
        ΣF = {fmt(r.net)} N
      </Tag>
      <Tag x={456} y={353} w={217}>
        a = {fmt(r.acceleration)} m/s²
      </Tag>
    </>
  );
}

function Hydraulic(props: SceneProps) {
  const { p, r, lang } = props;
  const y1 = 109 + 12 * p.stroke,
    y2 = 229 - 12 * r.lift;
  const w1 = 40 * Math.sqrt(p.small),
    w2 = 40 * Math.sqrt(p.large);
  function cylinder(x: number, y: number, w: number, initial: number) {
    return (
      <g transform={at(x, 0)}>
        <rect
          x={-w / 2}
          y={y}
          width={w}
          height={312 - y}
          fill="#35b8d4"
          fillOpacity=".67"
        />
        <path
          d={`M${-w / 2} 83V312H${w / 2}V83`}
          stroke={steel}
          strokeWidth={12}
          fill="none"
        />
        <rect x="-12.5" y={298} width={25} height={21} fill="#4cc1d9" />
        <rect
          x={-w / 2 + 6}
          y={y + 1}
          width="9"
          height={303 - y}
          rx="4"
          fill="white"
          opacity=".3"
        />
        <path
          d={`M${-w / 2} ${initial}h${w}`}
          stroke={dim}
          strokeWidth="2"
          strokeDasharray="5 5"
        />
        <rect x="-10" y={y - 55} width={20} height="53" fill={steel} />
        <rect
          x={-w / 2 + 2}
          y={y - 18}
          width={w - 4}
          height={18}
          rx="3"
          fill={metal}
          stroke="#516587"
        />
        <path
          d={`M${-w / 2 + 3} ${y - 3}h${w - 6}`}
          stroke="#29445e"
          strokeWidth={4}
        />
        <rect x="-31" y={y - 63} width="62" height="12" rx="4" fill={enamel} />
      </g>
    );
  }
  return (
    <>
      <path
        d="M145 315V320H465V315"
        stroke={dark}
        strokeWidth={36}
        fill="none"
        strokeLinejoin="round"
      />
      <path
        d="M145 315V320H465V315"
        stroke="#4cc1d9"
        strokeWidth={25}
        fill="none"
        strokeLinejoin="round"
      />
      {cylinder(145, y1, w1, 109)}
      <g
        {...drag(
          props,
          models.hydraulic,
          "stroke",
          (_, y) => (y - 100) / 12,
          lang ? "输入活塞行程" : "Input piston travel",
        )}
      >
        <rect
          x={145 - w1 / 2}
          y={y1 - 25}
          width={w1}
          height="32"
          fill="transparent"
        />
      </g>
      {cylinder(465, y2, w2, 229)}
      <Arrow x={145} y={y1 - 94} dx={0} dy={p.force ? 30 : 0} color={blue} />
      <Arrow x={465} y={y2 - 64} dx={0} dy={p.force ? -30 : 0} color={cyan} />
      <Tag x={72} y={y1 - 62} w={77}>
        {p.force} N
      </Tag>
      <Tag x={547} y={y2 - 62} w={89}>
        {fmt(r.output)} N
      </Tag>
      <g transform={at(295, 0)}>
        <path d="M0 108V229" stroke={dim} />
        {range(11).map((i) => (
          <path key={i} d={`M-5 ${109 + i * 12}h10`} stroke={dim} />
        ))}
        <text y="92" fill={dim}>
          cm
        </text>
        <text y="113" x="-32" fill={dim}>
          0
        </text>
        <text y="234" x="-32" fill={dim}>
          10
        </text>
        <path d={`M-7 ${y1}l-11 -6v12Z`} fill={blue} />
        <path d={`M7 ${y2}l11 -6v12Z`} fill={cyan} />
        <path d="M0 320V281" stroke={steel} strokeWidth={14} />
        <rect x="-54" y="249" width="108" height="35" rx="7" fill={dark} />
        <text y="272" fill="#81f4da">
          {fmt(r.pressure / 1000)} kPa
        </text>
      </g>
      <Tag x={145} y={364} w={174}>
        A₁ = {p.small} cm²
      </Tag>
      <Tag x={465} y={364} w={174}>
        A₂ = {p.large} cm²
      </Tag>
    </>
  );
}
export const scenes = {
  projectile: Projectile,
  newton: Newton,
  hydraulic: Hydraulic,
};

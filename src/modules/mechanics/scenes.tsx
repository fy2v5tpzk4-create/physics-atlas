import type { SceneProps } from "../../core/types";
import { Bolt, drag, Tag } from "../../instruments/parts";
import { models } from "./models";

const steel = "url(#pa-steel)",
  metal = "url(#pa-metal)",
  blue = "url(#pa-enamel)",
  dark = "url(#pa-dark)",
  copper = "url(#pa-copper)";
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const at = (x: number, y: number) => "translate(" + x + " " + y + ")";
const signed = (x: number) =>
  Math.abs(x) < 0.0005 ? "0" : (x > 0 ? "+" : "") + Number(x.toFixed(3));

function Incline(props: SceneProps) {
  const { lang, p, r } = props;
  const radians = (p.angle * Math.PI) / 180;
  const dx = 460 - 210 * Math.tan(radians),
    dy = dx * Math.tan(radians);
  const length = Math.hypot(dx, dy);
  const baseX = 554,
    baseY = 316,
    blockX = length * (0.5 + r.displacement / 10);
  const knob = lang
    ? "倾角，拖动或按方向键"
    : "Slope angle, drag or use arrow keys";
  const result = lang
    ? r.sliding
      ? "滑动摩擦"
      : "静摩擦"
    : r.sliding
      ? "Kinetic friction"
      : "Static friction";
  const drive = p.force + p.mass * p.gravity * Math.sin(radians);
  const scale = 74 / Math.max(1, Math.abs(drive), r.threshold);
  return (
    <>
      <Tag x={117} y={39} w={170}>
        {result}
      </Tag>
      <g transform={at(528, 32)}>
        <rect
          x="-100"
          y="-16"
          width="200"
          height="112"
          rx="13"
          fill="var(--card)"
          stroke="var(--line)"
        />
        <text y="6">{lang ? "沿斜面方向 · N" : "Along slope · N"}</text>
        <path d="M0 35V50 M0 76V94" stroke="var(--muted)" />
        {[drive, r.friction].map((value, i) => (
          <g key={i} transform={at(0, 26 + 42 * i)}>
            <text
              fontSize="13"
              y="3"
              x="-82"
              textAnchor="start"
              fill="var(--muted)"
            >
              {i ? (lang ? "摩擦力" : "Friction") : lang ? "驱动力" : "Drive"}
            </text>
            <text y="3" x="82" textAnchor="end">
              {signed(value)}
            </text>
            <rect
              x="-83"
              y="11"
              width="166"
              height="9"
              rx="4"
              fill="var(--line)"
            />
            <rect
              x={Math.min(0, value * scale)}
              y="11"
              width={Math.abs(value) * scale}
              height="9"
              rx="3"
              fill={i ? copper : blue}
            />
          </g>
        ))}
      </g>
      <ellipse cx="332" cy="351" rx="299" ry="16" fill="url(#pa-shadow)" />
      <path d="M63 333H586V348H63Z" fill={metal} stroke="#6e819d" />
      {[73, 519].map((x) => (
        <rect key={x} x={x} y="348" width="55" height="7" rx="2" fill={dark} />
      ))}
      <g transform={at(baseX - dx, baseY - dy)}>
        <rect
          x="-8"
          width="16"
          height={dy + 17}
          fill={steel}
          stroke="#8596ac"
        />
        <rect
          x="-11"
          y={dy / 2 + 11}
          width="22"
          height={dy / 2 + 6}
          rx="2"
          fill={steel}
          stroke="#647493"
        />
        <rect
          x="-13"
          y={dy / 2 + 10}
          width="26"
          height="6"
          rx="2"
          fill={dark}
        />
        <rect x="-20" y={dy + 10} width="40" height="9" rx="2" fill={dark} />
      </g>
      <g transform={at(baseX - dx, baseY - dy) + " rotate(" + p.angle + ")"}>
        <rect
          x="-5"
          y="-10"
          width={length + 13}
          height="24"
          rx="4"
          fill={dark}
        />
        <rect x="0" y="-9" width={length} height="19" fill={metal} />
        {range(81).map((i) => (
          <path
            key={i}
            d={`M${length * (0.1 + i / 100)} -8v${i % 10 ? (i % 5 ? 4 : 7) : 13}`}
            stroke="#3d4c65"
          />
        ))}
        <rect
          x={length / 2 - 1.5}
          y="-9"
          width="3"
          height="19"
          fill="#2867ed"
        />
        <g transform={at(blockX, -10)}>
          <rect
            x="-30"
            y="-39"
            width="60"
            height="38"
            rx="5"
            fill={blue}
            stroke="#174499"
          />
          <rect
            x="-28"
            y="-35"
            width="56"
            height="28"
            rx="3"
            fill="#142d6d"
            fillOpacity=".65"
          />
          <text y="-16" fill="white">
            {p.mass} kg
          </text>
          <rect x="-28" y="-4" width="56" height="4" rx="1" fill={copper} />
        </g>
        <g
          transform="translate(-24 0)"
          {...drag(
            props,
            models.incline,
            "angle",
            (x, y) =>
              (Math.atan2(baseY - y, Math.max(1, baseX - x)) * 180) / Math.PI,
            knob,
          )}
        >
          <title>{knob}</title>
          <rect x="-14" y="-9" width="39" height="18" rx="5" fill={dark} />
          <circle r="20" fill={blue} stroke="#1f4fae" />
          <path
            d="M-6 -4L0 -10L6 -4 M-6 4L0 10L6 4"
            stroke="white"
            strokeWidth="2.4"
            fill="none"
          />
          <circle r="30" fill="transparent" />
        </g>
      </g>
      <path d="M534 334L545 310H563L574 334Z" fill={metal} stroke="#7487a3" />
      <Bolt x={554} y={316} r={9} />
      <Tag x={602} y={303} w={67}>
        {p.angle}°
      </Tag>
      <text x={329} y={377}>
        x = {signed(r.displacement)} m
      </text>
    </>
  );
}

function Cart({
  x,
  name,
  color,
  v,
}: {
  x: number;
  name: string;
  color: string;
  v: number;
}) {
  return (
    <g transform={at(330 + 58 * x, 241)}>
      <rect x="-29" width="58" y="-35" height="12" rx="3" fill={dark} />
      <rect
        x="-26"
        y="-64"
        width="52"
        height="38"
        rx="6"
        fill={color}
        stroke="#3f536e"
      />
      <rect
        x="-18"
        y="-58"
        width="36"
        height="26"
        rx="4"
        fill="#183054"
        fillOpacity=".8"
      />
      <text y="-39" fontSize={18} fill="white">
        {name}
      </text>
      {[-16, 16].map((w) => (
        <g
          key={w}
          transform={
            at(w, -12) + " rotate(" + (((x * 58) / 12) * 180) / Math.PI + ")"
          }
        >
          <circle r="12" fill={dark} />
          <circle r="8" fill={steel} />
          <Bolt x={0} y={0} r={4} />
        </g>
      ))}
      {Math.abs(v) > 0.000001 && (
        <path
          d="M-16 0H15M7 -8L15 0L7 8"
          fill="none"
          stroke="var(--ink)"
          strokeLinecap="round"
          strokeWidth="3"
          transform={"translate(0 -82) scale(" + Math.sign(v) + " 1)"}
        />
      )}
    </g>
  );
}

function Collision(props: SceneProps) {
  const { lang, p, r } = props;
  return (
    <>
      {["A", "B"].map((name, i) => {
        const centre = i ? 489 : 171;
        const key = i ? "velocity2" : "velocity1";
        const color = i ? copper : blue;
        const label = lang
          ? name + " 初速度，拖动或按方向键"
          : "Initial velocity " + name + ", drag or use arrow keys";
        return (
          <g key={name} transform={at(centre, 40)}>
            <rect
              x="-136"
              y="-26"
              width="272"
              height="117"
              rx="12"
              stroke="var(--line)"
              fill="var(--card)"
            />
            <circle cx="-115" r="8" fill={color} />
            <text x="-98" y="5" textAnchor="start">
              {name} · {i ? p.mass2 : p.mass1} kg
            </text>
            <text x="116" y="5" textAnchor="end">
              v = {signed(i ? r.v2 : r.v1)} m/s
            </text>
            <g
              {...drag(
                props,
                models.collision,
                key,
                (x) => (x - centre) / 35,
                label,
              )}
            >
              <title>{label}</title>
              <path
                d="M-105 38H105"
                stroke="#7185a1"
                strokeWidth="6"
                strokeLinecap="round"
              />
              {range(7).map((j) => (
                <path
                  key={j}
                  d={"M" + (j - 3) * 35 + " 27v6"}
                  stroke="var(--muted)"
                />
              ))}
              <circle
                cx={p[key] * 35}
                cy="38"
                r="13"
                fill={color}
                stroke="#4f5c76"
              />
              <circle cx={p[key] * 35} cy="38" r="5" fill={metal} />
              <rect
                x="-130"
                y="15"
                width="260"
                height="50"
                fill="transparent"
              />
            </g>
            <text x="-105" y="74" fill="var(--muted)">
              −3
            </text>
            <text y="74">
              {lang ? "初速度" : "Initial"} {signed(p[key])} m/s
            </text>
            <text x="105" y="74" fill="var(--muted)">
              +3
            </text>
          </g>
        );
      })}
      <ellipse cx="330" cy="292" rx="306" ry="20" fill="url(#pa-shadow)" />
      {[90, 570].map((x) => (
        <g key={x} transform={at(x, 274)}>
          <rect x="-23" width="46" height="13" fill={steel} />
          <rect x="-33" width="66" y="13" height="8" rx="3" fill={dark} />
        </g>
      ))}
      <rect
        x="34"
        y="241"
        width="592"
        height="36"
        rx="5"
        fill={metal}
        stroke="#6f809b"
      />
      {range(101).map((i) => (
        <path
          key={i}
          d={`M${40 + 5.8 * i} 242v${i % 10 ? (i % 5 ? 4 : 8) : 13}`}
          stroke="#445269"
        />
      ))}
      {range(11).map((i) => (
        <text x={40 + 58 * i} key={i} y="271" fill="#1d3048" fontSize="13">
          {i - 5}
        </text>
      ))}
      <text x="642" y="268">
        m
      </text>
      <Cart x={r.x1} name="A" color={blue} v={r.v1} />
      <Cart x={r.x2} name="B" color={copper} v={r.v2} />
      <Tag x={330} y={328} w={196}>
        {r.hit
          ? p.restitution === 0
            ? lang
              ? "完全非弹性碰撞"
              : "Stuck together"
            : lang
              ? "碰撞后"
              : "After impact"
          : lang
            ? "尚未碰撞"
            : "No impact yet"}
      </Tag>
      <text x="330" y="370">
        Σp = {signed(r.momentum)} kg·m/s · ΣEₖ = {Number(r.kinetic.toFixed(3))}{" "}
        J
      </text>
    </>
  );
}

export const scenes = { incline: Incline, collision: Collision };

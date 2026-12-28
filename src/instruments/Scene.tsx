import { scenes as builder } from "../modules/builder/scenes";
import { scenes as energy } from "../modules/energy/scenes";
import { scenes as electromagnetism } from "../modules/electromagnetism/scenes";
import { scenes as thermal } from "../modules/thermal/scenes";
import { scenes as dynamics } from "../modules/dynamics/scenes";
import { scenes as waves } from "../modules/waves/scenes";
import { scenes as lightguide } from "../modules/lightguide/scenes";
import { scenes as optics } from "../modules/optics/scenes";
import { scenes as circuits } from "../modules/circuits/scenes";
import { scenes as fluids } from "../modules/fluids/scenes";
import { scenes as mechanics } from "../modules/mechanics/scenes";
import type { SceneProps, Id } from "../core/types";
import { models } from "../engine";
import {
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
} from "./parts";
function Pendulum(props: SceneProps) {
  const { s, p, r, lang } = props;
  // Adjust framing to fit the swing while keeping the instrument readable.
  const length = 224 * Math.pow(p.length, 0.24),
    radius = 18 + Math.cbrt(p.mass) * 9;
  const theta = s.theta,
    deg = r.angle,
    end = (Math.abs(p.angle) * Math.PI) / 180;
  const x = 330 + length * Math.sin(theta),
    y = 58 + length * Math.cos(theta);
  const arc = (l: number, a: number, b: number) =>
    `M${l * Math.sin(a)} ${l * Math.cos(a)}A${l} ${l} 0 0 ${a > b ? 1 : 0} ${l * Math.sin(b)} ${l * Math.cos(b)}`;

  const hint = lang
    ? "拖动摆球调整初始角度"
    : "Drag bob to change release angle";
  return (
    <>
      <g transform={at(330, 58)}>
        <path
          d={arc(length, -end, end)}
          stroke={blue}
          strokeWidth="1.7"
          strokeDasharray="5 5"
          fill="none"
          opacity=".68"
        />
        {[-1, 1].map((i) => (
          <circle
            key={i}
            cx={i * length * Math.sin(end)}
            cy={length * Math.cos(end)}
            r="4"
            fill={blue}
          />
        ))}
        <path
          d={`M0 0V${length + 34}`}
          stroke={dim}
          strokeWidth="1.5"
          strokeDasharray="6 5"
        />
        <path
          d={arc(72, -Math.PI / 2, Math.PI / 2)}
          stroke={dim}
          fill="none"
          opacity=".45"
        />
        {range(37).map((i) => (
          <path
            key={i}
            transform={`rotate(${5 * i - 90})`}
            d={i % 3 ? "M0 72v-5" : "M0 72v-10"}
            stroke={dim}
            strokeWidth={i % 3 ? 1 : 1.5}
          />
        ))}
        <path d={arc(72, 0, theta) + "L0 0Z"} fill={blue} opacity=".12" />
        <path
          d={arc(72, 0, theta)}
          stroke={blue}
          strokeWidth="2.5"
          fill="none"
        />
        <g transform={`rotate(${-deg})`}>
          <path d={`M0 0V${length}`} stroke={ink} strokeWidth="2.6" />
          <rect
            x="-5"
            y={length - radius - 8}
            width="10"
            height="12"
            rx="3"
            fill={steel}
            stroke="#73809a"
          />
        </g>
        <circle r="9" fill={dark} />
        <Bolt x={0} y={0} />
      </g>
      <Rail />
      <path d="M184 32H204" stroke={dim} strokeDasharray="3 3" />
      <Tag x={137} y={32} w={94}>
        L = {p.length.toFixed(2)} m
      </Tag>
      <Tag
        x={330 + 106 * Math.sin(theta * 0.5)}
        y={58 + 106 * Math.cos(theta * 0.5)}
        w={69}
        color={blue}
      >
        {deg.toFixed(1)}°
      </Tag>
      <g
        {...drag(
          props,
          models.pendulum,
          "angle",
          (a, b) => (Math.atan2(a - 330, Math.max(0, b - 58)) * 180) / Math.PI,
          hint,
        )}
      >
        <title>{hint}</title>
        <g transform={at(x, y)}>
          <Ball radius={radius} />
        </g>
      </g>
      <Tag x={x} y={y + radius + 23}>
        {p.mass.toFixed(2)} kg
      </Tag>
    </>
  );
}

function Fall(props: SceneProps) {
  const { p, s, r, lang } = props;
  const top = Math.max(
    100,
    Math.ceil((100 + Math.min(0, p.velocity) ** 2 / (2 * p.gravity)) / 10) * 10,
  );
  const scale = 270 / top,
    height = (v: number) => 342 - scale * v;
  const y = height(s.y),
    start = height(p.height),
    radius = 17 + 6 * Math.cbrt(p.mass);
  const hint = lang ? "拖动物体调整高度" : "Drag ball to change release height";
  const v = Math.abs(r.velocity),
    sign = Math.sign(r.velocity);
  return (
    <>
      <rect
        x="209"
        y="62"
        width="46"
        height="290"
        rx="4"
        fill={steel}
        stroke="#8195af"
      />
      {range(Math.round(top / 2) + 1).map((i) => (
        <g key={i} transform={at(254, height(2 * i))}>
          <path d={i % 5 ? "M0 0h-8" : "M0 0h-16"} stroke="#374b68" />
          {i % 5 === 0 && (
            <text x="-29" y={i === 0 ? -2 : 4} fill="#22354e" fontSize="11">
              {2 * i}
            </text>
          )}
        </g>
      ))}
      <text x="232" y="48">
        m
      </text>
      <path
        d={`M255 ${start}H355V342`}
        stroke={dim}
        strokeDasharray="5 5"
        strokeWidth="1.5"
        fill="none"
      />
      <path d={`M255 ${y}H355`} stroke={blue} strokeWidth="2" />
      <rect
        x="156"
        y="342"
        width="368"
        height="19"
        rx="5"
        fill={metal}
        stroke="#7186a1"
      />
      <rect x="167" y="361" width="346" height="6" rx="2" fill={dark} />
      <ellipse
        cx="355"
        cy="342"
        rx={40 + s.y * 0.4}
        ry="6"
        fill="url(#pa-shadow)"
        opacity={1 / (1 + s.y * 0.08)}
      />
      <Tag x={460} y={47} w={120}>
        {p.air ? (lang ? "空气" : "Air") : lang ? "真空" : "Vacuum"} ·{" "}
        {+p.mass.toFixed(2)} kg
      </Tag>
      <Tag x={147} y={y} color={blue} w={102}>
        {s.y.toFixed(2)} m
      </Tag>
      {v > 0.001 && (
        <g transform={at(416, clamp(y - radius, 80, 282))}>
          <g transform={`scale(1 ${sign})`} fill={blue}>
            <path
              d={`M0 0v${Math.min(v * 2, 46)}`}
              stroke={blue}
              strokeWidth="3"
            />
            <path transform={at(0, Math.min(v * 2, 46))} d="M-6 0H6L0 10Z" />
          </g>
          <text x="20" y="5" textAnchor="start">
            {r.velocity.toFixed(2)} m/s
          </text>
        </g>
      )}
      <g
        {...drag(
          props,
          models.fall,
          "height",
          (_, b) => (342 - b - radius) / scale,
          hint,
        )}
      >
        <title>{hint}</title>
        <g transform={at(355, y - radius)}>
          <Ball radius={radius} />
        </g>
      </g>
    </>
  );
}

function Spring(props: SceneProps) {
  const { p, s, r, lang } = props;
  const dy = 428 * s.x,
    y = 145 + dy,
    pitch = (60 + dy) / 11;
  const hint = lang
    ? "拖动砝码设置对应平衡位置的质量"
    : "Drag weight to set mass from equilibrium extension";
  return (
    <>
      <Rail />
      <rect
        x="205"
        y="132"
        width="45"
        height="200"
        rx="4"
        fill={steel}
        stroke="#8293af"
      />
      {range(41).map((i) => (
        <g key={i} transform={at(249, 145 + 4.28 * i)}>
          <path d={i % 5 ? "M0 0h-8" : "M0 0h-16"} stroke="#334966" />
          {i % 5 === 0 && (
            <text x="-29" y="4" fontSize="12" fill="#1f3450">
              {i}
            </text>
          )}
        </g>
      ))}
      <text x="227" y="120">
        cm
      </text>
      <path
        d={`M250 145H476M330 58V68L352 76M330 ${y}v-8l22 -1`}
        stroke="#788aa5"
        strokeWidth="2"
        fill="none"
      />
      {r.equilibrium <= 0.4 && (
        <g transform={at(0, 145 + 428 * r.equilibrium)}>
          <path
            d="M250 0H475"
            strokeDasharray="5 5"
            stroke={dim}
            strokeWidth="1.5"
          />
          <text x="495" y="5" textAnchor="start">
            {lang ? "平衡位置" : "Equilibrium"}
          </text>
        </g>
      )}
      {range(11).map((i) => (
        <path
          key={i}
          transform={at(330, 76 + pitch * i)}
          d={`M22 0L-22 ${pitch * 0.5}`}
          stroke="#677c9a"
          strokeWidth="4"
          strokeLinecap="round"
        />
      ))}
      {range(11).map((i) => (
        <path
          key={i}
          transform={at(330, 76 + pitch * i)}
          d={`M-22 ${pitch * 0.5}L22 ${pitch}`}
          stroke={steel}
          strokeWidth="4"
          strokeLinecap="round"
        />
      ))}
      <path d={`M250 ${y}H330`} stroke={blue} strokeWidth="2" />
      <Tag x={139} y={y} color={blue}>
        {(s.x * 100).toFixed(2)} cm
      </Tag>
      <g
        {...drag(
          props,
          models.spring,
          "mass",
          (_, b) => (((b - 169) / 428) * p.k) / p.gravity,
          hint,
        )}
      >
        <title>{hint}</title>
        <Weight x={330} y={y} m={p.mass} />
      </g>
      <Tag x={471} y={88} w={127}>
        k = {p.k} N/m
      </Tag>
    </>
  );
}

function Lever(props: SceneProps) {
  const { p, lang } = props;
  const pos = (a: number) => 60 + a * 270,
    value = (x: number) => (x - 60) / 270;
  const pivot = pos(p.pivot);
  return (
    <>
      <ellipse cx={pivot} cy="245" rx="64" ry="10" fill="url(#pa-shadow)" />
      <g
        {...drag(
          props,
          models.lever,
          "pivot",
          value,
          lang ? "拖动支点" : "Drag pivot",
        )}
      >
        <g transform={at(pivot, 160)}>
          <path
            d="M0 0L-39 78H39Z"
            fill={steel}
            stroke="#758aa6"
            strokeWidth="2"
          />
          <path d="M0 32L-16 66H16Z" fill={dark} />
          <rect x="-49" y="74" width="98" height="13" rx="4" fill={dark} />
          <path d="M-42 77H42" stroke="#c1d3e8" />
        </g>
      </g>
      <rect
        x="48"
        y="137"
        width="564"
        height="39"
        rx="3"
        fill={metal}
        stroke="#627993"
      />
      {range(101).map((i) => (
        <g key={i} transform={at(pos(i / 50), 138)}>
          <path d={i % 5 ? "M0 0v7" : "M0 0v14"} stroke="#364960" />
          {i % 10 === 0 && (
            <text y="30" fill="#162946" fontSize="12">
              {i / 50}
            </text>
          )}
        </g>
      ))}
      <text x="628" y="168">
        m
      </text>
      <Bolt x={pivot} y={177} r={10} />

      {(["left", "right"] as const).map((key, i) => {
        const x = pos(p[key]),
          y = i ? 287 : 74;
        return (
          <g
            key={key}
            {...drag(
              props,
              models.lever,
              key,
              value,
              lang ? "移动砝码 " + (i + 1) : "Move mass " + (i + 1),
            )}
          >
            {i ? (
              <path d={`M${x} 174V${y}`} stroke={ink} strokeWidth="2" />
            ) : (
              <rect
                x={x - 9}
                y="118"
                width="18"
                height="20"
                fill={steel}
                stroke="#8293ae"
              />
            )}
            <Bolt x={x} y={151} r={6} />
            <Weight x={x} y={y} m={i ? p.mass2 : p.mass1} warm={!!i} />
            <Tag x={x} y={i ? 351 : 40}>
              {p[key].toFixed(2)} m
            </Tag>
          </g>
        );
      })}
      <Tag x={pivot} y={264} w={91}>
        {p.pivot.toFixed(2)} m
      </Tag>
    </>
  );
}

function Meter({
  x,
  y,
  name,
  value,
  unit,
}: {
  x: number;
  y: number;
  name: string;
  value: number;
  unit: string;
}) {
  return (
    <g transform={at(x, y)}>
      <rect x="-72" y="-44" width="144" height="92" rx="10" fill={dark} />
      <rect
        x="-72"
        y="-46"
        width="144"
        height="87"
        rx="10"
        fill={metal}
        stroke="#71829a"
      />
      <text y="-24" fill="#354763" fontSize="13">
        {name}
      </text>
      <rect
        x="-58"
        y="-14"
        width="116"
        height="43"
        rx="5"
        fill="#11283e"
        stroke="#657991"
        strokeWidth="2"
      />
      <text y="15" fontFamily="monospace" fill="#99f1fa" fontSize="21">
        {value.toFixed(3)} {unit}
      </text>
    </g>
  );
}
function Contact({
  x,
  y,
  red = false,
}: {
  x: number;
  y: number;
  red?: boolean;
}) {
  return (
    <g transform={at(x, y)}>
      <circle r="10" fill={red ? "#e74f42" : "#26374f"} stroke="#657991" />
      <Bolt x={0} y={0} r={5} />
    </g>
  );
}
function Ohm(props: SceneProps) {
  const { p, r, lang, set } = props;
  const toggle = () => set("closed", p.closed ? 0 : 1),
    label = lang ? "开关" : "Switch";
  const knob = lang ? "旋转调节电源电压" : "Turn dial to adjust supply voltage";
  return (
    <>
      <g fill="none" strokeWidth="5" strokeLinejoin="round">
        <path
          d="M151 137H183V91H208M274 91H548V155M303 91V214H310"
          stroke="#dd4c42"
        />
        <path d="M448 214H458V91M548 246V319H183V257H151" stroke="#435773" />
      </g>
      {[303, 458].map((x) => (
        <circle key={x} cx={x} cy="91" r="5" fill="#3d4e62" />
      ))}
      {r.current > 0 && (
        <g fill={blue}>
          <path d="M484 85L496 91L484 97ZM554 123L548 135L542 123ZM542 279L548 291L554 279ZM380 313L368 319L380 325Z" />
          <text x="387" y="350">
            I = {r.current.toFixed(3)} A
          </text>
        </g>
      )}

      <g
        role="switch"
        tabIndex={0}
        aria-label={label}
        aria-checked={!!p.closed}
        onClick={toggle}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            toggle();
          }
        }}
        style={{ cursor: "pointer" }}
      >
        <rect x="188" y="19" width="100" height="126" fill="transparent" />
        <rect
          x="193"
          y="80"
          width="94"
          height="33"
          rx="6"
          fill={metal}
          stroke="#798aa4"
        />
        <path d="M208 91H212M270 91H274" stroke={dark} strokeWidth="8" />
        <g transform={`rotate(${p.closed ? 0 : -42} 208 91)`}>
          <rect
            x="204"
            y="85"
            width="75"
            height="12"
            rx="5"
            fill="#df9235"
            stroke="#ac551b"
          />
          <rect x="225" y="82" width="33" height="18" rx="4" fill={enamel} />
        </g>
        <Bolt x={208} y={91} r={7} />
        <Bolt x={274} y={91} r={7} />
        <text x="241" y="136">
          {p.closed ? (lang ? "闭合" : "Closed") : lang ? "断开" : "Open"}
        </text>
      </g>

      <rect
        x="322"
        y="72"
        width="116"
        height="38"
        rx="13"
        fill={metal}
        stroke="#758ca3"
      />
      <rect
        x="335"
        y="68"
        width="90"
        height="46"
        rx="5"
        fill="#c9a071"
        stroke="#946131"
      />
      <rect x="338" y="69" width="84" height="44" fill="url(#pa-knurl)" />
      <text x="380" y="46">
        R = {p.resistance} Ω
      </text>

      <Meter
        x={548}
        y={200}
        name={lang ? "电流表" : "Ammeter"}
        value={r.current}
        unit="A"
      />
      <Contact x={548} y={153} red />
      <Contact x={548} y={245} />
      <Meter
        x={380}
        y={214}
        name={lang ? "电压表" : "Voltmeter"}
        value={r.voltage}
        unit="V"
      />
      <Contact x={308} y={214} red />
      <Contact x={452} y={214} />

      <rect x="26" y="100" width="130" height="196" rx="12" fill={dark} />
      <rect
        x="26"
        y="96"
        width="130"
        height="192"
        rx="12"
        fill={metal}
        stroke="#657993"
      />
      <text x="89" y="118" fill="#253753">
        {lang ? "直流电源" : "DC supply"}
      </text>
      <rect
        x="37"
        y="129"
        width="99"
        height="43"
        rx="5"
        fill="#14293c"
        stroke="#657991"
        strokeWidth="2"
      />
      <text x="87" y="157" fontFamily="monospace" fontSize="22" fill="#94f4cb">
        {p.voltage.toFixed(1)} V
      </text>
      <text x="149" y="120" fill="#bc3228">
        +
      </text>
      <text x="149" y="281" fill="#2b3e55">
        −
      </text>
      <Contact x={153} y={137} red />
      <Contact x={153} y={257} />
      <g
        {...drag(
          props,
          models.ohm,
          "voltage",
          (x, y) => 6 + (Math.atan2(x - 87, 230 - y) * 180) / Math.PI / 22,
          knob,
        )}
      >
        <title>{knob}</title>
        <g transform={at(87, 230)}>
          {range(25).map((i) => (
            <path
              key={i}
              transform={`rotate(${i * 11 - 132})`}
              d={i % 2 ? "M0 -40v4" : "M0 -43v7"}
              stroke="#4a607d"
              strokeWidth="1.5"
            />
          ))}
          <circle r="32" fill={dark} />
          <circle r="26" fill={enamel} />
          <path
            d="M0 -25v15"
            stroke="white"
            strokeWidth="4"
            transform={`rotate(${(p.voltage - 6) * 22})`}
          />
        </g>
      </g>
    </>
  );
}

const apparatus = {
  ...lightguide,
  ...waves,
  ...dynamics,
  ...thermal,
  ...electromagnetism,
  ...energy,
  ...builder,
  ...optics,
  ...circuits,
  ...fluids,
  ...mechanics,
  pendulum: Pendulum,
  spring: Spring,
  lever: Lever,
  fall: Fall,
  ohm: Ohm,
};
export function Scene({ id, ...props }: SceneProps & { id: Id }) {
  const Instrument = apparatus[id];
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 660 390"
      width="100%"
      height="100%"
      textAnchor="middle"
      fill={ink}
      fontSize="14"
      fontWeight="600"
      style={{
        display: "block",
        userSelect: "none",
        fontVariantNumeric: "tabular-nums",
      }}
    >
      <Materials />
      <Instrument {...props} />
    </svg>
  );
}

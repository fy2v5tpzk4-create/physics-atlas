import type { SceneProps, Model } from "../../core/types";
import {
  Bolt,
  drag,
  Tag,
  at,
  blue,
  dim,
  dark,
  enamel,
  metal,
  steel,
  range,
} from "../../instruments/parts";
import { models, profile } from "./models";
const copper = "url(#pa-copper)",
  warm = "#eb6038",
  cool = "#2178ee";
const fmt = (v: number) => +v.toFixed(2);
function tint(T: number) {
  return `hsl(${217 - (208 * T) / 100} 78% 54%)`;
}

function Control({
  props,
  model,
  field,
  y = 338,
}: {
  props: SceneProps;
  model: Model;
  field: string;
  y?: number;
}) {
  const f = model.fields.find((f) => f.key === field)!;
  const v = props.p[field],
    label = f.label[props.lang];
  const x = 160 + (340 * (v - f.min)) / (f.max - f.min);
  return (
    <g
      {...drag(
        props,
        model,
        field,
        (x) => f.min + ((x - 160) / 340) * (f.max - f.min),
        label,
      )}
    >
      <rect
        x="130"
        y={y - 23}
        width="400"
        height="46"
        rx="12"
        fill={metal}
        stroke="#8b9cb4"
      />
      <path
        d={`M160 ${y}h340`}
        stroke="#435775"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path
        d={`M160 ${y}H${x}`}
        stroke={blue}
        strokeWidth="5"
        strokeLinecap="round"
      />
      {range(11).map((i) => (
        <path
          key={i}
          d={`M${160 + i * 34} ${y + 8}v6`}
          stroke="#8090a7"
          strokeWidth="2"
        />
      ))}
      <circle
        cx={x}
        cy={y}
        r="15"
        fill={enamel}
        stroke="#fff"
        strokeWidth="2"
      />
      <circle cx={x} cy={y} r="4" fill="#fff" />
      <text x="330" y={y + 42}>
        {label} · {v} {f.unit}
      </text>
    </g>
  );
}

function Thermometer({ x, T }: { x: number; T: number }) {
  const h = 1.82 * T;
  return (
    <g transform={at(x, 0)}>
      <rect
        x="-34"
        y="32"
        width="88"
        height="251"
        rx="20"
        fill="#f7fbff"
        stroke="#a9bcd2"
        strokeWidth="3"
      />
      {range(21).map((i) => (
        <g key={i} transform={at(0, 235 - i * 9.1)}>
          <path
            d={`M2 0h${i % 4 ? 7 : 15}`}
            stroke="#5b6f8c"
            strokeWidth="1.5"
          />
          {i % 4 === 0 && (
            <text x="33" y="5" fontSize="13" fill="#395678">
              {i * 5}
            </text>
          )}
        </g>
      ))}
      <rect
        x="-20"
        y="42"
        width="15"
        height="205"
        rx="7"
        stroke="#a5b4c4"
        fill="#dbe5ef"
      />
      <rect
        x="-17"
        y={235 - h}
        width="9"
        height={h + 14}
        rx="4"
        fill="#d74436"
      />
      <circle cx="-12.5" cy="254" r="14" fill="#d74436" />
      <path d="M-14 57v188" stroke="#fff" opacity=".35" strokeWidth="2" />
    </g>
  );
}

function Heat(props: SceneProps) {
  const { p, r, lang } = props;
  return (
    <>
      <ellipse cx="266" cy="281" rx="158" ry="14" fill="url(#pa-shadow)" />
      <rect x="121" y="252" width="290" height="28" rx="9" fill={dark} />
      <rect
        x="138"
        y="115"
        width="256"
        height="140"
        rx="10"
        fill={p.copper ? copper : steel}
        stroke="#747d8a"
      />
      <rect
        x="138"
        y="115"
        width="256"
        height="140"
        rx="10"
        fill={warm}
        opacity={Math.max(0, (r.temperature - 20) / 180)}
      />
      <ellipse
        cx="266"
        cy="118"
        rx="128"
        ry="23"
        fill={metal}
        stroke="#7c8ca3"
      />
      <ellipse
        cx="266"
        cy="118"
        rx="123"
        ry="20"
        fill={p.copper ? "#d88756" : "#c9d1db"}
        opacity=".65"
      />
      {[193, 307].map((x) => (
        <ellipse key={x} cx={x} cy="117" rx="20" ry="6" fill={dark} />
      ))}
      <path
        d="M307 117V66Q307 43 337 43H429Q454 43 454 73V175H474"
        stroke="#6e84a4"
        strokeWidth="6"
        fill="none"
      />
      <rect x="297" y="65" width="20" height="55" rx="5" fill={steel} />
      <path
        d="M186 97V59H53V249H104V77H200V97"
        stroke="#3a4b64"
        strokeWidth="6"
        strokeLinejoin="round"
        fill="none"
      />
      <rect x="178" y="88" width="30" height="31" rx="5" fill={dark} />
      <path
        d="M181 137v75q0 12 12 12t12-12v-75"
        stroke={warm}
        strokeWidth="9"
        fill="none"
        strokeOpacity=".88"
      />
      <rect x="228" y="160" width="144" height="60" fill={dark} rx="7" />
      <text x="300" y="183" fill="#fff">
        {p.copper ? "Cu" : "Al"} · {p.mass} kg
      </text>
      <text x="300" y="206" fill="#9df4f0">
        {r.specific} J/(kg·K)
      </text>
      <Tag x={78} y={170}>
        {p.heater} W
      </Tag>
      <Thermometer x={505} T={r.temperature} />
      <Tag x={529} y={299} w={145}>
        {fmt(r.temperature)} °C
      </Tag>
      <Tag x={265} y={297} w={200}>
        {lang ? "热损失" : "Loss"} · {fmt(r.lost)} J
      </Tag>
      <Control props={props} model={models.heat} field="heater" />
    </>
  );
}

function Cup({
  x,
  T,
  insulated,
  lang,
}: {
  x: number;
  T: number;
  insulated: boolean;
  lang: 0 | 1;
}) {
  return (
    <g transform={at(x, 0)}>
      <ellipse cy="262" rx="100" ry="10" fill="url(#pa-shadow)" />
      <path
        d="M-74 90l9 151q1 14 15 14h100q14 0 15-14l9-151"
        stroke="#9cb2cf"
        strokeWidth="6"
        fill="#d9f2ff"
        fillOpacity=".5"
      />
      <path
        d="M-68 136l6 103q1 13 13 13h98q12 0 13-13l6-103"
        fill={tint(T)}
        opacity=".68"
      />
      <ellipse cy="136" rx="68" ry="11" fill={tint(T)} />
      <ellipse
        cy="90"
        rx="74"
        ry="12"
        fill="none"
        stroke="#91a5ba"
        strokeWidth="4"
      />
      <rect x="-6" y="68" width="12" height="135" rx="6" fill={steel} />
      <rect x="-26" y="37" width="52" height="36" rx="7" fill={dark} />
      <text y="60" fill="#b7fff5">
        {T.toFixed(1)}
      </text>
      {insulated &&
        [-1, 1].map((i) => (
          <g key={i} transform={`scale(${i},1)`}>
            <path d="M78 101L69 249" stroke={enamel} strokeWidth="25" />
            {range(10).map((j) => (
              <path
                key={j}
                d={`M${67 - j * 0.88} ${108 + j * 14}h22`}
                stroke="#fff"
                opacity=".4"
                strokeWidth="2"
              />
            ))}
          </g>
        ))}
      <path d="M-52 104l6 127" stroke="#fff" opacity=".4" strokeWidth="5" />
      <Tag x={0} y={225} w={115}>
        {fmt(T)} °C
      </Tag>
      <text y="289">
        {insulated
          ? lang
            ? "泡沫保温杯"
            : "Insulated"
          : lang
            ? "裸杯"
            : "Bare cup"}
      </text>
    </g>
  );
}
function Cooling(props: SceneProps) {
  const { p, r, lang } = props;
  return (
    <>
      <Cup x={170} T={r.temperature} insulated={!!p.jacket} lang={lang} />
      <Cup x={490} T={r.other} insulated={!p.jacket} lang={lang} />
      <text x="330" y="84" fill={dim}>
        {lang ? "室温" : "Room"}
      </text>
      <Tag x={330} y={108}>
        {p.room} °C
      </Tag>
      <Tag x={330} y={186} w={116}>
        τ = {fmt(r.tau)} s
      </Tag>
      <text x="330" y="208" fill={dim} fontSize="12">
        {lang ? "左杯" : "Left cup"}
      </text>
      <path
        d="M147 298h46"
        stroke={blue}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <Control props={props} model={models.cooling} field="start" />
    </>
  );
}
function Phase(props: SceneProps) {
  const { p, r, lang } = props;
  const amounts = [r.ice, r.liquid, r.steam];
  const colors = ["#81bedf", "#266aea", "#8a75cd"];
  const names = lang ? ["冰", "液态水", "蒸汽"] : ["Ice", "Water", "Steam"];
  return (
    <>
      <Thermometer x={105} T={r.temperature} />
      <Tag x={116} y={300} w={126}>
        {fmt(r.temperature)} °C
      </Tag>
      <text x="384" y="48">
        {lang ? "质量分数" : "Mass fractions"} · 1 atm
      </text>
      {amounts.map((a, i) => {
        const x = 246 + 139 * i;
        return (
          <g key={i} transform={at(x, 0)}>
            <rect
              x="-36"
              y="75"
              width="72"
              height="165"
              rx="8"
              fill={metal}
              stroke="#98acc1"
            />
            <rect
              x="-29"
              y="82"
              width="58"
              height="151"
              rx="5"
              fill="#243654"
            />
            <rect
              x="-28"
              y={232 - a * 1.49}
              width="56"
              height={a * 1.49}
              rx="3"
              fill={colors[i]}
            />
            {range(11).map((i) => (
              <path
                key={i}
                d={`M-28 ${232 - i * 14.9}h${i % 5 ? 6 : 13}`}
                stroke="#fff"
                opacity=".85"
              />
            ))}
            <text y="265">
              {names[i]} · {fmt(a)}%
            </text>
          </g>
        );
      })}
      <Tag x={385} y={295} w={310}>
        {p.reverse ? (lang ? "放热" : "Released") : lang ? "吸热" : "Absorbed"}{" "}
        · {fmt(Math.abs(r.energy))} J
      </Tag>
      <Control props={props} model={models.phase} field="rate" />
    </>
  );
}
function Gas(props: SceneProps) {
  const { p, r, lang } = props;
  const y = 284 - 100 * r.volume;
  return (
    <>
      <rect
        x="127"
        y={y}
        width="175"
        height={284 - y}
        fill={`hsl(${220 - (p.temperature - 225) * 0.93} 76% 62%)`}
        opacity=".38"
      />
      <path
        d="M122 49V289H307V49"
        stroke={steel}
        strokeWidth="12"
        fill="none"
      />
      <rect x="203" y="34" width="23" height={y - 40} fill={steel} />
      <rect x="128" y={y - 18} width="173" height="18" fill={dark} rx="4" />
      <rect x="128" y={y - 14} width="173" height="9" fill={metal} />
      <path
        d="M179 36h71"
        stroke={dark}
        strokeWidth="12"
        strokeLinecap="round"
      />
      {range(21).map((i) => (
        <g key={i} transform={at(112, 284 - i * 10)}>
          <path d={`M0 0h${i % 5 ? -9 : -17}`} stroke={dim} strokeWidth="2" />
          {i % 5 === 0 && (
            <text x="-40" y="4" fill={dim}>
              {i / 10} L
            </text>
          )}
        </g>
      ))}
      <Tag x={214} y={(y + 284) / 2} w={130}>
        {+r.volume.toFixed(3)} L
      </Tag>
      <path d="M307 264H465V221" stroke={dark} strokeWidth="10" fill="none" />
      <g transform={at(465, 134)}>
        <circle r="101" fill={steel} />
        <circle r="91" fill="#fbfdff" stroke="#94a8c0" strokeWidth="2" />
        {range(25).map((i) => (
          <g key={i} transform={`rotate(${-120 + i * 10})`}>
            <path
              d={`M0 -83v${i % 4 ? 7 : 12}`}
              stroke="#304363"
              strokeWidth="2"
            />
            {i % 4 === 0 && (
              <text
                y="5"
                fill="#304363"
                fontSize="12"
                transform={`translate(0,-60) rotate(${120 - i * 10})`}
              >
                {i * 12.5}
              </text>
            )}
          </g>
        ))}
        <path
          d="M-4 10L0-74L4 10Z"
          transform={`rotate(${-120 + r.pressure * 0.8})`}
          fill={warm}
        />
        <circle r="8" fill={dark} />
        <text y="28" fill="#304363">
          kPa
        </text>
      </g>
      <Tag x={465} y={264} w={152}>
        {fmt(r.pressure)} kPa
      </Tag>
      <text x="465" y="301">
        T = {p.temperature} K
      </text>
      <Control
        props={props}
        model={models.gas}
        field={p.loaded ? "pressure" : "volume"}
      />
    </>
  );
}
function Conduction(props: SceneProps) {
  const { p, r, s, lang } = props;
  const x = 100 + p.probe * 4.6;
  return (
    <>
      <text x="330" y="50">
        {p.copper ? "Cu" : "Al"} · {p.length} m · 1 cm² ·{" "}
        {p.transient ? (lang ? "瞬态" : "Transient") : lang ? "稳态" : "Steady"}
      </text>
      <rect x="100" y="182" width="460" height="65" fill={steel} />
      {range(115).map((i) => (
        <rect
          key={i}
          x={100 + 4 * i}
          y="185"
          width="4.4"
          height="59"
          fill={tint(profile(p, s.t, (i + 0.5) / 115).temperature)}
          opacity=".8"
        />
      ))}
      <path
        d="M100 197H560"
        stroke="white"
        strokeOpacity=".3"
        strokeWidth="7"
      />
      {[0, 1].map((i) => (
        <g key={i} transform={at(i ? 594 : 66, 215)}>
          <rect x="-34" y="-59" width="68" height="118" rx="9" fill={dark} />
          <rect
            x="-28"
            y="-53"
            width="56"
            height="106"
            rx="6"
            fill={i ? cool : warm}
          />
          {[-1, 1].map((j) => (
            <Bolt key={j} x={0} y={j * 36} r={5} />
          ))}
          <text y="5" fill="#fff">
            {i ? p.cold : p.hot} °C
          </text>
        </g>
      ))}
      {range(21).map((i) => (
        <path
          key={i}
          d={`M${100 + 23 * i} 254v${i % 5 ? 7 : 13}`}
          stroke={dim}
          strokeWidth="2"
        />
      ))}
      {range(5).map((i) => (
        <text key={i} x={100 + 115 * i} y="286" fontSize="13" fill={dim}>
          {i * 25}%
        </text>
      ))}
      <g
        {...drag(
          props,
          models.conduction,
          "probe",
          (x) => (x - 100) / 4.6,
          lang ? "温度探头" : "Temperature probe",
        )}
        transform={at(x, 0)}
      >
        <rect x="-6" y="140" width="12" height="72" rx="5" fill={steel} />
        <rect x="-60" y="89" width="120" height="58" rx="10" fill={dark} />
        <rect x="-53" y="97" width="106" height="40" rx="5" fill="#101f36" />
        <text y="124" fontSize="19" fill="#a3f4ee">
          {fmt(r.temperature)} °C
        </text>
        <circle cy="214" r="7" fill={enamel} stroke="#fff" strokeWidth="2" />
      </g>
      <path
        d="M212 320h222m-14-10 15 10-15 10"
        stroke={blue}
        strokeWidth="4"
        fill="none"
      />
      <text x="330" y="354">
        {lang ? "局部热流率" : "Local heat rate"} · {fmt(r.flow)} W
      </text>
    </>
  );
}
export const scenes = {
  heat: Heat,
  cooling: Cooling,
  phase: Phase,
  gas: Gas,
  conduction: Conduction,
};

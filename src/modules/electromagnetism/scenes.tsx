import type { SceneProps } from "../../core/types";
import {
  at,
  blue,
  card,
  clamp,
  dark,
  dim,
  drag,
  enamel,
  ink,
  metal,
  range,
  steel,
  Tag,
  Bolt,
} from "../../instruments/parts";
import { models, fieldAt, halfBar } from "./models";

const warm = "#df632a",
  red = "#d93c4b",
  teal = "#079683",
  line = "#667e9d",
  navy = "#142a49";
const display = (v: number) => Number(v.toPrecision(4));

function Contact({ x, y }: { x: number; y: number }) {
  return (
    <g transform={at(x, y)}>
      <circle r="8" fill={dark} />
      <circle r="5" fill={metal} />
      <circle r="2.4" fill={navy} />
    </g>
  );
}

function Power(props: SceneProps) {
  const { p, r, lang } = props;
  const handle = 242 + ((p.load - 0.5) * 250) / 19.5;
  return (
    <>
      <path
        d="M93 195V105H135 M210 105 H237 M497 105H573V225H93V220"
        fill="none"
        stroke={line}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <rect
        x="48"
        y="58"
        width="178"
        height="202"
        fill={card}
        stroke={line}
        strokeDasharray="6 4"
        rx="14"
        fillOpacity=".5"
      />
      <text x="137" y="45">
        {lang ? "电源与内阻" : "Source + internal r"}
      </text>
      <path d="M65 195 H121 M79 220H107" stroke={ink} strokeWidth="5" />
      <text x="64" y="186" fill={red}>
        +
      </text>
      <text x="133" y="214">
        {p.emf} V
      </text>
      <rect
        x="135"
        y="91"
        width="75"
        height="28"
        rx="4"
        fill="url(#pa-copper)"
        stroke="#b54b20"
      />
      <text x="173" y="148">
        r = {p.internal} Ω
      </text>
      <Tag x={368} y={35} w={195}>
        R = {p.load} Ω · {display(r.power)} W
      </Tag>
      <rect
        x="237"
        y="88"
        width="260"
        height="34"
        rx="8"
        fill={metal}
        stroke={line}
      />
      {range(36).map((i) => (
        <rect
          key={i}
          x={242 + i * 7}
          y="88"
          width="5"
          height="34"
          rx="2"
          fill={242 + i * 7 <= handle ? enamel : steel}
        />
      ))}
      <g
        {...drag(
          props,
          models.power,
          "load",
          (x) => 0.5 + (19.5 * (x - 242)) / 250,
          lang ? "负载电阻" : "Load resistance",
        )}
      >
        <rect
          x={handle - 18}
          y="55"
          width="36"
          height="85"
          fill="transparent"
        />
        <path
          d={`M${handle - 13} 58 h26 v13 l-13 18 -13 -18Z`}
          fill={enamel}
          stroke="#19469a"
        />
        <Bolt x={handle} y={67} />
      </g>
      <path
        d="M237 105V156H330 M404 156H497V105"
        stroke={line}
        strokeWidth="2"
        fill="none"
      />
      <Contact x={237} y={105} />
      <Contact x={497} y={105} />
      <Tag x={367} y={156} w={110}>
        {display(r.voltage)} V
      </Tag>
      <rect
        x="530"
        y="121"
        width="86"
        height="68"
        rx="10"
        fill={metal}
        stroke={line}
      />
      <rect x="537" y="128" width="72" height="34" rx="4" fill={navy} />
      <text x="573" y="151" fill="#94ffde">
        {display(r.current)}
      </text>
      <text x="573" y="181" fill={navy}>
        A
      </text>
      <path d="M476 217l-16 8 16 8Z" fill={line} />
      <Tag x={350} y={225} w={175}>
        {lang ? "负载" : "Load"} · {display(r.energy)} J
      </Tag>
      <text x="330" y="281">
        {lang ? "电源总功率" : "Source power"} · {display(r.input)} W
      </text>
      <rect x="75" y="295" width="510" height="24" rx="4" fill={warm} />
      <rect
        x="75"
        y="295"
        width={5.1 * r.efficiency}
        height="24"
        rx="4"
        fill={blue}
      />
      <text x="75" textAnchor="start" y="347" fill={ink}>
        R · {display(r.efficiency)}%
      </text>
      <text x="585" textAnchor="end" y="347" fill={ink}>
        r · {display(r.loss)} W
      </text>
    </>
  );
}

function RC(props: SceneProps) {
  const { p, r, s, lang, set } = props;
  const toggle = () => set("discharge", 1 - p.discharge);
  const charged = clamp(r.vc / p.voltage, 0, 1);
  const text = lang ? "充电 / 放电" : "Charge / discharge";
  return (
    <>
      <path
        d="M95 166V86H191 M191 150V297H95V193 M191 297H510V216 M255 118H311 M417 118H510V181"
        fill="none"
        stroke={line}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M67 166H123 M80 193 H110" stroke={ink} strokeWidth="5" />
      <text x="62" y="156" fill={red}>
        +
      </text>
      <text x="95" y="221">
        {p.voltage} V
      </text>
      <text x="183" y="56">
        {lang ? "充电" : "Charge"}
      </text>
      <text x="237" y="185">
        {lang ? "放电" : "Discharge"}
      </text>
      <Contact x={191} y={297} />
      <g
        role="switch"
        aria-label={text}
        aria-checked={!!p.discharge}
        tabIndex={0}
        onClick={toggle}
        onKeyDown={(e) => {
          if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            toggle();
          }
        }}
        style={{ cursor: "pointer" }}
      >
        <rect x={168} y={66} width={110} height={104} fill="transparent" />
        <path
          d={`M255 118L191 ${p.discharge ? 150 : 86}`}
          stroke={blue}
          strokeWidth="10"
          strokeLinecap="round"
        />
        <Contact x={191} y={86} />
        <Contact x={191} y={150} />
        <Contact x={255} y={118} />
      </g>
      <rect
        x="311"
        y="101"
        width="106"
        height="34"
        rx="4"
        fill={metal}
        stroke={line}
      />
      {range(10).map((i) => (
        <rect
          key={i}
          x={316 + 10 * i}
          y="101"
          width="6"
          height="34"
          rx="3"
          fill="url(#pa-copper)"
        />
      ))}
      <text x="364" y="82">
        {p.resistance} kΩ
      </text>
      <Tag x={364} y={173} w={155}>
        {display(r.current * 1000)} mA
      </Tag>
      <text x="510" y="75">
        {p.capacitance} mF
      </text>
      <rect
        x="452"
        y="181"
        width="116"
        height="34"
        fill={blue}
        opacity={0.04 + charged * 0.2}
      />
      {[181, 216].map((y, i) => (
        <g key={y}>
          <rect x="450" y={y - 5} width="120" height="10" rx="3" fill={steel} />
          <rect
            x="450"
            y={y - 5}
            width={120 * charged}
            height="10"
            rx="3"
            fill={i ? blue : red}
          />
          {range(8).map((j) => (
            <text
              key={j}
              x={457 + 15 * j}
              y={y + (i ? 24 : -11)}
              fill={i ? blue : red}
              opacity={clamp(8 * charged - j, 0, 1)}
            >
              {i ? "−" : "+"}
            </text>
          ))}
        </g>
      ))}
      <Tag x={510} y={268} w={130}>
        {display(r.vc)} V
      </Tag>
      <Tag x={353} y={240} w={146}>
        τ = {display(r.tau)} s
      </Tag>
      {range(6).map((i) => (
        <g key={i}>
          <rect x={78 + i * 100} y={332} width="2" height={10} fill={dim} />
          <text x={78 + i * 100} y={362}>
            {i}τ
          </text>
        </g>
      ))}
      <path d="M78 333H578" stroke={line} strokeWidth="3" />
      <circle
        cx={78 + 100 * Math.min(5, s.t / r.tau)}
        cy="333"
        r="7"
        fill={blue}
      />
      <text x="327" y="321" fontSize="12" fill={dim}>
        {s.t / r.tau > 5 ? "t > 5τ" : ""}
      </text>
    </>
  );
}

// Exterior field lines traced from the effective north end with midpoint
// integration in arclength. A polarity flip reverses the arrows on each line.
const scale = 1800,
  ox = 330,
  oy = 202;
function trace(angle: number) {
  const pole = { moment: 0.1, wire: 0, reverse: 0 };
  const h = 0.001;
  const direction = (x: number, y: number) => {
    const { bx, by } = fieldAt(pole, x, y),
      d = Math.hypot(bx, by);
    return [bx / d, by / d];
  };
  const points = [];
  let x = halfBar + 0.0005 * Math.cos(angle),
    y = 0.0005 * Math.sin(angle);
  for (let n = 0; n < 650; n++) {
    if (n > 12 && Math.abs(x) < 0.05 && Math.abs(y) < 0.012) break;
    if (Math.abs(x) > 0.17 || Math.abs(y) > 0.085) break;
    const [dx, dy] = direction(x, y);
    points.push([
      ox + scale * x,
      oy - scale * y,
      (Math.atan2(-dy, dx) * 180) / Math.PI,
    ]);
    const [u, v] = direction(x + (h * dx) / 2, y + (h * dy) / 2);
    x += h * u;
    y += h * v;
  }
  return points;
}
const paths = [0.34, 0.62, 0.88, 1.08, 1.28, 1.49, 1.74, 2.03, 2.34]
  .flatMap((a) => [trace(a), trace(-a)])
  .map((points) => ({
    d:
      "M" + points.map(([x, y]) => x.toFixed(1) + "," + y.toFixed(1)).join("L"),
    arrow: points[Math.floor(points.length / 2)],
  }));
function Tip({ x, y, a }: { x: number; y: number; a: number }) {
  return (
    <path
      d="M8 0L-6 -4L-3 0L-6 4Z"
      fill={teal}
      transform={at(x, y) + ` rotate(${a})`}
    />
  );
}
function Bar({
  x,
  y,
  reverse,
  size = 1,
}: {
  x: number;
  y: number;
  reverse: boolean;
  size?: number;
}) {
  return (
    <g transform={at(x, y) + ` scale(${size})`}>
      <rect
        x="-90"
        y="-21"
        width="180"
        height="42"
        rx="5"
        fill={reverse ? red : blue}
      />
      <path
        d="M0 -21 H86Q90 -21 90 -17V17Q90 21 86 21H0Z"
        fill={reverse ? blue : red}
      />
      <rect
        x="-88"
        y="-18"
        width="176"
        height="6"
        rx="3"
        fill="white"
        opacity=".27"
      />
      <rect
        x="-88"
        y="13"
        width="176"
        height="6"
        rx="3"
        fill="#192940"
        opacity=".27"
      />
      <g fill="white" fontSize="18">
        <text x="-72" y="6">
          {reverse ? "N" : "S"}
        </text>
        <text x="72" y="6">
          {reverse ? "S" : "N"}
        </text>
      </g>
    </g>
  );
}
function Magnet(props: SceneProps) {
  const { p, r, lang } = props;
  const x = ox + (scale * p.x) / 100,
    y = oy - (scale * p.y) / 100;
  const flip = p.reverse ? 180 : 0;
  return (
    <>
      <Tag x={136} y={23} w={212}>
        {p.wire ? p.current + " A" : p.moment + " A·m²"}
      </Tag>
      <Tag x={530} y={23} w={208}>
        {display(r.strength)} µT · {display(r.angle)}°
      </Tag>
      {p.wire ? (
        <g transform={at(ox, oy)}>
          {[36, 66, 96, 126, 156].map((radius) => (
            <g key={radius}>
              <circle
                r={radius}
                stroke={teal}
                strokeWidth="1.6"
                fill="none"
                opacity=".77"
              />
              <Tip x={radius} y={0} a={-90 + flip} />
              <Tip x={-radius} y={0} a={90 + flip} />
            </g>
          ))}
          <circle r="17" fill={steel} stroke={ink} />
          <circle r="13" fill="url(#pa-copper)" />
          {p.reverse ? (
            <path d="M-6 -6 L6 6 M-6 6L6 -6" stroke="white" strokeWidth="3" />
          ) : (
            <circle r="4" fill="white" />
          )}
        </g>
      ) : (
        <>
          {paths.map(({ d, arrow: [ax, ay, angle] }, i) => (
            <g key={i}>
              <path
                d={d}
                stroke={teal}
                strokeWidth="1.6"
                fill="none"
                opacity=".8"
              />
              <Tip x={ax} y={ay} a={angle + flip} />
            </g>
          ))}
          <Bar x={ox} y={oy} reverse={!!p.reverse} />
        </>
      )}
      <path
        stroke={line}
        d={`M84 ${y} H576 M${x} ${y}V362`}
        strokeDasharray="4 6"
        opacity=".55"
        fill="none"
      />
      {range(13).map((i) => (
        <g key={i}>
          <path d={`M${114 + 36 * i} 358v6`} stroke={dim} />
          <text x={114 + 36 * i} y={381} fontSize="12">
            {2 * i - 12}
          </text>
        </g>
      ))}
      <text x="603" y="380">
        x / cm
      </text>
      <g
        {...drag(
          props,
          models.magnet,
          "x",
          (px) => (100 * (px - ox)) / scale,
          lang ? "探针横坐标" : "Probe x",
        )}
        transform={at(x, y)}
      >
        <circle r="29" fill={steel} stroke={line} />
        <circle r="25" fill="#f8fbff" stroke={navy} />
        {range(12).map((i) => (
          <path
            key={i}
            d="M0 -24V-20"
            stroke={line}
            transform={`rotate(${30 * i})`}
          />
        ))}
        <g transform={`rotate(${-r.angle})`}>
          <path d="M0 -6L23 0L0 6Z" fill={red} />
          <path d="M0 -6L-23 0L0 6Z" fill={navy} />
          <circle r="3" fill={metal} stroke={navy} />
        </g>
      </g>
    </>
  );
}

function Induction(props: SceneProps) {
  const { p, r, lang } = props;
  const x = 330 + 1000 * r.x,
    reading = 1000 * r.emf;
  const turns = 5 + Math.round(p.turns / 50);
  const coil = (front: boolean) =>
    range(turns).map((i) => (
      <path
        key={i}
        d={`M${295 + (i * 70) / (turns - 1)} 167a20 59 0 0 ${front ? 1 : 0} 0 118`}
        stroke="url(#pa-copper)"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
    ));
  return (
    <>
      <path
        d="M295 167V148H237V110 M365 167V148H423V110"
        fill="none"
        stroke={line}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <g transform={at(330, 110)}>
        <rect x="-115" y="-102" width="230" height="124" rx="11" fill={dark} />
        <rect x="-106" y="-94" width="212" height="93" rx="6" fill="#f1f6fb" />
        {range(13).map((i) => (
          <path
            key={i}
            d={`M0 -73V${i % 3 ? -67 : -61}`}
            transform={`rotate(${(i - 6) * 10})`}
            stroke={navy}
            strokeWidth="2"
          />
        ))}
        <g fill={navy} fontSize="12">
          <text x="-82" y="-40">
            −30
          </text>
          <text y="-79">0</text>
          <text x="82" y="-40">
            +30
          </text>
        </g>
        <path
          d="M0 -73L-2 0H2Z"
          transform={`rotate(${2 * reading})`}
          fill={red}
        />
        <circle r="6" fill={steel} />
        <text y="-15" fill={navy}>
          mV
        </text>
        <Contact x={-93} y={0} />
        <Contact x={93} y={0} />
      </g>
      <Tag x={103} y={72} w={163}>
        N = {p.turns}
      </Tag>
      <Tag x={555} y={72} w={169}>
        {display(reading)} mV
      </Tag>
      {coil(false)}
      <path d="M67 226H593" stroke={line} strokeDasharray="6 4" />
      <g
        {...drag(
          props,
          models.induction,
          "initial",
          (px) => (px - 330) / 1000,
          lang ? "磁铁起点" : "Magnet release position",
        )}
      >
        <Bar x={x} y={226} reverse={!!p.reverse} size={0.85} />
      </g>
      <g pointerEvents="none">{coil(true)}</g>
      <rect
        x="55"
        y="298"
        width="550"
        height="22"
        rx="4"
        fill={metal}
        stroke={line}
      />
      {range(25).map((i) => (
        <path
          key={i}
          d={`M${90 + 20 * i} 298v${(i - 12) % 5 ? 7 : 16}`}
          stroke={navy}
        />
      ))}
      {range(5).map((i) => (
        <text key={i} x={130 + 100 * i} y={340}>
          {10 * i - 20}
        </text>
      ))}
      <text x="593" y={340}>
        cm
      </text>
      <path d={`M${x} 295l-7 -10h14Z`} fill={red} />
      <Tag x={329} y={368} w={265}>
        v = {p.speed} m/s · Φ = {display(r.flux * 1e6)} µWb
      </Tag>
    </>
  );
}
export const scenes = {
  power: Power,
  rc: RC,
  magnet: Magnet,
  induction: Induction,
};

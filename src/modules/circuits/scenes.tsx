import type { SceneProps } from "../../core/types";
import { drag, Bolt, Tag } from "../../instruments/parts";
import { models } from "./models";

const metal = "url(#pa-metal)",
  dark = "url(#pa-dark)",
  blue = "url(#pa-enamel)";
const red = "#c94c42",
  black = "#435971";
const at = (x: number, y: number) => "translate(" + x + " " + y + ")";
const show = (n: number) => String(Number(n.toPrecision(4)));

// Compact engineering prefixes for the narrow displays. Stored readings stay in SI.
const quantity = (value: number, unit: string) =>
  value > 0 && value < 0.1
    ? show(value * 1000) + " m" + unit
    : show(value) + " " + unit;

function Terminal({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g transform={at(x, y)}>
      <circle r={10} fill={dark} />
      <circle r={8} fill={color} stroke="#d4deed" />
      <circle r={3} fill="#24354a" />
    </g>
  );
}

function Supply({ props, id }: { props: SceneProps; id: keyof typeof models }) {
  const { p, r, lang } = props;
  const label = lang ? "旋转调节电压" : "Adjust source voltage";
  return (
    <g transform={at(21, 82)}>
      <rect y="6" width="140" height="200" rx="14" fill={dark} />
      <rect width="140" height="200" rx="14" fill={metal} stroke="#697c97" />
      <text x="67" y="22" fill="#20334c" fontWeight={700}>
        {lang ? "直流电源" : "DC supply"}
      </text>
      <rect
        x="10"
        y="32"
        width="112"
        height="60"
        rx="5"
        fill="#14293c"
        stroke="#566986"
        strokeWidth="2"
      />
      <g fill="#94f4cb" fontSize="20" fontFamily="monospace">
        <text x="66" y="57">
          {p.voltage.toFixed(1)} V
        </text>
        <text x="66" y="81" fontSize="18">
          {quantity(r.current, "A")}
        </text>
      </g>
      <g
        {...drag(
          props,
          models[id],
          "voltage",
          (x, y) => 6 + (Math.atan2(x - 87, 228 - y) * 180) / Math.PI / 22,
          label,
        )}
      >
        <title>{label}</title>
        <g transform={at(66, 146)}>
          <circle r="48" fill="transparent" />
          {Array.from({ length: 13 }, (_, i) => (
            <path
              key={i}
              d={i % 3 ? "M0 -41v5" : "M0 -43v9"}
              stroke="#304862"
              strokeWidth={i % 3 ? 1.5 : 2.2}
              transform={"rotate(" + (i - 6) * 22 + ")"}
            />
          ))}
          <circle r="31" fill={dark} />
          <circle r="26" fill={blue} />
          <path
            d="M0 -25v13"
            stroke="white"
            strokeWidth="4"
            transform={"rotate(" + (p.voltage - 6) * 22 + ")"}
          />
          <text y="46" fill="#20334c" fontSize="12">
            0 – 12 V
          </text>
        </g>
      </g>
      <text x="132" y="27" fill="#ae3029" fontSize="17">
        +
      </text>
      <text x="132" y="187" fill="#20334c" fontSize="17">
        −
      </text>
      <Terminal x={140} y={45} color={red} />
      <Terminal x={140} y={159} color={black} />
    </g>
  );
}

function Switch({
  props,
  slot,
  y,
}: {
  props: SceneProps;
  slot: "" | "1" | "2";
  y: number;
}) {
  const key = "closed" + slot;
  const closed = !!props.p[key];
  const name = slot === "1" ? "S₁" : slot === "2" ? "S₂" : "S";
  const toggle = () => props.set(key, closed ? 0 : 1);
  const label = name + (props.lang ? " 开关" : " switch");
  return (
    <g
      transform={at(278, y)}
      role="switch"
      tabIndex={0}
      aria-label={label}
      aria-checked={closed}
      onClick={toggle}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (!e.repeat) toggle();
        }
      }}
      style={{ cursor: "pointer", touchAction: "manipulation" }}
    >
      <title>{label}</title>
      <rect x="-58" y="-57" width="116" height="122" fill="transparent" />
      <rect x="-52" y="-14" width="104" height="39" rx="7" fill={dark} />
      <rect
        x="-52"
        y="-18"
        width="104"
        height="39"
        rx="7"
        fill={metal}
        stroke="#6e809a"
      />
      <rect x="-39" y="-5" width="78" height="12" rx="6" fill="#2e4057" />
      <g transform={"rotate(" + (closed ? 0 : -34) + " -34 0)"}>
        <rect
          x="-40"
          y="-6"
          width="80"
          height="12"
          rx="5"
          fill="#efaa45"
          stroke="#a65c16"
        />
        <rect
          x="-18"
          y="-10"
          width="36"
          height="20"
          rx="5"
          fill={blue}
          stroke="#184cb4"
        />
        <path d="M-5 -6v12M0 -6v12M5 -6v12" stroke="#a5cfff" opacity=".8" />
      </g>
      <Bolt x={-34} y={0} r={7} />
      <Bolt x={34} y={0} r={7} />
      <text y="51" fontSize="16">
        {name} ·{" "}
        {props.lang ? (closed ? "闭合" : "断开") : closed ? "Closed" : "Open"}
      </text>
    </g>
  );
}

function Load({
  props,
  id,
  y,
  slot,
}: {
  props: SceneProps;
  id: keyof typeof models;
  y: number;
  slot: 1 | 2;
}) {
  const { p, r, lang } = props;
  const key = "r" + slot;
  const x = 467;
  const name = slot === 1 ? "R₁" : "R₂";
  const label = (lang ? "拖动调节电阻 " : "Slide to adjust ") + name;
  const offset = -66 + ((p[key] - 1) * 132) / 99;
  return (
    <g transform={at(x, y)}>
      <rect x="-92" y="-19" width="184" height="46" rx="10" fill={dark} />
      <rect
        x="-92"
        y="-24"
        width="184"
        height="46"
        rx="10"
        fill={metal}
        stroke="#768aa5"
      />
      <rect x="-73" y="-14" width="146" height="26" rx="4" fill="#4d271b" />
      <rect
        x="-71"
        y="-12"
        width="142"
        height="22"
        rx="3"
        fill="url(#pa-copper)"
      />
      <rect x="-71" y="-12" width="142" height="22" fill="url(#pa-knurl)" />
      <Bolt x={-82} y={0} />
      <Bolt x={82} y={0} />
      <g
        {...drag(
          props,
          models[id],
          key,
          (px) => 1 + ((px - x + 66) * 99) / 132,
          label,
        )}
      >
        <title>{label}</title>
        <rect x="-93" y="-32" width="186" height="65" fill="transparent" />
        <g transform={at(offset, 0)}>
          <rect
            x="-12"
            y="-28"
            width="24"
            height="54"
            rx="6"
            fill={blue}
            stroke="#13489e"
          />
          <path
            d="M-7 -7h14M-7 -1h14M-7 5h14"
            stroke="#ceebff"
            strokeWidth="2"
          />
        </g>
      </g>
      <text y="-44" fontSize="18">
        {name} = {p[key]} Ω
      </text>
      <Tag x={0} y={50} w={194}>
        {quantity(r["v" + slot], "V")} · {quantity(r["i" + slot], "A")}
      </Tag>
    </g>
  );
}

function Arrow({
  x,
  y,
  rotation = 0,
}: {
  x: number;
  y: number;
  rotation?: number;
}) {
  return (
    <path
      transform={at(x, y) + " rotate(" + rotation + ")"}
      d="M-9 -8L10 0L-9 8Z"
      fill="var(--accent)"
      stroke="var(--card)"
      strokeWidth="1.3"
    />
  );
}

function Network({
  props,
  id,
}: {
  props: SceneProps;
  id: keyof typeof models;
}) {
  const { r, lang } = props;
  const parallel = id === "parallel";
  return (
    <>
      <g
        fill="none"
        strokeWidth={6}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          d={"M161 127H199V90H237" + (parallel ? "M199 127V237H237" : "")}
          stroke={red}
        />
        <path d="M319 90H383" stroke={parallel ? red : "#bc7133"} />
        <path d="M551 90H613V237H551" stroke={parallel ? black : "#bc7133"} />
        {parallel ? (
          <>
            <path d="M319 237H383" stroke={red} />
            <path d="M613 237V315H181V241H161" stroke={black} />
          </>
        ) : (
          <path d="M383 237H161" stroke={black} />
        )}
      </g>
      {parallel && (
        <>
          <circle cx={199} cy={127} r="6" fill={red} />
          <circle cx={613} cy={237} r="6" fill={black} />
        </>
      )}
      <Supply props={props} id={id} />
      <Switch props={props} y={90} slot={parallel ? "1" : ""} />
      {parallel && <Switch props={props} y={237} slot="2" />}
      <Load props={props} id={id} y={90} slot={1} />
      <Load props={props} id={id} y={237} slot={2} />
      {r.i1 > 0 && (
        <>
          <Arrow x={351} y={90} />
          <Arrow x={613} y={166} rotation={90} />
        </>
      )}
      {r.i2 > 0 && <Arrow x={351} y={237} rotation={parallel ? 0 : 180} />}
      {parallel && r.current > 0 && <Arrow x={248} y={315} rotation={180} />}
      {!parallel && (
        <Tag x={272} y={197} w={119}>
          I = {quantity(r.current, "A")}
        </Tag>
      )}
      <rect
        x="21"
        y="339"
        width="618"
        height="44"
        rx="10"
        fill="var(--card)"
        stroke="var(--line)"
      />
      <g fontSize="16">
        <text x="157" y="367">
          {lang ? "等效电阻" : "Equivalent R"} ={" "}
          {r.conductance === 0 ? "∞" : show(r.resistance)} Ω
        </text>
        <path d="M295 348V374" stroke="var(--line)" />
        <text x="467" y="367" fontSize="14">
          {lang ? "电源" : "Supply"} {quantity(r.power, "W")} · P₁ + P₂ ={" "}
          {quantity(r.p1 + r.p2, "W")}
        </text>
      </g>
    </>
  );
}
function Series(props: SceneProps) {
  return <Network props={props} id="series" />;
}
function Parallel(props: SceneProps) {
  return <Network props={props} id="parallel" />;
}
export const scenes = { series: Series, parallel: Parallel };

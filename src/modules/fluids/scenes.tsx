import type { SceneProps } from "../../core/types";
import { Bolt, Tag, drag } from "../../instruments/parts";
import { models } from "./models";

const steel = "url(#pa-steel)",
  metal = "url(#pa-metal)",
  dark = "url(#pa-dark)",
  blue = "url(#pa-enamel)",
  copper = "url(#pa-copper)";
const at = (x: number, y: number) => `translate(${x},${y})`;
const list = (n: number) => Array.from({ length: n }, (_, i) => i);

function Water() {
  return (
    <defs>
      <linearGradient id="fluid-water" x2="0" y2="1">
        <stop stopColor="#7ddbf8" stopOpacity=".30" />
        <stop offset="1" stopColor="#1387ea" stopOpacity=".53" />
      </linearGradient>
    </defs>
  );
}

function Tank({ top }: { top: number }) {
  return (
    <>
      <Water />
      <ellipse cx="226" cy="341" rx="185" ry="14" fill="url(#pa-shadow)" />
      <rect
        x="69"
        y={top}
        width="304"
        height={320 - top}
        fill="url(#fluid-water)"
      />
      <path d={`M69 ${top}h304`} stroke="#229bda" strokeWidth="3" />
      <path
        d="M65 42V319Q65 324 70 324H372Q377 324 377 319V42"
        fill="none"
        stroke="#778ba9"
        strokeWidth="9"
      />
      <path
        d="M65 42V319Q65 324 70 324H372Q377 324 377 319V42"
        fill="none"
        stroke="#d4e7f7"
        strokeWidth="5"
      />
      <path
        d="M79 45V314M361 45V314"
        stroke="#fff"
        strokeOpacity=".45"
        strokeWidth="5"
      />
      <rect x="51" y="324" width="340" height="15" rx="4" fill={dark} />
      <rect x="51" y="323" width="340" height="11" rx="4" fill={metal} />
      {[66, 376].map((x) => (
        <Bolt x={x} y={329} r={4} key={x} />
      ))}
    </>
  );
}

function Pressure(props: SceneProps) {
  const { p, r, lang } = props;
  const y = 67 + p.depth * 78;
  const hint = lang ? "上下拖动压力探头" : "Drag the pressure probe vertically";
  return (
    <>
      <Tank top={67} />
      <text x="220" y="38">
        {lang ? "液面" : "Surface"} · {p.surface} Pa
      </text>
      <rect
        x="86"
        y="55"
        width="66"
        height="258"
        rx="3"
        fill="#f6fbff"
        opacity=".82"
      />
      {list(31).map((i) => (
        <g key={i} transform={at(151, 67 + i * 7.8)}>
          <path
            d={i % 5 ? "M-11 0H0" : "M-24 0H0"}
            stroke="#365878"
            strokeWidth={i % 5 ? 1 : 1.6}
          />
          {i % 5 === 0 && (
            <text x="-44" y="5" fill="#254164">
              {(i / 10).toFixed(1)}
            </text>
          )}
        </g>
      ))}
      <path
        d={`M151 ${y}H235`}
        stroke="#2163cd"
        strokeDasharray="4 3"
        strokeWidth="2"
      />
      <path
        d={`M243 ${y} C360 ${y} 331 21 400 21 Q522 21 522 90`}
        stroke="#34485d"
        fill="none"
        strokeWidth="5"
      />
      <g
        {...drag(
          props,
          models.pressure,
          "depth",
          (_, Y) => (Y - 67) / 78,
          hint,
        )}
        transform={at(238, y)}
      >
        <title>{hint}</title>
        <rect x="-37" y="-30" width="108" height="60" fill="transparent" />
        <rect
          x="-23"
          y="-11"
          width="64"
          height="22"
          rx="4"
          fill={metal}
          stroke="#69819e"
        />
        <rect x="-19" y="-15" width="45" height="30" rx="7" fill={dark} />
        <circle r="12" fill={blue} stroke="#b1cbf1" strokeWidth="2" />
        <circle r="4" fill="white" />
        <path d="M32 -7V7M36 -7V7" stroke="#61748b" strokeWidth="2" />
      </g>
      <Tag x={220} y={363} w={155}>
        h = {p.depth.toFixed(2)} m
      </Tag>
      <g transform={at(522, 181)}>
        <rect x="-16" y="-106" width="32" height="26" rx="5" fill={steel} />
        <rect x="-105" y="-89" width="210" height="193" rx="20" fill={dark} />
        <rect
          x="-104"
          y="-94"
          width="208"
          height="191"
          rx="19"
          fill={metal}
          stroke="#70829f"
        />
        <rect x="-94" y="-84" width="188" height="171" rx="13" fill={dark} />
        <path d="M-74 0H74" stroke="#6b819a" />
        {[r.gauge, r.absolute].map((v, i) => (
          <g key={i} transform={at(0, 79 * i - 53)}>
            <text fill="#d8edff">
              {i === 0
                ? lang
                  ? "表压"
                  : "Gauge"
                : lang
                  ? "绝对压强"
                  : "Absolute"}
            </text>
            <text fill="#85e3ff" y="34" fontSize="23">
              {+v.toFixed(1)} Pa
            </text>
          </g>
        ))}
      </g>
      <text x="522" y="320">
        ρ = {p.density} kg/m³
      </text>
    </>
  );
}

function Buoyancy(props: SceneProps) {
  const { lang, p, r } = props;
  const side = 72 * Math.cbrt(p.volume);
  const ratio = r.objectDensity / p.density;
  const neutral = Math.abs(ratio - 1) < 1e-12;
  const sink = ratio > 1 && !neutral;
  const top = 118;
  const bottom = neutral
    ? 220 + side / 2
    : sink
      ? 306
      : top + (side * r.fraction) / 100;
  const hint = lang ? "左右拖动改变质量" : "Drag left or right to set mass";
  const status = neutral
    ? lang
      ? "悬浮"
      : "Neutral"
    : sink
      ? lang
        ? "下沉至网架"
        : "Sunk to mesh"
      : lang
        ? "漂浮"
        : "Floating";
  const colors = ["#276edb", "#ce631c", "#309581"];
  return (
    <>
      <Tank top={top} />
      <rect
        x="101"
        y="306"
        width="240"
        height="7"
        fill={metal}
        stroke="#8094af"
      />
      <rect x="101" y="306" width="240" height="7" fill="url(#pa-knurl)" />
      <path d="M112 313V320M330 313V320" stroke="#7791ac" strokeWidth="7" />
      <g transform={at(221 - side / 2, bottom - side)}>
        <rect
          width={side}
          height={side}
          rx="3"
          fill={copper}
          stroke="#ac5018"
        />
        <rect
          x="4"
          y="4"
          width={side - 8}
          height={side - 8}
          rx="2"
          stroke="#ffe6d3"
          fill="#f68e3e"
          strokeOpacity=".85"
        />
        <path
          d={`M6 6L${side - 6} ${side - 6}M6 ${side - 6}L${side - 6} 6`}
          stroke="#e47723"
          strokeWidth="4"
        />
        <rect
          y={side * (1 - r.fraction / 100)}
          width={side}
          height={(side * r.fraction) / 100}
          fill="#0e7fcc"
          opacity=".21"
        />
      </g>
      <path d={`M71 ${top}H370`} stroke="#5ad2fe" strokeWidth="2" />
      <text x="221" y="363">
        {status} · {+r.fraction.toFixed(1)}% {lang ? "浸入" : "submerged"}
      </text>
      <g transform={at(515, 56)}>
        <text>
          {lang ? "质量" : "Mass"} · {p.mass.toFixed(2)} kg
        </text>
        <g
          {...drag(
            props,
            models.buoyancy,
            "mass",
            (x) => 0.1 + (2.9 * (x - 420)) / 190,
            hint,
          )}
        >
          <title>{hint}</title>
          <rect x="-112" y="7" width="224" height="57" fill="transparent" />
          <rect x="-95" y="33" width="190" height="7" rx="3" fill={dark} />
          {list(11).map((i) => (
            <path d={`M${i * 19 - 95} 22v6`} key={i} stroke="var(--muted)" />
          ))}
          <g transform={at(-95 + ((p.mass - 0.1) * 190) / 2.9, 36)}>
            <circle r="16" fill={blue} stroke="#194990" />
            <path d="M-6 -6V6M0 -6V6M6 -6V6" stroke="white" strokeWidth="2" />
          </g>
        </g>
        {[r.buoyancy, r.weight, r.support].map((force, i) => (
          <g key={i} transform={at(-95, 105 + 65 * i)}>
            <text textAnchor="start">
              {models.buoyancy.metrics[i + 2].label[lang]}
            </text>
            <text x="190" textAnchor="end">
              {force.toFixed(2)} N
            </text>
            <rect y="12" width="190" height="11" rx="4" fill="var(--line)" />
            <rect
              y="12"
              width={(190 * force) / r.weight}
              height="11"
              rx="4"
              fill={colors[i]}
            />
          </g>
        ))}
        <text y="304">ρ = {+r.objectDensity.toFixed(1)} kg/m³</text>
      </g>
    </>
  );
}

function Cylinder({ props, after }: { props: SceneProps; after: boolean }) {
  const { p, r, lang } = props;
  const x = after ? 539 : 355;
  const surface = 316 - 2.55 * (p.initial + (after ? p.volume : 0));
  const hint = lang
    ? "拖动改变初始水量"
    : "Drag to adjust starting water volume";
  const q = p.cylinderStep;
  const major = q === 1.5 ? 15 : 10;
  // Sample cross-section occupies 70% of the bore, so its depicted
  // volume and rise in water level vary together. A thin clamp holds it.
  const height = (2.55 * p.volume) / 0.7;
  return (
    <g transform={at(x, 0)}>
      <text y="32">
        {after ? (lang ? "浸入后" : "After") : lang ? "浸入前" : "Before"}
      </text>
      <rect
        x="-50"
        y={surface}
        width="100"
        height={316 - surface}
        fill="url(#fluid-water)"
      />
      <path
        d="M-59 48L-51 55V312Q-51 319 -44 319H44Q51 319 51 312V55L59 48"
        stroke="#829db6"
        strokeWidth="5"
        fill="none"
      />
      <path
        d="M-45 58V308M45 58V308"
        stroke="white"
        strokeWidth="3"
        opacity=".6"
      />
      {after && (
        <>
          <path d={`M0 47V${309 - height}`} stroke="#515f74" strokeWidth="2" />
          <rect
            y={309 - height}
            x="-41.8"
            width="83.6"
            height={height}
            fill={copper}
            rx="2"
          />
          <rect
            y={309 - height}
            x="-41.8"
            width="83.6"
            height={height}
            fill="#1b77c3"
            opacity=".22"
          />
        </>
      )}
      <rect
        x="-67"
        y="318"
        width="134"
        height="12"
        rx="4"
        fill={metal}
        stroke="#7c91aa"
      />
      {list(Math.floor(100 / q) + 1).map((i) => (
        <g key={i} transform={at(53, 316 - i * q * 2.55)}>
          <path
            d={(i * q) % major === 0 ? "M0 0H15" : "M0 0H7"}
            stroke="var(--muted)"
            strokeWidth={(i * q) % major === 0 ? 1.6 : 0.9}
          />
          {(i * q) % major === 0 && i > 0 && (
            <text x="31" y="4" fontSize="12">
              {i * q}
            </text>
          )}
        </g>
      ))}
      <g
        {...(after
          ? {}
          : drag(
              props,
              models.density,
              "initial",
              (_, y) => (316 - y) / 2.55,
              hint,
            ))}
      >
        <path d={`M-51 ${surface}H57`} stroke="#197ede" strokeWidth="2.5" />
        {!after && (
          <>
            <title>{hint}</title>
            <rect
              x="-64"
              y={surface - 27}
              width="119"
              height="54"
              fill="transparent"
            />
            <circle cx="-34" cy={surface} r="15" fill={blue} />
            <path
              d={`M-40 ${surface - 3}l6 -6 6 6M-40 ${surface + 3}l6 6 6 -6`}
              stroke="white"
              strokeWidth="2"
              fill="none"
            />
          </>
        )}
      </g>
      <Tag x={0} y={355} w={101}>
        {after ? r.after : r.before} mL
      </Tag>
    </g>
  );
}

function Density(props: SceneProps) {
  const { p, r, lang } = props;
  const hint = lang ? "清除天平零点偏移" : "Calibrate balance to zero offset";
  const tare = () => props.set("zero", 0);
  const height = (2.55 * p.volume) / 0.7;
  return (
    <>
      <Water />
      <Cylinder props={props} after={false} />
      <Cylinder props={props} after />
      <g transform={at(139, 210)}>
        <text y="-178">{lang ? "干燥称重" : "Dry mass"}</text>
        <ellipse cy="121" rx="122" ry="16" fill="url(#pa-shadow)" />
        <rect
          x="-42"
          y={-height}
          width="84"
          height={height}
          rx="3"
          fill={copper}
        />
        <rect x="-29" y="10" width="58" height="35" fill={steel} />
        <rect
          x="-95"
          width="190"
          height="14"
          rx="4"
          fill={metal}
          stroke="#6b82a0"
        />
        <rect x="-113" y="32" width="226" height="83" rx="12" fill={dark} />
        <rect
          x="-113"
          y="26"
          width="226"
          height="82"
          rx="12"
          fill={metal}
          stroke="#71879e"
        />
        <rect x="-99" y="40" width="134" height="54" rx="6" fill={dark} />
        <text x="-32" y="75" fontSize="23" fill="#8ce5ff">
          {r.reading.toFixed(1)} g
        </text>
        <g
          role="button"
          tabIndex={0}
          aria-label={hint}
          onClick={tare}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              tare();
            }
          }}
          style={{ cursor: "pointer", touchAction: "manipulation" }}
        >
          <title>{hint}</title>
          <rect
            x="45"
            y="41"
            width="56"
            height="52"
            rx="9"
            fill={blue}
            stroke="#194990"
          />
          <text x="73" y="72" fill="white">
            {lang ? "调零" : "Zero"}
          </text>
        </g>
        <text y="150">
          {lang ? "零点偏移" : "Zero offset"} · {p.zero.toFixed(1)} g
        </text>
      </g>
    </>
  );
}

export const scenes = {
  pressure: Pressure,
  buoyancy: Buoyancy,
  density: Density,
};

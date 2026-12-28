import { useId } from "react";
import "./new-art.css";

const marks = (n: number) => Array.from({ length: n }, (_, i) => i);
const ink = "#273951",
  crimson = "#f13f50",
  navy = "#165acf",
  aqua = "#07887f";
const colors = {
  steel: [
    "#50627d",
    "#b9cde1",
    "#ffffff",
    "#abbfd2",
    "#7187a2",
    "#3d4e68",
    "#97adc6",
  ],
  graphite: ["#18273c", "#485e79", "#71849b", "#435670", "#202e43", "#0d1d35"],
  blue: ["#bde6ff", "#76bbff", "#2177e7", "#164db3", "#123680"],
  coral: ["#ffe6cd", "#ffb56a", "#f47138", "#d74314", "#a63418"],
  mint: ["#bdfff2", "#3cceb2", "#13ac9a", "#08716e", "#045458"],
  brass: ["#b37538", "#f9bf7f", "#ffedc9", "#e9ad67", "#945b2d"],
  glass: [
    "#458aba88",
    "#ffffffbc",
    "#a7e7ff70",
    "#deffff96",
    "#85caec77",
    "#3070aa87",
  ],
  water: ["#66dcff87", "#46c5ff8c", "#3396efac", "#2f89dbb5"],
  wood: ["#f9c378", "#ffa549", "#d27526"],
  lens: [
    "#317cbbad",
    "#59d2ed75",
    "#dafaffbd",
    "#ffffffa1",
    "#68dbf996",
    "#218ec7bf",
  ],
};
const arrow = (
  x: number,
  y: number,
  length: number,
  deg: number,
  color: string,
) => (
  <g transform={`translate(${x} ${y}) rotate(${deg})`} fill={color}>
    <rect x="0" y="-1.55" width={length - 8} height="3.1" rx="1.55" />
    <path d={`M${length} 0l-11 -5.5v11Z`} />
  </g>
);
const text = (x: number, y: number, label: string, color = ink) => (
  <text
    x={x}
    y={y}
    fill={color}
    fontFamily="Georgia, serif"
    fontStyle="italic"
    fontSize="17"
  >
    {label}
  </text>
);
const tick = (n: number, spacing: number) => (
  <g stroke="#285581" strokeWidth="1.2">
    {marks(n).map((i) => (
      <path key={i} d={`M0 ${i * spacing}h${i % 5 ? 7 : 15}`} />
    ))}
  </g>
);
const dash = "4 4";

export function NewArt({ id }: { id: string }) {
  const uid = useId();
  const fill = (key: keyof typeof colors | "shadow") =>
    "url(#" + uid + key + ")";
  const shade = (x: number, y: number, rx: number) => (
    <ellipse cx={x} cy={y} rx={rx} ry="8" fill={fill("shadow")} />
  );
  const bolt = (x: number, y: number, r = 4) => (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill={fill("steel")} stroke={ink} />
      <path
        d={`M-${r * 0.65} ${r * 0.35}L${r * 0.65} -${r * 0.35}`}
        stroke={ink}
      />
    </g>
  );
  const cart = (x: number, dir: number) => (
    <g transform={`translate(${x} 0) scale(${dir} 1)`}>
      <rect x="30" y="84" width="21" height="11" rx="3" fill={fill("steel")} />
      <rect
        x="47"
        y="80"
        width="6"
        height="19"
        rx="2"
        fill={fill("graphite")}
      />
      <rect
        x="-40"
        y="69"
        width="80"
        height="38"
        rx="6"
        fill={fill(dir === 1 ? "blue" : "coral")}
      />
      <path
        d="M-35 73H35"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
        opacity=".6"
      />
      <rect
        x="-34"
        y="81"
        width="68"
        height="9"
        rx="2"
        fill="#152844"
        opacity=".35"
      />
      {marks(14).map((i) => (
        <path key={i} d={`M${i * 4.7 - 31} 83v5`} stroke="#fff" opacity=".75" />
      ))}
      <rect
        x="-41"
        y="99"
        width="82"
        height="9"
        rx="3"
        fill={fill("graphite")}
      />
      {[-24, 24].map((p) => (
        <g key={p}>
          <circle cx={p} cy="109" r="12" fill={ink} />
          <circle cx={p} cy="109" r="9" fill={fill("steel")} />
          {bolt(p, 109, 4)}
        </g>
      ))}
    </g>
  );
  const resistor = (x: number, y: number, second = false) => (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M-39 -8Q-37 -15 -29 -14L-15 -12H15L29 -14Q37 -15 39 -8V8Q37 15 29 14L15 12H-15L-29 14Q-37 15 -39 8Z"
        fill={fill("brass")}
      />
      {[second ? "#a84b22" : "#dd381c", "#202432", "#70331d", "#c38d19"].map(
        (c, i) => (
          <path
            key={i}
            d={`M${[-27, -14, -1, 24][i]} -12q-2 12 0 24`}
            stroke={c}
            strokeWidth="6"
            fill="none"
          />
        ),
      )}
      <path
        d="M-35 -7H35"
        stroke="#fff"
        strokeWidth="3"
        opacity=".52"
        strokeLinecap="round"
      />
    </g>
  );
  const parallel = id === "parallel";
  const mirror = id === "reflection";
  const fluid = id === "pressure";
  const top = fluid ? 35 : 52;
  const level = fluid ? 65 : 89;
  const left = fluid ? 84 : 98;
  const width = fluid ? 152 : 174;
  const ray = (d: string) => (
    <g
      fill="none"
      stroke={crimson}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} opacity=".14" strokeWidth="9" />
      <path d={d} strokeWidth="3.5" />
      <path d={d} stroke="#fff" strokeWidth="1.15" opacity=".83" />
    </g>
  );
  const pointer = (x: number, y: number, angle: number) => (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path d="M-5 -4L5 0L-5 4Z" fill={crimson} />
    </g>
  );
  return (
    <svg aria-hidden="true" viewBox="0 0 370 178" className="art">
      <defs>
        {Object.entries(colors).map(([name, stops]) => {
          const vertical = !["lens", "glass"].includes(name);
          return (
            <linearGradient
              id={uid + name}
              key={name}
              x2={vertical ? 0 : 1}
              y2={vertical ? 1 : 0}
            >
              {stops.map((c, i) => (
                <stop key={i} offset={i / (stops.length - 1)} stopColor={c} />
              ))}
            </linearGradient>
          );
        })}
        <radialGradient id={uid + "shadow"}>
          <stop stopColor="#284466" stopOpacity=".4" />
          <stop offset="1" stopColor="#284466" stopOpacity="0" />
        </radialGradient>
      </defs>
      {id === "collision" && (
        <>
          {shade(185, 145, 139)}
          <rect
            x="51"
            y="121"
            width="268"
            height="16"
            rx="4"
            fill={fill("steel")}
          />
          <path d="M55 122H315M55 133H315" stroke={ink} />
          {marks(51).map((i) => (
            <path
              key={i}
              d={`M${60 + i * 5} 123v${i % 5 ? 4 : 8}`}
              stroke="#455979"
            />
          ))}
          {cart(119, 1)}
          {cart(251, -1)}
          {arrow(77, 45, 88, 0, navy)}
          {arrow(279, 45, 67, 180, "#d75221")}
          <path
            d="M45 81h24m-36 9h21m7 0h8m-26 9h26M301 81h20m-20 9h29m-29 9h17"
            stroke="#6b87ac"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </>
      )}
      {id === "incline" && (
        <>
          {shade(182, 152, 130)}
          <path
            d="M75 142H290V44Z"
            fill="#e9b56e4a"
            stroke="#c9823c"
            strokeWidth="2"
          />
          <path
            d="M138 134H280V69Z"
            fill="#faede0"
            stroke="#d1985f"
            strokeWidth="1.6"
          />
          <g transform="translate(75 142) rotate(-24.5)">
            <rect
              x="-11"
              y="-11"
              width="252"
              height="12"
              rx="2"
              fill={fill("brass")}
            />
            <path d="M-10 -10H240" stroke="#704227" strokeWidth="1.6" />
            <rect
              x="91"
              y="-61"
              width="75"
              height="50"
              rx="6"
              fill={fill("blue")}
            />
            <path d="M96 -57H161" stroke="#fff" strokeWidth="2" opacity=".65" />
            {bolt(101, -49)}
            {bolt(156, -49)}
            {bolt(101, -22)}
            {bolt(156, -22)}
            {arrow(82, -36, 57, 180, navy)}
          </g>
          <path
            d="M128 142A53 53 0 0 0 123.2 120"
            fill="none"
            stroke="#a65522"
            strokeWidth="2"
          />
          {text(137, 137, "θ", "#a65522")}
          {arrow(177, 56, 71, 90, crimson)}
          <circle cx="177" cy="56" r="4.5" fill={crimson} stroke="#fff" />
          {text(186, 119, "mg", "#c62639")}
        </>
      )}
      {(id === "series" || parallel) && (
        <>
          {shade(185, 158, 98)}
          <path
            d={
              parallel
                ? "M139 134H98Q88 134 88 124V42Q88 32 98 32H272Q282 32 282 42V124Q282 134 272 134H225M88 81H282"
                : "M139 134H84Q74 134 74 124V60Q74 50 84 50H286Q296 50 296 60V124Q296 134 286 134H225"
            }
            fill="none"
            stroke={ink}
            strokeWidth="4.5"
          />
          {parallel ? (
            <>
              {resistor(185, 32)}
              {resistor(185, 81, true)}
              {[88, 282].map((x) => (
                <circle key={x} cx={x} cy="81" r="6" fill={ink} />
              ))}
              {arrow(105, 20, 29, 0, aqua)}
              {arrow(105, 69, 29, 0, aqua)}
            </>
          ) : (
            <>
              {resistor(128, 50)}
              {resistor(242, 50, true)}
              {arrow(161, 23, 48, 0, aqua)}
            </>
          )}
          <g transform="translate(185 134)">
            <rect
              x="-54"
              y="-7"
              width="105"
              height="14"
              rx="3"
              fill={fill("steel")}
            />
            <rect
              x="-46"
              y="-17"
              width="94"
              height="34"
              rx="4"
              fill={fill("graphite")}
            />
            <path
              d="M-42 -17H-13V17H-42Q-46 17 -46 13V-13Q-46 -17 -42 -17"
              fill={fill("brass")}
            />
            <path d="M-30 -7V7M-37 0H-23" stroke={ink} strokeWidth="3" />
            <path d="M26 0H39" stroke="white" strokeWidth="3" />
            <path d="M-42 -12H44" stroke="#fff" strokeWidth="2" opacity=".27" />
          </g>
        </>
      )}
      {id === "density" && (
        <>
          {shade(181, 156, 148)}
          <path
            d="M69 149L74 124Q75 118 81 118H181Q188 118 189 124L194 149Z"
            fill={fill("graphite")}
          />
          <rect
            x="68"
            y="145"
            width="127"
            height="9"
            rx="4"
            fill={fill("steel")}
          />
          <rect
            x="76"
            y="108"
            width="110"
            height="13"
            rx="4"
            fill={fill("steel")}
          />
          <rect
            x="89"
            y="126"
            width="57"
            height="17"
            rx="2"
            fill="#bcf7ee"
            stroke={ink}
          />
          <text x="133" y="138.5" fontSize="12" fill={ink}>
            g
          </text>
          <path d="M96 135h6m5 0h6m5 0h6" stroke={ink} strokeWidth="2" />
          {bolt(160, 134, 5)}
          <circle cx="176" cy="134" r="5" fill={fill("mint")} />
          <path d="M100 59L114 48H162L148 59Z" fill="#90d7ff" />
          <path d="M148 59L162 48V98L148 108Z" fill="#134cb5" />
          <rect x="100" y="59" width="48" height="49" fill={fill("blue")} />
          <path
            d="M101 106V60H147"
            stroke="white"
            opacity=".65"
            strokeWidth="2"
            fill="none"
          />
          <g transform="translate(247 0)">
            <path
              d="M-37 149L-26 141H26L37 149V154H-37Z"
              fill={fill("steel")}
              stroke="#5f91a6"
            />
            <path
              d="M-31 22H30Q24 25 24 34V138Q24 144 17 144H-17Q-24 144 -24 138V34Z"
              fill={fill("glass")}
              stroke="#5194b1"
              strokeWidth="2"
            />
            <rect
              x="-20"
              y="69"
              width="40"
              height="71"
              rx="2"
              fill={fill("water")}
            />
            <ellipse cy="69" rx="20" ry="3.5" fill="#94e3ff" stroke="#2398cf" />
            <ellipse
              cy="22"
              rx="31"
              ry="4"
              fill="#dbf7ff"
              stroke="#568faa"
              strokeWidth="2"
            />
            <g transform="translate(23 37) scale(-1 1)">{tick(26, 3.8)}</g>
            <path
              d="M-16 36V132"
              stroke="white"
              strokeWidth="4"
              strokeLinecap="round"
              opacity=".7"
            />
            <text x="-14" y="58" fill="#2f6587" fontSize="12">
              mL
            </text>
          </g>
        </>
      )}
      {(fluid || id === "buoyancy") && (
        <>
          {shade(left + width / 2, 155, width * 0.67)}
          <rect
            x={left}
            y={top}
            width={width}
            height={149 - top}
            rx="8"
            fill={fill("glass")}
            fillOpacity=".48"
          />
          {!fluid && (
            <g>
              <rect
                x="150"
                y="66"
                width="70"
                height="46"
                rx="4"
                fill={fill("wood")}
                stroke="#ad5f29"
                strokeWidth="1.5"
              />
              <path
                d="M153 73Q164 78 180 73T218 74M153 89Q165 89 177 85T218 85M152 99Q168 100 183 96T218 97M152 105Q164 103 178 104T218 103"
                stroke="#c17731"
                fill="none"
                strokeWidth="2"
              />
              <ellipse
                cx="190"
                cy="83"
                rx="9"
                ry="3.5"
                stroke="#c17731"
                fill="none"
              />
            </g>
          )}
          <rect
            x={left + 4}
            y={level}
            width={width - 8}
            height={145 - level}
            rx="2"
            fill={fill("water")}
          />
          <path
            d={
              fluid
                ? "M88 64Q158 68 232 64"
                : "M102 88Q126 92 150 88M220 88Q244 92 268 88"
            }
            stroke="#2097d6"
            strokeWidth="2"
            fill="none"
          />
          <path
            d={`M${left - 6} ${top}q6 0 6 8V140q0 9 10 9h${width - 20}q10 0 10 -9V${top + 8}q0 -8 6 -8`}
            stroke="#4a8fb4"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d={`M${left + 11} ${top + 10}V134`}
            strokeWidth="5"
            stroke="#fff"
            opacity=".7"
            strokeLinecap="round"
          />
          {fluid ? (
            <g>
              <g transform="translate(85 46)">{tick(21, 4.5)}</g>
              <path
                d="M119 65H139M119 119H139M129 66V118"
                fill="none"
                stroke="#225b92"
                strokeWidth="1.7"
              />
              {text(136, 97, "h", "#124372")}
              <path
                d="M179 117V42Q179 21 201 21H247Q275 21 275 48V67"
                stroke={ink}
                strokeWidth="4"
                fill="none"
              />
              <rect
                x="172"
                y="88"
                width="14"
                height="18"
                fill={fill("graphite")}
                rx="3"
              />
              <rect
                x="167"
                y="99"
                width="24"
                height="21"
                rx="4"
                fill={fill("steel")}
              />
              <rect
                x="167"
                y="115"
                width="24"
                height="5"
                rx="2"
                fill={fill("graphite")}
              />
              <g transform="translate(275 90)">
                <circle r="37" fill={fill("steel")} stroke="#384e66" />
                <circle r="31" fill="#f9fdff" stroke={ink} strokeWidth="2" />
                {marks(25).map((i) => (
                  <path
                    key={i}
                    transform={`rotate(${i * 10 - 120})`}
                    d={i % 3 ? "M0 -28v4" : "M0 -28v8"}
                    stroke={ink}
                    strokeWidth={i % 3 ? 1 : 2}
                  />
                ))}
                <path
                  d="M-5 7L12 -17"
                  stroke={crimson}
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <circle r="4" fill={ink} />
                <text y="21" textAnchor="middle" fill={ink} fontSize="12">
                  Pa
                </text>
              </g>
            </g>
          ) : (
            <>
              {arrow(185, 89, 58, -90, aqua)}
              {arrow(185, 89, 58, 90, crimson)}
              <circle cx="185" cy="89" r="4" fill={ink} stroke="#fff" />
              <text
                x="196"
                y="47"
                fill={aqua}
                fontFamily="Georgia, serif"
                fontStyle="italic"
                fontSize="17"
              >
                F
                <tspan dy="4" fontSize="12">
                  B
                </tspan>
              </text>
              {text(195, 136, "mg", "#ae1c33")}
              {[0, 1, 2, 3].map((i) => (
                <circle
                  key={i}
                  cx={[128, 236, 245, 135][i]}
                  cy={[121, 133, 111, 111][i]}
                  r={[4, 3, 5, 2.5][i]}
                  fill="#ebffff88"
                  stroke="#fff"
                />
              ))}
            </>
          )}
        </>
      )}
      {(mirror || id === "refraction") && (
        <g transform={mirror ? "translate(185 133)" : "translate(185 91)"}>
          {mirror ? (
            <g>
              {shade(0, 26, 149)}
              <rect
                x="-128"
                y="0"
                width="256"
                height="16"
                rx="3"
                fill={fill("steel")}
              />
              <path d="M-128 0H128" stroke="#4478bd" strokeWidth="3" />
              {marks(25).map((i) => (
                <path
                  key={i}
                  d={`M${i * 10 - 116} 5l-7 8`}
                  stroke={ink}
                  opacity=".6"
                />
              ))}
              <path
                d="M-99 0A99 99 0 0 1 99 0"
                fill="#aca9ff20"
                stroke="#707ac2"
              />
              {marks(37).map((i) => (
                <path
                  key={i}
                  transform={`rotate(${i * 5 - 90})`}
                  d={i % 3 ? "M0 -99v5" : "M0 -99v11"}
                  stroke="#5665a6"
                />
              ))}
            </g>
          ) : (
            <>
              <rect
                x="-130"
                width="260"
                height="85"
                fill={fill("water")}
                rx="4"
              />
              <path d="M-130 0H130" stroke="#2587be" strokeWidth="2" />
              {text(84, -9, "n₁", "#2763a3")}
              {text(84, 24, "n₂", "#205789")}
              <path
                d="M0 51A51 51 0 0 0 24 45"
                stroke={navy}
                strokeWidth="2"
                fill="none"
              />
            </>
          )}
          <path
            d={mirror ? "M0 -130V0" : "M0 -130V85"}
            stroke="#3e608e"
            strokeWidth="1.5"
            strokeDasharray={dash}
          />
          <path
            d="M-33 -33A46.67 46.67 0 0 1 0 -46.67"
            stroke={navy}
            strokeWidth="2"
            fill="none"
          />
          {mirror && (
            <path
              d="M0 -46.67A46.67 46.67 0 0 1 33 -33"
              stroke={navy}
              strokeWidth="2"
              fill="none"
            />
          )}
          {ray(mirror ? "M-79 -79L0 0L118 -118" : "M-40 -40L0 0L45.43 85")}
          {pointer(-49, -49, 45)}
          {mirror ? pointer(49, -49, -45) : pointer(18.7, 35, 61.87)}
          <g
            transform={`translate(${mirror ? -78 : -39} ${mirror ? -78 : -39}) rotate(45)`}
          >
            <rect
              x="-54"
              y="-11"
              width="45"
              height="22"
              rx="4"
              fill={fill("graphite")}
            />
            <rect
              x="-13"
              y="-9"
              width="11"
              height="18"
              rx="2"
              fill={fill("steel")}
            />
            <path d="M-36 -11H-20M-5 -8V8" stroke={crimson} strokeWidth="3" />
          </g>
        </g>
      )}
      {id === "lens" && (
        <>
          {shade(173, 162, 65)}
          <rect
            x="166"
            y="113"
            width="14"
            height="42"
            fill={fill("glass")}
            stroke="#487eab"
          />
          <rect
            x="130"
            y="149"
            width="86"
            height="11"
            rx="4"
            fill={fill("graphite")}
          />
          <path
            d="M173 9Q122 79 173 144Q224 79 173 9"
            fill={fill("lens")}
            stroke="#1679b8"
            strokeWidth="2"
          />
          <path
            d="M169 25Q146 64 156 99"
            stroke="#fff"
            strokeWidth="5"
            opacity=".64"
            strokeLinecap="round"
            fill="none"
          />
          {[-1, 0, 1].map((i) => (
            <g key={i}>
              {ray(`M68 ${79 + 36 * i}H173L312 ${79 - 19.6 * i}`)}
              {pointer(107, 79 + 36 * i, 0)}
            </g>
          ))}
          <circle cx="263" cy="79" r="4.5" fill={crimson} stroke="#fff" />
          {text(256, 110, "F", "#b12f42")}
        </>
      )}
    </svg>
  );
}

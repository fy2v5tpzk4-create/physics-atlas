import { useId } from "react";
import "./extra-art.css";

// Illustrations for the library. Live apparatus views belong to the lab modules.
const palette = {
  alloy: ["#3f5677", "#a2b9d5", "#fafeff", "#b3c6dc", "#617a9d", "#a9bcd4"],
  shaft: ["#485d78", "#c9d8e5", "#fff", "#93aecb", "#556e91"],
  ink: ["#18304e", "#536785", "#253850", "#101e35"],
  teal: ["#a1f7ee", "#2ec6b9", "#05918e", "#046062"],
  red: ["#ffa593", "#f74437", "#cf2935", "#911a36"],
  blue: ["#aaeaff", "#458bff", "#1661d7", "#123692"],
  copper: ["#a44611", "#ffab55", "#ffe9b6", "#e67a2c", "#972e0a"],
  water: ["#51d4f8a0", "#16a4efa0", "#176dc9af"],
  glass: ["#3885c86b", "#fff9", "#82cdf64a", "#d9fcff93", "#4486bf87"],
  prism: ["#bdeeff", "#ffffffca", "#7ac7f6ba", "#2590d6a5"],
  rubber: ["#ffdea1", "#ff922e", "#eb551a", "#ac2b0c", "#762513"],
  tungsten: ["#fff", "#fff9c0", "#ffe06e", "#ffa122"],
  glow: ["#fff8a6", "#ffd9436b", "#f8b71900"],
  shade: ["#22395c5e", "#263d6200"],
  flux: ["#ee392a", "#ff9242", "#ffda6b", "#7dccec", "#3678d9"],
};
type Tone = keyof typeof palette;
const ink = "#223756",
  blue = "#155cda",
  cyan = "#008698",
  red = "#e5334c";
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const label = (x: number, y: number, s: string, fill = ink) => (
  <text
    x={x}
    y={y}
    fill={fill}
    fontFamily="Georgia,serif"
    fontStyle="italic"
    fontSize={18}
    textAnchor="middle"
  >
    {s}
  </text>
);
const arrow = (
  x: number,
  y: number,
  len: number,
  degrees: number,
  color = blue,
) => (
  <g transform={`translate(${x} ${y}) rotate(${degrees})`} fill={color}>
    <rect width={len - 8} height="3.5" y="-1.75" rx="1.75" />
    <path d={`M${len} 0l-12 -6v12Z`} />
  </g>
);
const wavePath = (
  cycles: number,
  amplitude: number,
  x = 49,
  y = 92,
  width = 272,
) =>
  "M" +
  range(161)
    .map((i) =>
      [
        x + (width * i) / 160,
        y - amplitude * Math.sin((2 * Math.PI * cycles * i) / 160),
      ].join(" "),
    )
    .join("L");

export function ExtraArt({ id }: { id: string }) {
  const u = useId();
  const needed = new Set<Tone>();
  const paint = (k: Tone) => {
    needed.add(k);
    return "url(#" + u + k + ")";
  };
  const shade = (x: number, y: number, rx: number) => (
    <ellipse cx={x} cy={y} rx={rx} ry="9" fill={paint("shade")} />
  );
  const bolt = (x: number, y: number, r = 5) => (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill={paint("alloy")} stroke={ink} />
      <path
        d={`M${-0.6 * r} ${0.35 * r}l${1.2 * r} ${-0.7 * r}`}
        stroke={ink}
        strokeWidth="1.3"
      />
    </g>
  );
  const barMagnet = (x: number, y: number, size: number) => (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <rect
        x="-85"
        y="-20"
        width="170"
        height="40"
        rx="4"
        fill={paint("blue")}
      />
      <path d="M0 -20h-81q-4 0-4 4v32q0 4 4 4H0Z" fill={paint("red")} />
      <path d="M-80 -15h160" stroke="#ffffff8c" strokeWidth="2" />
      <path d="M0 -20v40" stroke="#fff" strokeWidth="2" />
      <g
        fontFamily="sans-serif"
        textAnchor="middle"
        fontSize={21}
        fontWeight="bold"
        fill="white"
      >
        <text x="-60" y="8">
          N
        </text>
        <text x="60" y="8">
          S
        </text>
      </g>
    </g>
  );
  const coil = (
    x: number,
    y: number,
    count: number,
    spacing: number,
    height: number,
  ) => (
    <g transform={`translate(${x} ${y})`} fill="none">
      {range(count).map((i) => (
        <ellipse
          key={i}
          cx={spacing * i}
          rx={height * 0.42}
          ry={height}
          stroke={paint("copper")}
          strokeWidth={spacing * 0.67}
        />
      ))}
    </g>
  );
  const thermometer = (x: number, y: number, level: number) => (
    <g transform={`translate(${x} ${y})`}>
      <rect
        x="-7"
        width="14"
        height="93"
        rx="7"
        fill="#ecfcff"
        stroke="#4188b6"
        strokeWidth="2"
      />
      <path
        d={`M0 94V${level}`}
        stroke={red}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle
        cy="92"
        r="9"
        fill={paint("red")}
        stroke="white"
        strokeWidth="2"
      />
      {range(14).map((i) => (
        <path
          key={i}
          d={`M9 ${8 + i * 5.5}h${i % 4 ? 5 : 10}`}
          stroke="#425779"
          strokeWidth="1.3"
        />
      ))}
    </g>
  );
  const illustration = () => {
    switch (id) {
      case "projectile":
        return (
          <>
            {shade(185, 146, 154)}
            <path d="M53 144H317" stroke="#af6943" strokeWidth="2" />
            <path
              d="M59 138Q185 -50 311 138"
              fill="none"
              stroke="#b35924"
              strokeDasharray="6 5"
              strokeWidth="2.5"
            />
            {range(9).map((i) => (
              <circle
                key={i}
                cx={59 + 31.5 * i}
                cy={138 - (376 * i * (8 - i)) / 64}
                r={5.5}
                fill="#eb7333"
                stroke="#fff2e0"
                strokeWidth="2"
              />
            ))}
            <g transform="translate(185 44) rotate(-24)">
              <circle r="30" fill={paint("rubber")} />
              <path
                d="M0 -30V30M-30 0H30M-19 -23C-3 -12 -3 12 -19 23M19 -23C3 -12 3 12 19 23"
                stroke="#5f271a"
                strokeWidth="2.3"
                fill="none"
              />
              <ellipse rx="8" ry="4" cy="-19" fill="#ffffff60" />
            </g>
            {arrow(185, 80, 48, 90, ink)}
            {label(202, 111, "g")}
          </>
        );
      case "newton":
        return (
          <>
            {shade(180, 151, 136)}
            <rect
              x="47"
              y="130"
              width="276"
              height="13"
              rx="4"
              fill={paint("alloy")}
            />
            <rect
              x="107"
              y="75"
              width="125"
              height="42"
              rx="6"
              fill={paint("teal")}
            />
            <rect x="107" y="107" width="125" height="9" fill={paint("ink")} />
            <rect
              x="125"
              y="42"
              width="89"
              height="33"
              rx="5"
              fill={paint("alloy")}
              stroke="#63748b"
            />
            <rect
              x="157"
              y="33"
              width="25"
              height="10"
              rx="4"
              fill={paint("alloy")}
            />
            <path d="M118 83H220" stroke="#d7fff8" strokeWidth="2" />
            {[134, 205].map((x) => (
              <g key={x}>
                <circle cx={x} cy="116" r="14" fill={ink} />
                {bolt(x, 116, 9)}
              </g>
            ))}
            {bolt(118, 96, 4)}
            {bolt(221, 96, 4)}
            <path
              d="M238 89h-6v11h6a5.5 5.5 0 0 0 0-11Z"
              stroke={ink}
              fill="none"
              strokeWidth="3"
            />
            <path
              d="M73 86h26M50 96h35m-14 10h28"
              stroke={blue}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {arrow(244, 94, 66, 0, blue)}
            {label(278, 82, "F", blue)}
          </>
        );
      case "energy":
        return (
          <>
            {shade(186, 156, 139)}
            <path
              d="M81 37H64M64 145H322"
              stroke="#7b94b4"
              strokeDasharray="4 4"
              strokeWidth="2"
            />
            {arrow(69, 74, 34, -90, cyan)}
            {arrow(69, 103, 39, 90, cyan)}
            {label(69, 95, "h", cyan)}
            {[11, 8, 2].map((width, i) => (
              <path
                key={i}
                d="M102 35C124 71 122 145 224 145A52 52 0 1 0 223.99 145H310"
                fill="none"
                strokeWidth={width}
                strokeLinecap="round"
                stroke={i === 0 ? ink : i === 1 ? "#86aac9" : "#e4f6ff"}
              />
            ))}
            <circle cx="116" cy="26" r="14" fill={paint("rubber")} />
            <path
              d="M224 94L261 57"
              stroke={blue}
              strokeDasharray="5 4"
              strokeWidth="2"
            />
            {label(231, 70, "R", blue)}
            {bolt(224, 93, 4)}
            <circle
              cx="224"
              cy="55"
              r="9"
              fill={paint("rubber")}
              opacity=".56"
            />
            <path
              d="M249 116A34 34 0 0 0 255 79"
              fill="none"
              stroke={cyan}
              strokeWidth="3"
            />
            <path d="M248 72l4 14 9 -6Z" fill={cyan} />
          </>
        );
      case "hydraulic":
        return (
          <>
            {shade(185, 156, 117)}
            <path
              d="M90 53v93H283V56H196V114H138V53Z"
              fill={paint("glass")}
              stroke="#567da9"
              strokeWidth="2"
            />
            <path d="M93 82V143H280V78H199V117H135V82Z" fill={paint("water")} />
            <path
              d="M99 94v39h173V93"
              fill="none"
              stroke="white"
              strokeOpacity=".5"
              strokeWidth="4"
            />
            {[
              [114, 46, 74],
              [239.5, 85, 69],
            ].map(([x, w, y]) => (
              <g key={x}>
                <rect
                  x={x - 8}
                  y={y - 28}
                  width="16"
                  height="30"
                  fill={paint("shaft")}
                />
                <rect
                  x={x - w / 2}
                  y={y}
                  width={w}
                  height="12"
                  rx="2"
                  fill={paint("alloy")}
                  stroke={ink}
                />
                <rect
                  x={x - w / 2}
                  y={y - 33}
                  width={w}
                  height="8"
                  rx="2"
                  fill={paint("ink")}
                />
              </g>
            ))}
            {arrow(114, 16, 23, 90, red)}
            {arrow(240, 35, 31, -90)}
            {label(143, 33, "F₁", red)}
            {label(207, 24, "F₂", blue)}
          </>
        );
      case "tir":
        return (
          <>
            {shade(186, 136, 142)}
            <rect
              x="56"
              y="55"
              width="258"
              height="69"
              rx="4"
              fill={paint("prism")}
              stroke="#3592c8"
              strokeWidth="2"
            />
            <path d="M59 60H310M59 119H311" stroke="#fff" strokeWidth="3" />
            <path
              d="M121 20V100M250 74V161"
              stroke={ink}
              strokeWidth="1.7"
              strokeDasharray="5 4"
            />
            <path
              d="M121 77a22 22 0 0 0 19.4 -11.7"
              stroke={blue}
              strokeWidth="2"
              fill="none"
            />
            {label(136, 91, "i", blue)}
            {[9, 4, 1.2].map((w, i) => (
              <path
                key={i}
                d="M56 90L121 55L250 124L314 90"
                stroke={i === 2 ? "#fff" : red}
                opacity={i === 0 ? 0.19 : 1}
                fill="none"
                strokeWidth={w}
                strokeLinejoin="round"
              />
            ))}
            {arrow(69, 83, 28, -28, red)}
            {arrow(174, 83.4, 33, 28, red)}
            {arrow(263, 117, 32, -28, red)}
          </>
        );
      case "builder":
        return (
          <>
            {shade(186, 157, 129)}
            <rect
              x="78"
              y="30"
              width="214"
              height="118"
              rx="13"
              fill={paint("ink")}
            />
            <rect
              x="83"
              y="34"
              width="204"
              height="107"
              rx="9"
              fill="#126e64"
              stroke="#98fff4"
              strokeWidth="2"
            />
            {range(12).map((i) => (
              <g key={i}>
                {[76, 91, 106].map((y) => (
                  <circle
                    key={y}
                    cx={102 + i * 15}
                    cy={y}
                    r="2.4"
                    fill="#8adeb9"
                    opacity=".63"
                  />
                ))}
              </g>
            ))}
            <path
              d="M104 123V54H265V123ZM182 54V123"
              stroke="#e5c265"
              strokeWidth="3"
              fill="none"
            />
            {[104, 182, 265].map((x) => (
              <g key={x}>
                {bolt(x, 54, 6)}
                {bolt(x, 123, 6)}
              </g>
            ))}
            <rect
              x="120"
              y="45"
              width="49"
              height="18"
              rx="6"
              fill={paint("copper")}
            />
            <path
              d="M129 45v18m7-18v18m20-18v18"
              stroke="#6e201d"
              strokeWidth="4"
            />
            <rect
              x="172"
              y="69"
              width="20"
              height="38"
              rx="5"
              fill={paint("shaft")}
            />
            <path d="M172 77h20m-20 6h20" stroke={ink} strokeWidth="5" />
            <path
              d="M265 54C265 -3 182 -3 182 54"
              fill="none"
              stroke="#a42229"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <path
              d="M265 54C265 -3 182 -3 182 54"
              fill="none"
              stroke="#ff604c"
              strokeWidth="3"
            />
            <circle
              cx="226"
              cy="123"
              r="17"
              fill={paint("alloy")}
              stroke={ink}
            />
            <circle cx="226" cy="123" r="13" fill="#f5ffff" />
            {label(226, 129, "A")}
          </>
        );
      case "power":
        return (
          <>
            {shade(184, 164, 48)}
            <circle cx="185" cy="70" r="86" fill={paint("glow")} />
            {range(9).map((i) => (
              <path
                key={i}
                transform={`translate(185 71) rotate(${i * 31 - 124})`}
                d="M0 -58V-72"
                stroke="#f69921"
                strokeWidth="4"
                strokeLinecap="round"
              />
            ))}
            <path
              d="M164 120C163 104 140 99 140 67a45 45 0 0 1 90 0c0 32-23 37-24 53Z"
              fill={paint("tungsten")}
              stroke="#f4a32a"
              strokeWidth="2"
            />
            <path
              d="M153 61Q155 43 170 39"
              stroke="white"
              strokeWidth="6"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M179 120L166 75M191 120L204 75"
              stroke="#9c6237"
              strokeWidth="2.5"
            />
            <path
              d="M166 75l5 -7 7 9 7-9 7 9 7-9 5 7"
              stroke="#ff7e08"
              strokeWidth="3"
              fill="none"
            />
            <rect
              x="172"
              y="137"
              width="26"
              height="17"
              rx="6"
              fill={paint("ink")}
            />
            {range(4).map((i) => (
              <rect
                key={i}
                x={162 + i}
                y={116 + i * 7.3}
                width={46 - 2 * i}
                height="9"
                rx="4.5"
                fill={paint("alloy")}
              />
            ))}
          </>
        );
      case "rc":
        return (
          <>
            {shade(132, 155, 68)}
            <g transform="translate(125 74) rotate(-19)">
              <path d="M-15 31v47M15 31v55" stroke={ink} strokeWidth="4" />
              <rect
                x="-36"
                y="-44"
                width="72"
                height="89"
                rx="6"
                fill={paint("blue")}
                stroke="#194d96"
              />
              <rect
                x="10"
                y="-44"
                width="15"
                height="89"
                fill="#a6eaff"
                opacity=".85"
              />
              {range(3).map((i) => (
                <rect
                  key={i}
                  x="12.5"
                  y={i * 26 - 24}
                  width="10"
                  height="3"
                  rx="1.5"
                  fill="#144fa3"
                />
              ))}
              <ellipse
                cy="-44"
                rx="36"
                ry="11"
                fill={paint("alloy")}
                stroke="#3a6791"
                strokeWidth="2"
              />
              <path
                d="M-18 -49L18 -40M18 -49L-18 -40"
                stroke="#57657d"
                strokeWidth="1.6"
              />
              <path
                d="M-32 -30V38"
                stroke="#fff"
                strokeWidth="3"
                opacity=".43"
              />
            </g>
            <path
              d="M201 36V133H311"
              stroke={ink}
              strokeWidth="2"
              fill="none"
            />
            <path
              d="M201 54H307"
              stroke={cyan}
              strokeWidth="1.6"
              strokeDasharray="4 4"
            />
            <path
              d={
                "M" +
                range(60)
                  .map((i) =>
                    [201 + i * 1.8, 54 + 79 * Math.exp(-i / 13)].join(" "),
                  )
                  .join("L")
              }
              fill="none"
              stroke={blue}
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle
              cx="224.4"
              cy={54 + 79 / Math.E}
              r="5"
              fill={blue}
              stroke="white"
              strokeWidth="1.6"
            />
            {label(216, 36, "V")}
            {label(307, 150, "t")}
          </>
        );
      case "magnet":
        return (
          <>
            {[-1, 1].map((direction) => (
              <g
                key={direction}
                transform={`translate(185 89) scale(1 ${direction})`}
              >
                {[43, 72].map((h) => (
                  <g key={h}>
                    <path
                      d={`M-85 0 C-143 0 -120 ${h} 0 ${h} S143 0 85 0`}
                      fill="none"
                      stroke="#858acc"
                      strokeWidth="1.8"
                    />
                    {arrow(-8, h, 19, 0, "#5e65b3")}
                  </g>
                ))}
              </g>
            ))}
            {barMagnet(185, 89, 1)}
            {arrow(94, 89, 33, 180, red)}
            {arrow(309, 89, 33, 180, blue)}
          </>
        );
      case "induction":
        return (
          <>
            {shade(184, 152, 124)}
            <path
              d="M180 89V132H279V89"
              fill="none"
              stroke={ink}
              strokeWidth="3.5"
            />
            {barMagnet(111, 83, 0.7)}
            {arrow(90, 55, 54, 0, red)}
            {coil(180, 82, 12, 9, 32)}
            <circle
              cx="229"
              cy="132"
              r="25"
              fill={paint("alloy")}
              stroke={ink}
              strokeWidth="1.5"
            />
            <circle cx="229" cy="132" r="21" fill="#f4faff" />
            {range(9).map((i) => (
              <path
                key={i}
                d="M0 -18V-14"
                transform={`translate(229 132) rotate(${i * 15 - 60})`}
                stroke={ink}
                strokeWidth="1.5"
              />
            ))}
            <path d="M229 137L220 121" stroke={red} strokeWidth="2" />
            {bolt(229, 137, 3)}
          </>
        );
      case "heat":
        return (
          <>
            {shade(185, 162, 79)}
            <path
              d="M118 43H245V133q0 8-10 8H143q-10 0-10-8V56Z"
              fill={paint("glass")}
              stroke="#6099b5"
              strokeWidth="2"
            />
            <rect
              x="136"
              y="75"
              width="106"
              height="62"
              rx="5"
              fill={paint("water")}
            />
            <ellipse
              cx="189"
              cy="75"
              rx="53"
              ry="5"
              fill="#7adeff"
              stroke="#418db9"
            />
            <path
              d="M163 99V31Q163 20 150 20H114M198 99V12"
              fill="none"
              stroke={ink}
              strokeWidth="5"
              strokeLinecap="round"
            />
            {[0, 1, 2].map((i) => (
              <ellipse
                key={i}
                cx="180"
                cy={98 + i * 9}
                rx="22"
                ry="6"
                fill="none"
                stroke={paint("copper")}
                strokeWidth="5"
              />
            ))}
            {thermometer(222, 17, 28)}
            <path
              d="M144 61V126"
              stroke="#fff"
              strokeWidth="5"
              strokeLinecap="round"
              opacity=".65"
            />
            <rect
              x="119"
              y="142"
              rx="5"
              width="140"
              height="14"
              fill={paint("ink")}
            />
          </>
        );
      case "cooling":
        return (
          <>
            {shade(184, 154, 83)}
            <path
              d="M230 78h20Q282 78 261 108L237 124H223"
              stroke={paint("alloy")}
              strokeWidth="12"
              fill="none"
            />
            <rect
              x="124"
              y="56"
              width="114"
              height="90"
              rx="13"
              fill={paint("teal")}
            />
            <ellipse
              cx="181"
              cy="57"
              rx="57"
              ry="12"
              fill="#fff"
              stroke="#278485"
              strokeWidth="2"
            />
            <ellipse cx="181" cy="58" rx="50" ry="7" fill="#1465b2" />
            {[151, 172, 193].map((x) => (
              <path
                key={x}
                d={`M${x} 46q8 -8 0 -16t1 -16`}
                fill="none"
                stroke="#5aa7af"
                strokeWidth="3.4"
                strokeLinecap="round"
              />
            ))}
            <path
              d="M130 72H232M130 136H232"
              opacity=".4"
              stroke="#f4ffff"
              strokeWidth="3"
            />
            <path
              d="M134 88q9 -7 17 0t17 0t17 0M134 100q9 -7 17 0t17 0t17 0M134 112q9 -7 17 0t17 0t17 0"
              stroke="#fff"
              strokeWidth="2"
              fill="none"
            />
            {thermometer(215, 20, 53)}
          </>
        );
      case "phase":
        return (
          <>
            {shade(181, 145, 105)}
            <g
              transform="translate(160 91) rotate(-13)"
              stroke="#469bd3"
              strokeWidth="2"
              strokeLinejoin="round"
            >
              <path d="M-52 -26L8 -53L54 -32L-2 -5Z" fill="#d5feff" />
              <path d="M-52 -26L-2 -5V55L-52 32Z" fill={paint("prism")} />
              <path d="M-2 -5L54 -32V28L-2 55Z" fill={paint("water")} />
              <path
                d="M-44 11V-16L-19 -6M-44 -29L8 -51L34 -38M6 39V-1L44 -20"
                stroke="#fff"
                strokeWidth="4"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M-9 16L-23 9L-27 20L-44 15M-23 9L-17 1"
                fill="none"
                opacity=".8"
              />
            </g>
            {[
              [230, 87, 1],
              [264, 39, 0.6],
              [89, 117, 0.55],
            ].map(([x, y, s]) => (
              <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
                <path
                  d="M0 -16C-9 7 -24 17 -24 32a24 24 0 1 0 48 0C24 17 9 7 0 -16"
                  fill={paint("blue")}
                />
                <path
                  d="M-10 18Q-19 30 -13 37"
                  stroke="#fff"
                  fill="none"
                  strokeWidth="5"
                  strokeLinecap="round"
                  opacity=".7"
                />
              </g>
            ))}
          </>
        );
      case "gas":
        return (
          <>
            {shade(186, 158, 97)}
            <path
              d="M122 37V142H236V37"
              stroke="#508aba"
              strokeWidth="4"
              fill={paint("glass")}
            />
            <rect x="169" y="21" width="20" height="36" fill={paint("shaft")} />
            <rect
              x="141"
              y="16"
              width="76"
              height="10"
              rx="3"
              fill={paint("ink")}
            />
            <rect
              x="125"
              y="56"
              width="108"
              height="15"
              rx="2"
              fill={paint("alloy")}
              stroke={ink}
            />
            <rect
              x="112"
              y="141"
              width="134"
              height="10"
              rx="2"
              fill={paint("ink")}
            />
            {[
              [137, 84],
              [164, 93],
              [148, 120],
              [190, 81],
              [220, 94],
              [208, 125],
              [181, 115],
              [140, 104],
              [221, 77],
              [162, 131],
              [200, 103],
              [218, 113],
            ].map(([x, y]) => (
              <circle key={x} cx={x} cy={y} r="5.5" fill={paint("blue")} />
            ))}
            <path
              d="M236 115H277V91"
              stroke={ink}
              strokeWidth="6"
              fill="none"
            />
            <circle
              cx="277"
              cy="66"
              r="28"
              fill={paint("alloy")}
              stroke={ink}
              strokeWidth="2"
            />
            <circle cx="277" cy="66" r="23" fill="white" />
            {range(13).map((i) => (
              <path
                key={i}
                d="M0 -20V-16"
                transform={`translate(277 66) rotate(${15 * i - 90})`}
                stroke={ink}
              />
            ))}
            <path d="M277 66l10 -13" stroke={red} strokeWidth="2.5" />
            {bolt(277, 66, 4)}
            {arrow(100, 45, 75, 90, blue)}
          </>
        );
      case "conduction":
        return (
          <>
            {shade(183, 146, 131)}
            {[112, 258].map((x) => (
              <g key={x}>
                <rect
                  x={x - 8}
                  y="102"
                  width="16"
                  height="32"
                  fill={paint("shaft")}
                />
                <rect
                  x={x - 24}
                  y="127"
                  width="48"
                  height="10"
                  rx="3"
                  fill={paint("ink")}
                />
              </g>
            ))}
            <rect
              x="67"
              y="74"
              width="238"
              height="37"
              rx="7"
              fill={paint("flux")}
            />
            <rect
              x="67"
              y="74"
              width="238"
              height="37"
              rx="7"
              fill={paint("alloy")}
              opacity=".21"
            />
            <path d="M80 82H297" stroke="#fff" strokeWidth="4" opacity=".57" />
            {[96, 185, 274].map((x, i) => (
              <g key={x} transform={`translate(${x} 20) scale(.75)`}>
                {thermometer(0, 0, 12 + i * 26)}
              </g>
            ))}
            {arrow(123, 59, 44, 0, ink)}
            {arrow(212, 59, 44, 0, ink)}
          </>
        );
      case "wave":
        return (
          <>
            <path
              d="M49 92H321M83 35V92M219 35V92"
              stroke="#497eae"
              strokeWidth="1.7"
              strokeDasharray="5 5"
            />
            <path d={wavePath(2, 44) + "V92H49Z"} fill="#33a6e41f" />
            <path
              d={wavePath(2, 44)}
              stroke={blue}
              strokeWidth="4.5"
              fill="none"
              strokeLinecap="round"
            />
            {range(17).map((i) => (
              <circle
                key={i}
                cx={49 + 17 * i}
                cy={92 - 44 * Math.sin((Math.PI * i) / 4)}
                r={4}
                fill={paint("blue")}
                stroke="white"
                strokeWidth="1.3"
              />
            ))}
            {arrow(136, 28, 53, 180, cyan)}
            {arrow(166, 28, 53, 0, cyan)}
            {label(151, 34, "λ", cyan)}
          </>
        );
      case "interference":
        return (
          <>
            {[135, 235].map((x, i) => (
              <g key={x} transform={`translate(${x} 89)`}>
                {range(5).map((j) => (
                  <circle
                    key={j}
                    r={16 + j * 15}
                    fill="none"
                    opacity={0.9 - j * 0.11}
                    stroke={i ? "#a339b4" : blue}
                    strokeWidth={3.5 - j * 0.3}
                  />
                ))}
                <circle
                  r="9"
                  fill={i ? "#a339b4" : blue}
                  stroke="#fff"
                  strokeWidth="2.5"
                />
              </g>
            ))}
          </>
        );
      case "standing":
        return (
          <>
            <path
              d="M65 89H305"
              stroke="#317c83"
              strokeWidth="1.7"
              strokeDasharray="5 4"
            />
            {[1, -1].map((sign) => (
              <path
                key={sign}
                d={wavePath(1.5, sign * 48, 65, 89, 240)}
                fill="none"
                stroke={sign === 1 ? blue : cyan}
                strokeWidth={sign === 1 ? 4 : 3}
                strokeDasharray={sign === 1 ? "" : "6 4"}
              />
            ))}
            {[65, 305].map((x) => (
              <g key={x}>
                <rect
                  x={x - 7}
                  y="68"
                  width="14"
                  height="73"
                  rx="4"
                  fill={paint("shaft")}
                />
                <rect
                  x={x - 23}
                  y="140"
                  width="46"
                  height="9"
                  rx="3"
                  fill={paint("ink")}
                />
                {bolt(x, 89, 6)}
              </g>
            ))}
            {[145, 225].map((x) => (
              <circle
                key={x}
                cx={x}
                cy="89"
                r="6"
                fill={red}
                stroke="#fff"
                strokeWidth="2"
              />
            ))}
          </>
        );
      case "diffraction":
        return (
          <>
            {range(6).map((i) => (
              <path
                key={i}
                d={`M${88 + i * 16} 28V150`}
                stroke={blue}
                strokeWidth="3"
                strokeLinecap="round"
                opacity={0.4 + i * 0.1}
              />
            ))}
            {[17, 98].map((y) => (
              <rect
                key={y}
                x="177"
                y={y}
                width="15"
                height="63"
                rx="3"
                fill={paint("shaft")}
              />
            ))}
            {range(8).map((i) => {
              const r = 16 * (i + 1),
                h = Math.min(67, r),
                x = 192 + Math.sqrt(r * r - h * h);
              return (
                <path
                  key={i}
                  d={`M${x} ${89 - h}A${r} ${r} 0 0 1 ${x} ${89 + h}`}
                  fill="none"
                  stroke={cyan}
                  opacity={1 - i * 0.085}
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              );
            })}
          </>
        );
      case "doppler":
        return (
          <>
            {range(7).map((i) => (
              <circle
                key={i}
                cx={215 - (i + 1) * 7}
                cy="89"
                r={(i + 1) * 12}
                fill="none"
                stroke={blue}
                opacity={1 - i * 0.095}
                strokeWidth={2.6}
              />
            ))}
            <circle
              cx="215"
              cy="89"
              r="10"
              fill={paint("red")}
              stroke="white"
              strokeWidth="2"
            />
            {arrow(194, 53, 48, 0, red)}
            <path
              d="M302 79q20 10 0 20m-6-27q36 17 0 34m-6-41q51 24 0 48"
              fill="none"
              stroke={ink}
              strokeWidth="3"
              strokeLinecap="round"
            />
            <circle cx="295" cy="89" r="4" fill={ink} />
          </>
        );
    }
  };
  const image = illustration();
  return (
    <svg aria-hidden="true" viewBox="0 0 370 178" className="art">
      <defs>
        {Array.from(needed, (k) => {
          const name = u + k;
          const stops = palette[k].map((c, i, list) => (
            <stop key={i} offset={i / (list.length - 1)} stopColor={c} />
          ));
          if (
            k === "rubber" ||
            k === "tungsten" ||
            k === "shade" ||
            k === "glow"
          ) {
            const ball = k === "rubber";
            return (
              <radialGradient
                key={k}
                id={name}
                cx={ball ? 0.35 : 0.5}
                cy={ball ? 0.28 : 0.5}
                r={ball ? 0.8 : 0.5}
              >
                {stops}
              </radialGradient>
            );
          }
          const horizontal = k === "glass" || k === "shaft" || k === "flux";
          return (
            <linearGradient
              key={k}
              id={name}
              x2={horizontal ? 1 : 0}
              y2={horizontal ? 0 : 1}
            >
              {stops}
            </linearGradient>
          );
        })}
      </defs>
      {image}
    </svg>
  );
}

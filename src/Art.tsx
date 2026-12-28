import { ExtraArt } from "./ExtraArt";
import { NewArt } from "./NewArt";
import type { Id } from "./core/types";
export function Art({ id, hero = false }: { id: Id; hero?: boolean }) {
  if (!["pendulum", "fall", "spring", "lever", "ohm"].includes(id))
    return [
      "incline",
      "collision",
      "density",
      "pressure",
      "buoyancy",
      "series",
      "parallel",
      "reflection",
      "refraction",
      "lens",
    ].includes(id) ? (
      <NewArt id={id} />
    ) : (
      <ExtraArt id={id} />
    );
  const u = hero ? "hero" : id;
  const paint = (k: string) => "url(#" + u + k + ")";
  const blue = ["#fff", "#8cd2ff", "#367cfe", "#0a3dca", "#001e82", "#497efa"];
  const violet = [
    "#fff",
    "#dccaff",
    "#a887ff",
    "#7040dc",
    "#391690",
    "#a597ff",
  ];
  const metal = [
    "#637892",
    "#c2d3e8",
    "#fff",
    "#acbdd0",
    "#627993",
    "#344559",
    "#97abc2",
  ];
  const teal = [
    "#21595f",
    "#56acb3",
    "#d1fff9",
    "#56c7bf",
    "#289894",
    "#056165",
    "#3f9e97",
  ];
  const stops = (a: string[]) =>
    a.map((c, i) => <stop key={i} offset={i / (a.length - 1)} stopColor={c} />);
  const sphere = (x: number, y: number, r: number) => (
    <g transform={`translate(${x} ${y}) scale(${r / 40})`}>
      <circle r="40" fill={paint("ball")} />
      <path
        d="M-33 -7 Q-31 -26 -10 -33 Q-24 -25 -33 -7"
        fill="#fff"
        opacity=".68"
      />
      <ellipse
        cx="-14"
        cy="-18"
        rx="9"
        ry="6"
        fill="white"
        opacity=".8"
        transform="rotate(-29 -14 -18)"
      />
      <path d="M-30 21 Q-2 49 29 22 Q4 53 -30 21" fill="#fff" opacity=".29" />
    </g>
  );
  return (
    <svg
      aria-hidden="true"
      viewBox={hero ? "0 0 600 280" : "0 0 370 178"}
      className="art"
    >
      <defs>
        <radialGradient id={u + "ball"} cx=".31" cy=".24" r=".81">
          {stops(id === "fall" ? violet : blue)}
        </radialGradient>
        {[
          metal,
          teal,
          ["#996130", "#ffc789", "#fff6d8", "#f4c384", "#b47336", "#854623"],
          ["#373e54", "#707f96", "#fefefe", "#abb3c1", "#4e5765", "#262d43"],
        ].map((a, i) => (
          <linearGradient
            key={i}
            id={u + i}
            x2={i < 2 ? 1 : 0}
            y2={i < 2 ? 0 : 1}
          >
            {stops(a)}
          </linearGradient>
        ))}
        <radialGradient id={u + "shade"}>
          {stops(["#29467755", "#29467722", "#29467700"])}
        </radialGradient>
        <marker
          id={u + "arrow"}
          markerWidth="6"
          markerHeight="6"
          refX="5"
          refY="3"
          orient="auto"
        >
          <path d="M0 0L6 3L0 6Z" fill="context-stroke" />
        </marker>
      </defs>
      {id === "pendulum" && (
        <g
          transform={
            hero ? "translate(287 -48)" : "translate(179 -16) scale(.57)"
          }
        >
          <ellipse cx="175" cy="313" rx="84" ry="10" fill={paint("shade")} />
          <path
            d="M-205 185 A276 276 0 0 0 205 185"
            stroke="#4387e6"
            strokeDasharray="6 6"
            fill="none"
            strokeWidth="1.6"
          />
          {Array.from({ length: 99 }, (_, i) => (
            <path
              key={i}
              d={"M0 292v" + (i % 5 ? 5 : 11)}
              transform={"rotate(" + (i - 49) + ")"}
              stroke="#5584cc"
              opacity=".6"
            />
          ))}
          {[38, 20, 0, -20, -40].map((a, i) => (
            <g key={a} transform={"rotate(" + a + ")"}>
              <path
                d="M0 0V276"
                stroke={i === 4 ? "#243750" : "#4988d7"}
                strokeWidth={i === 4 ? 3 : 1.4}
                strokeDasharray={i === 4 ? "" : "6 5"}
                opacity={i === 4 || !a ? 1 : 0.65}
              />
              {i === 4 ? (
                <g>
                  <rect
                    x="-7"
                    y="218"
                    width="14"
                    height="22"
                    rx="5"
                    fill={paint("0")}
                  />
                  {sphere(0, 276, 44)}
                </g>
              ) : (
                <circle
                  cy="276"
                  r="33"
                  fill="#7ab2ff"
                  fillOpacity={0.08 + i * 0.045}
                  stroke="#639ce7"
                  strokeDasharray="5 4"
                />
              )}
            </g>
          ))}
          <path d="M0 125A125 125 0 0 0 80.35 95.76L0 0Z" fill="#478fff20" />
          <path
            d="M0 125A125 125 0 0 0 80.35 95.76"
            fill="none"
            stroke="#2462da"
            strokeWidth="2"
          />
          <g
            fontFamily="Georgia"
            fontStyle="italic"
            fontSize="25"
            fill="#285ebc"
          >
            <text x="45" y="149">
              θ
            </text>
            <text x="127" y="122">
              L
            </text>
            <text x="230" y="276">
              g
            </text>
          </g>
          <path
            d="M220 232v62"
            stroke="#2462da"
            markerEnd={"url(#" + u + "arrow)"}
            strokeWidth="2.5"
          />
        </g>
      )}
      {id === "fall" && (
        <g>
          <ellipse cx="168" cy="164" rx="55" ry="6" fill={paint("shade")} />
          {[0, 1, 2].map((i) => (
            <circle
              key={i}
              cx="168"
              cy={-22 + i * 32}
              r="29"
              fill="#9569f8"
              opacity={0.06 + i * 0.035}
              stroke="#5939cf"
              strokeDasharray="4 3"
            />
          ))}
          <path
            d="M124 24v37m11 -28v42m68 -54v47m-6 -25v13"
            stroke="#ad96eb"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {sphere(168, 95, 34)}
          <path
            d="M168 132v23"
            stroke="#7143c6"
            strokeWidth="2.4"
            markerEnd={paint("arrow")}
          />
          <g stroke="#8661c5">
            <path d="M235 14v150" />
            {Array.from({ length: 31 }, (_, i) => (
              <path
                key={i}
                d={"M235 " + (14 + 5 * i) + "h" + (i % 5 ? 6 : 14)}
              />
            ))}
          </g>
        </g>
      )}
      {id === "spring" && (
        <g transform="translate(184 0)">
          <ellipse cy="166" rx="56" ry="7" fill={paint("shade")} />
          <path
            d="M0 0v13L-23 23M23 93L0 106v12"
            stroke="#4a6570"
            fill="none"
            strokeWidth="4"
          />
          {Array.from({ length: 7 }, (_, i) => (
            <path
              key={i}
              d={`M-23 ${23 + i * 10} Q-24 ${18 + i * 10} 0 ${19 + i * 10} T23 ${23 + i * 10} Q24 ${27 + i * 10} 0 ${28 + i * 10} T-23 ${33 + i * 10}`}
              fill="none"
              stroke={paint("3")}
              strokeWidth="5"
            />
          ))}
          <rect
            x="-10"
            y="107"
            width="20"
            height="12"
            rx="4"
            fill={paint("0")}
          />
          <path
            d="M-32 119a32 6 0 0 1 64 0v33a32 7 0 0 1 -64 0Z"
            fill={paint("1")}
          />
          <ellipse cy="119" rx="32" ry="6" fill="#93e7da" stroke="#388c91" />
          <ellipse cy="117" rx="11" ry="3" fill="#347775" />
          <path d="M-31 148q31 10 62 0" stroke="#28737c" fill="none" />
        </g>
      )}
      {id === "ohm" && (
        <g>
          <ellipse cx="186" cy="149" rx="106" ry="10" fill={paint("shade")} />
          <g transform="translate(185 89) rotate(-22)">
            <rect
              x="-136"
              y="-4"
              width="272"
              height="8"
              rx="4"
              fill={paint("3")}
            />
            <path
              d="M-76 -13Q-73 -28 -55 -26L-31 -22H30L55 -26Q73 -28 76 -13V13Q73 28 55 26L30 22H-31L-55 26Q-73 28 -76 13Z"
              fill={paint("2")}
            />
            {["#974422", "#181624", "#ea3824", "#cc8f2a"].map((c, i) => (
              <path
                key={c}
                d={"M" + [-53, -29, -5, 47][i] + " -23q-6 23 0 46"}
                stroke={c}
                strokeWidth="11"
                fill="none"
                style={{ mixBlendMode: "multiply" }}
              />
            ))}
            <path
              d="M-65 -14H65"
              stroke="#fff"
              strokeOpacity=".52"
              strokeLinecap="round"
              strokeWidth="5"
            />
          </g>
        </g>
      )}
      {id === "lever" && (
        <g transform="translate(185 91)">
          <ellipse cy="63" rx="68" ry="7" fill={paint("shade")} />
          <path d="M0 -4L-35 61H35Z" fill={paint("0")} />
          <g transform="rotate(7)">
            <rect
              x="-130"
              y="-7"
              width="260"
              height="14"
              rx="4"
              fill={paint("2")}
            />
            {[-95, 78].map((x) => (
              <rect
                key={x}
                x={x - 19}
                y="-50"
                width="38"
                height="43"
                rx="5"
                fill={paint("1")}
              />
            ))}
          </g>
          <circle r="8" fill="#38425b" />
        </g>
      )}
    </svg>
  );
}

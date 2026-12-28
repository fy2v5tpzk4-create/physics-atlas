import { useId } from "react";
export function Bulb({
  x,
  y,
  lit = 1,
  lift = 0,
}: {
  x: number;
  y: number;
  lit?: number;
  lift?: number;
}) {
  const id = useId().replace(/:/g, ""),
    on = lit > 0;
  const wire = on ? "#fff7bf" : "#8196ad";
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <radialGradient id={id + "b"} cx=".37" cy=".3" r=".72">
          <stop stopColor={on ? "#fffde2" : "#7191b4"} />
          <stop offset=".56" stopColor={on ? "#ffd85f" : "#354f71"} />
          <stop offset="1" stopColor={on ? "#ec8a20" : "#1c3857"} />
        </radialGradient>
        <radialGradient id={id + "a"}>
          <stop stopColor="#ffd24d" stopOpacity=".74" />
          <stop offset="1" stopColor="#feb12e" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + "m"}>
          <stop stopColor="#6a849d" />
          <stop offset=".35" stopColor="#eef9ff" />
          <stop offset=".7" stopColor="#adc2d5" />
          <stop offset="1" stopColor="#67839e" />
        </linearGradient>
      </defs>
      {on && <circle r="80" fill={"url(#" + id + "a)"} opacity={lit} />}
      <g transform={"translate(0 " + -lift + ")"}>
        <path
          d="M-16 20 C-17 11 -32 6 -32 -12 A32 32 0 0 1 32 -12 C32 6 17 11 16 20Z"
          fill={"url(#" + id + "b)"}
          stroke={on ? "#ffec9a" : "#91b2ce"}
          strokeWidth="2"
        />
        <path
          d="M-23 -19 Q-20 -31 -9 -33"
          stroke="white"
          strokeOpacity=".7"
          strokeWidth="5"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M-7 20 -11 -7 M7 20 11 -7"
          stroke={on ? "#ad6324" : "#96b1c7"}
          fill="none"
          strokeWidth="2"
        />
        <path
          d="M-11 -7 -6 -2 0 -8 6 -2 11 -7"
          stroke={wire}
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path d="M-9 34Q0 51 9 34" fill="#8296ae" />
        <rect
          x="-17"
          y="19"
          width="34"
          height="19"
          rx="6"
          fill={"url(#" + id + "m)"}
        />
        {[24, 30, 36].map((v) => (
          <path
            key={v}
            d={`M-15 ${v}l30 -2`}
            stroke="#375572"
            strokeWidth="2.2"
          />
        ))}
      </g>
    </g>
  );
}
export function LampArt() {
  return (
    <svg className="first-art" aria-hidden="true" viewBox="0 0 350 150">
      <path
        d="M0 42H55Q68 42 68 29T81 16H250Q262 16 262 28V41 M135 16V41 M0 116H55Q68 116 68 128T81 140H250Q262 140 262 128V110M135 110V140"
        stroke="#63cafa"
        strokeWidth="3.5"
        fill="none"
      />
      {[135, 262].map((x, i) => (
        <g key={x}>
          <circle cx={x} cy={16} r="5" fill="#b2f3ff" />
          <circle cx={x} cy={140} r="5" fill="#b2f3ff" />
          <Bulb x={x} y={78} lit={i ? 0.95 : 0.8} />
        </g>
      ))}
      <g fill="#92e6fb" fontWeight="700" fontSize="21">
        <text x="12" y="31">
          +
        </text>
        <text x="12" y="106">
          −
        </text>
      </g>
    </svg>
  );
}

import { useId } from "react";
import type { SceneProps, Model } from "../../core/types";
import {
  Tag,
  Bolt,
  drag,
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
} from "../../instruments/parts";
import { models, offset, pair, shape, lightAt, sound } from "./models";
const teal = "#0ba497",
  coral = "#ef7c32",
  violet = "#9863ed";
const left = 50,
  right = 610,
  span = right - left;
const point = (u: number) => left + span * u;
const fmt = (n: number, digits = 3) =>
  Number.isFinite(n) ? String(+n.toFixed(digits)) : "—";
function Trace({
  curve,
  color,
  ghost = false,
  count = 288,
}: {
  curve: (u: number) => number;
  color: string;
  ghost?: boolean;
  count?: number;
}) {
  const path = range(count + 1)
    .map((i) =>
      [point(i / count).toFixed(2), curve(i / count).toFixed(2)].join(","),
    )
    .join(" ");
  return (
    <polyline
      points={path}
      fill="none"
      stroke={color}
      strokeWidth={ghost ? 1.6 : 3}
      strokeDasharray={ghost ? "5 5" : undefined}
      strokeLinejoin="round"
      opacity={ghost ? 0.55 : 1}
    />
  );
}
function Scale({
  y,
  max = 4,
  min = 0,
  sections = 4,
  unit = "m",
}: {
  y: number;
  max?: number;
  min?: number;
  sections?: number;
  unit?: string;
}) {
  return (
    <g transform={at(0, y)} fill={dim} fontSize={13}>
      <rect
        x={left - 6}
        y={0}
        width={span + 12}
        height={12}
        fill={metal}
        stroke="#8296af"
        rx="3"
      />
      {range(sections * 10 + 1).map((i) => (
        <path
          key={i}
          d={
            "M" +
            point(i / (sections * 10)) +
            " 0v" +
            (i % 10 === 0 ? 11 : i % 5 === 0 ? 8 : 5)
          }
          stroke="#536485"
        />
      ))}
      {range(sections + 1).map((i) => (
        <text key={i} x={point(i / sections)} y={30}>
          {fmt(min + ((max - min) * i) / sections, 2)} {unit}
        </text>
      ))}
    </g>
  );
}
function Probe({
  scene,
  model,
  k,
  x,
  top,
  bottom,
  ys,
}: {
  scene: SceneProps;
  model: Model;
  k: string;
  x: number;
  top: number;
  bottom: number;
  ys: number[];
}) {
  const field = model.fields.find((f) => f.key === k)!;
  return (
    <g
      transform={at(x, 0)}
      {...drag(
        scene,
        model,
        k,
        (px) => field.min + ((px - left) / span) * (field.max - field.min),
        field.label[scene.lang],
      )}
    >
      <rect
        x="-20"
        y={top - 20}
        width="40"
        height={bottom - top + 28}
        fill="transparent"
      />
      <path
        d={"M0 " + top + "V" + bottom}
        stroke={coral}
        strokeWidth={2}
        strokeDasharray="5 4"
      />
      <rect
        x="-15"
        y={top - 17}
        width="30"
        height="22"
        rx="6"
        fill={dark}
        stroke="#7486a1"
      />
      <path
        d={"M-5 " + (top - 12) + "v12m5 -12v12m5 -12v12"}
        stroke="#c4d4e1"
        strokeWidth={2}
      />
      {ys.map((y, i) => (
        <circle
          key={i}
          cy={y}
          r="7"
          fill={coral}
          stroke={card}
          strokeWidth={2}
        />
      ))}
    </g>
  );
}
function Handle({
  scene,
  model,
  k,
  x,
  y,
  w,
  caption,
  value,
  color = blue,
}: {
  scene: SceneProps;
  model: Model;
  k: string;
  x: number;
  y: number;
  w: number;
  caption: string;
  value: string;
  color?: string;
}) {
  const f = model.fields.find((f) => f.key === k)!;
  const d = (w * (scene.p[k] - f.min)) / (f.max - f.min);
  return (
    <g transform={at(x, y)}>
      <text x={0} y="-22" textAnchor="start" fill={dim}>
        {caption}
      </text>
      <text x={w} y="-22" textAnchor="end">
        {value}
      </text>
      <rect
        x="-3"
        y="-5"
        width={w + 6}
        height={10}
        rx="5"
        fill={metal}
        stroke="#778da6"
      />
      <path d={"M0 0H" + d} stroke={color} strokeWidth={4} />
      <g
        transform={at(d, 0)}
        {...drag(
          scene,
          model,
          k,
          (px) => f.min + ((px - x) / w) * (f.max - f.min),
          f.label[scene.lang],
        )}
      >
        <rect x="-22" y="-20" width="44" height="40" fill="transparent" />
        <circle r="12" fill={color} stroke={card} strokeWidth={2} />
        <circle r="4" fill="white" />
      </g>
    </g>
  );
}
function Wave(props: SceneProps) {
  const { p, s, r, lang } = props;
  const u = p.probe / 4;
  const y = (v: number) => 130 - 1250 * offset(p, s.t, v * 4);
  return (
    <>
      <Tag x={132} y={25} w={176}>
        {lang
          ? p.longitudinal
            ? "纵波"
            : "横波"
          : p.longitudinal
            ? "Longitudinal"
            : "Transverse"}
      </Tag>
      <text x={600} y={30} textAnchor="end" fill={dim}>
        λ = {p.wavelength} m · T = {fmt(r.period)} s
      </text>
      <path
        d="M50 130H610M50 210H610"
        stroke={dim}
        opacity=".55"
        strokeDasharray="5 4"
      />
      <path
        d="M300 24h60m-8 -6l8 6 -8 6"
        fill="none"
        stroke={blue}
        strokeWidth={3}
      />
      <Trace curve={y} color={blue} />
      {p.longitudinal ? (
        <g>
          {range(81).map((i) => (
            <rect
              key={i}
              x={point(i / 80) + 140 * offset(p, s.t, i / 20) - 1.5}
              y="190"
              width="3"
              height="40"
              rx="1.5"
              fill={i % 10 === 0 ? blue : steel}
            />
          ))}
          <path
            d={"M" + point(u) + " 210h" + 140 * r.displacement}
            stroke={coral}
            strokeWidth={3}
          />
          <circle
            cx={point(u) + 140 * r.displacement}
            cy={210}
            r="6"
            fill={coral}
          />
        </g>
      ) : (
        range(41).map((i) => (
          <g key={i}>
            <path
              d={"M" + point(i / 40) + " 130V" + y(i / 40)}
              stroke={blue}
              opacity=".38"
            />
            <circle cx={point(i / 40)} cy={y(i / 40)} r="4" fill={enamel} />
          </g>
        ))
      )}
      {!p.longitudinal && (
        <text x="330" y="232" fill={dim}>
          {lang
            ? "质点上下振动 · 波形向右传播"
            : "Particles move up and down · wave travels right"}
        </text>
      )}
      <Probe
        scene={props}
        model={models.wave}
        k="probe"
        x={point(u)}
        top={65}
        bottom={240}
        ys={[y(u)]}
      />
      <Scale y={244} />
      <Handle
        scene={props}
        model={models.wave}
        k="wavelength"
        x={115}
        y={348}
        w={430}
        caption={
          lang ? "波速 · 固定频率，调波长" : "Wave speed · varying λ at fixed f"
        }
        value={fmt(r.speed) + " m/s"}
      />
    </>
  );
}
function Interference(props: SceneProps) {
  const { p, s, r, lang } = props;
  const heights = [84, 180, 286];
  return (
    <>
      {(["first", "second", "displacement"] as const).map((k, i) => {
        const color = [blue, teal, violet][i],
          base = heights[i];
        return (
          <g key={k}>
            <rect
              x={46}
              width={568}
              y={base - (i === 2 ? 60 : 36)}
              height={i === 2 ? 120 : 72}
              fill={color}
              fillOpacity=".055"
              rx="9"
            />
            <path
              d={"M50 " + base + "H610"}
              stroke={dim}
              strokeDasharray="5 4"
              opacity=".55"
            />
            <Trace
              color={color}
              curve={(u) => base - 720 * pair(p, s.t, u * 4)[k]}
            />
            <rect
              x="9"
              width="34"
              y={base - 21}
              height="42"
              fill={dark}
              rx="6"
            />
            <text x="26" y={base + 5} fill="white">
              {["A", "B", "Σ"][i]}
            </text>
          </g>
        );
      })}
      <text x="50" y="23" textAnchor="start">
        Δφ = {p.phase}°
      </text>
      <text x="610" y="23" textAnchor="end">
        {lang ? "合振幅" : "Resultant"} = {fmt(r.resultant, 4)} m
      </text>
      <Probe
        scene={props}
        model={models.interference}
        k="probe"
        x={point(p.probe / 4)}
        top={50}
        bottom={348}
        ys={heights.map(
          (y, i) => y - 720 * [r.first, r.second, r.displacement][i],
        )}
      />
      <Scale y={352} />
    </>
  );
}
function Standing(props: SceneProps) {
  const { p, r, lang } = props;
  const mode = p.mode - p.free / 2;
  const up = (u: number) => 182 - 3930 * r.amplitude * shape(p, u);
  return (
    <>
      <Tag x={136} y={30} w={178}>
        {lang
          ? p.free
            ? "固定端 · 自由端"
            : "两端固定"
          : p.free
            ? "Fixed–free"
            : "Fixed–fixed"}
      </Tag>
      <text x="610" y="35" textAnchor="end">
        f₀ = {fmt(r.natural)} Hz · λ = {fmt(r.wavelength)} m
      </text>
      <path d="M50 182H610" stroke={dim} opacity=".55" />
      <Trace color={teal} ghost curve={up} />
      <Trace color={teal} ghost curve={(u) => 364 - up(u)} />
      <Trace color={blue} curve={(u) => 182 - 3930 * r.modal * shape(p, u)} />
      {[left, right].map((x) => (
        <g key={x} transform={at(x, 182)}>
          <rect
            x="-8"
            y="-92"
            width="16"
            height="184"
            fill={x === right && p.free ? steel : dark}
            rx="5"
          />
          <Bolt x={0} y={-83} />
          <Bolt x={0} y={83} />
          {x === right && p.free === 1 && (
            <rect
              x="-14"
              y={-3930 * r.modal * shape(p, 1) - 8}
              width="28"
              height="16"
              fill={metal}
              stroke={blue}
              rx="3"
            />
          )}
        </g>
      ))}
      {range(Math.floor(mode) + 1).map((i) => (
        <circle
          key={i}
          cx={point(i / mode)}
          cy="182"
          r="6"
          fill={card}
          stroke={blue}
          strokeWidth={3}
        />
      ))}
      {range(p.mode).map((i) => (
        <path
          key={i}
          transform={at(point((i + 0.5) / mode), up((i + 0.5) / mode))}
          d="M0 -6L6 0 0 6 -6 0Z"
          fill={teal}
        />
      ))}
      <Probe
        scene={props}
        model={models.standing}
        k="position"
        x={point(p.position / 100)}
        top={86}
        bottom={279}
        ys={[182 - 3930 * r.displacement]}
      />
      <Scale y={285} max={p.length} />
      <circle
        cx="166"
        cy="355"
        r="5"
        fill={card}
        stroke={blue}
        strokeWidth={3}
      />
      <text x="184" y="360" textAnchor="start">
        {lang ? "波节" : "Node"}
      </text>
      <path transform={at(353, 355)} d="M0 -6L6 0 0 6 -6 0Z" fill={teal} />
      <text x="370" y="360" textAnchor="start">
        {lang ? "波腹 · 峰值位置" : "Antinode · peak"}
      </text>
    </>
  );
}
function Diffraction(props: SceneProps) {
  const { p, r, lang } = props;
  const hue = (248 * (700 - p.light)) / 250;
  const tint = "hsl(" + hue + " 93% 63%)";
  return (
    <>
      <text x="50" y="28" textAnchor="start">
        λ = {p.light} nm
      </text>
      <text x="610" y="28" textAnchor="end">
        {lang ? "中央亮纹" : "Central width"} = {fmt(r.central)} mm
      </text>
      <rect x="39" y="49" width="582" height="123" rx="10" fill={dark} />
      <rect x="50" y="61" width="560" height="99" fill="#071023" />
      {range(400).map((i) => (
        <rect
          key={i}
          x={point(i / 400)}
          y="61"
          width="1.5"
          height="99"
          fill={tint}
          opacity={Math.sqrt(lightAt(p, (i + 0.5) / 4 - 50))}
        />
      ))}
      <text x="50" y="195" textAnchor="start" fill={dim}>
        {lang
          ? "屏幕亮度 ∝ √I · 示意色"
          : "Brightness ∝ √I · illustrative colour"}
      </text>
      <text x="610" y="195" textAnchor="end">
        I/I₀ = {fmt(r.intensity, 4)}
      </text>
      <path d="M50 216V308H610" stroke={dim} fill="none" />
      <Trace
        color={blue}
        count={560}
        curve={(u) => 308 - 92 * lightAt(p, 100 * u - 50)}
      />
      {[-1, 1].map((sign) => (
        <path
          key={sign}
          transform={at(point(0.5 + (sign * r.minimum) / 100), 0)}
          d="M0 211V308"
          stroke={teal}
          strokeWidth="2"
          strokeDasharray="4 3"
        />
      ))}
      <Probe
        scene={props}
        model={models.diffraction}
        k="offset"
        x={point(0.5 + p.offset / 100)}
        top={71}
        bottom={311}
        ys={[308 - 92 * r.intensity]}
      />
      <Scale y={318} min={-50} max={50} sections={5} unit="mm" />
      <text x="330" y="378" fill={dim}>
        {lang ? "虚线 · 第一级暗纹" : "Dashed lines · first minima"}
      </text>
    </>
  );
}
function Doppler(props: SceneProps) {
  const { p, s, r, lang } = props;
  const clip = useId();
  const scale = 0.52,
    centre = 330;
  const observer = clamp(centre + r.relative * scale, 68, 592);
  const beyond = Math.abs(r.relative) * scale > 262;
  const cycle = s.t * p.tone;
  const phase = (cycle - Math.floor(cycle)) / p.tone;
  return (
    <>
      <defs>
        <clipPath id={clip}>
          <rect x="43" y="45" width="574" height="218" rx="12" />
        </clipPath>
      </defs>
      <text x="48" y="28" textAnchor="start">
        c = {sound} m/s
      </text>
      <text x="612" y="28" textAnchor="end">
        {lang ? "接收频率" : "Received"} = {fmt(r.received)} Hz
      </text>
      <g clipPath={"url(#" + clip + ")"}>
        <rect
          x="43"
          y="45"
          width="574"
          height="218"
          fill={blue}
          opacity=".055"
        />
        {range(11).map((i) => {
          const age = phase + i / p.tone;
          return (
            <circle
              key={i}
              cx={centre - p.source * age * scale}
              cy="156"
              r={age * sound * scale}
              fill="none"
              stroke={blue}
              strokeWidth={2.6}
              opacity=".7"
            />
          );
        })}
        <path d="M43 156H617" stroke={dim} strokeDasharray="5 4" />
        {range(16).map((i) => (
          <path
            key={i}
            d={
              "M" +
              (centre + (i - 7) * 100 * scale - (r.xs % 100) * scale) +
              " 246v17"
            }
            stroke={dim}
          />
        ))}
      </g>
      <g transform={at(centre, 156)}>
        <rect x="-21" y="-19" width="42" height="38" fill={dark} rx="6" />
        <circle r="14" fill={steel} stroke="#485a75" />
        <circle r="9" fill={enamel} />
        <circle r="4" fill={metal} />
        <Tag x={0} y={-60} w={95}>
          {lang ? "声源" : "Source"}
        </Tag>
      </g>
      <g transform={at(observer, 156)}>
        <circle r="11" fill={coral} stroke={card} strokeWidth={3} />
        <path d="M0 11v28" stroke={ink} strokeWidth={2} />
        <Tag x={clamp(observer, 99, 561) - observer} y={53} w={107}>
          {beyond ? (r.relative > 0 ? "→" : "←") : lang ? "观察者" : "Observer"}
        </Tag>
      </g>
      <text x="330" y="288" fill={dim}>
        {lang ? "跟随声源 · 观察者相对位置" : "Source frame · observer offset"}{" "}
        {fmt(r.relative, 1)} m
      </text>
      <Handle
        scene={props}
        model={models.doppler}
        x={60}
        y={353}
        w={240}
        k="source"
        value={p.source + " m/s"}
        caption={lang ? "声源速度" : "Source velocity"}
      />
      <Handle
        scene={props}
        model={models.doppler}
        x={360}
        y={353}
        w={240}
        k="observer"
        color={coral}
        value={p.observer + " m/s"}
        caption={lang ? "观察者速度" : "Observer velocity"}
      />
    </>
  );
}
export const scenes = {
  wave: Wave,
  interference: Interference,
  standing: Standing,
  diffraction: Diffraction,
  doppler: Doppler,
};

import type { SceneProps } from "../../core/types";
import {
  drag,
  Tag,
  metal,
  steel,
  blue,
  card,
  ink,
  dim,
} from "../../instruments/parts";
import { models, span, thickness, walls } from "./models";

function Guide(props: SceneProps) {
  const { lang, p, r } = props;
  const tr = (en: string, zh: string) => (lang ? zh : en);
  const left = 78,
    width = 500,
    mid = 185,
    h = (width * thickness) / span;
  const top = mid - h / 2,
    lower = mid + h / 2;
  const hits = walls(p.angle).map((x) => left + (x * width) / span);
  const angle = (p.angle * Math.PI) / 180;
  const last = hits.at(-1)!;
  const endY =
    (hits.length % 2 ? top : lower) +
    ((hits.length % 2 ? 1 : -1) * (left + width - last)) / Math.tan(angle);
  const points = [
    [left, mid],
    ...hits.map((x, i) => [x, i % 2 ? lower : top]),
    [left + width, endY],
  ];
  const label = tr("First reflection point", "首次反射点");
  const c = Number.isFinite(r.critical) ? r.critical.toFixed(2) + "°" : "—";
  const R = r.reflection / 100;
  const output = Number(r.output.toPrecision(4));
  const color = r.trapped ? "#008d80" : blue;
  return (
    <>
      <rect
        x="20"
        width="620"
        y="12"
        height="42"
        rx="11"
        fill={card}
        stroke="var(--line)"
      />
      <text x="130" y="38" fill={color}>
        {r.trapped
          ? tr("Total reflection", "全反射")
          : r.exit === 90
            ? tr("Grazing ray", "临界掠射")
            : tr("Side leakage", "侧面透射")}
      </text>
      <text x="329" y="38">
        {tr("Critical angle", "临界角")} {c}
      </text>
      <text x="535" y="38">
        {tr("Wall hits", "界面接触次数")} × {r.count}
      </text>
      <rect
        x={left}
        y={top - 42}
        width={width}
        height={h + 84}
        rx={6}
        fill="#83c6fe"
        fillOpacity=".10"
        stroke="var(--line)"
      />
      <rect
        x={left}
        y={top}
        width={width}
        height={h}
        fill="#5aaafa"
        fillOpacity=".22"
        stroke="#609dd8"
        strokeWidth="2"
      />
      <path
        d={`M${hits[0]} ${top - 47}v100`}
        stroke={dim}
        strokeDasharray="5 4"
      />
      {points.slice(1).map(([x, y], i) => {
        const [a, b] = points[i];
        const power = R ** i;
        const outAngle = (r.exit * Math.PI) / 180,
          dx = Math.min(40 * Math.tan(outAngle), left + width - x);
        const dy =
          (i % 2 ? 1 : -1) * (r.exit === 0 ? 40 : dx / Math.tan(outAngle));
        return (
          <g key={i}>
            {power > 0 && (
              <line
                x1={a}
                y1={b}
                x2={x}
                y2={y}
                stroke="#f4513c"
                strokeWidth={2 + 1.5 * power}
                opacity={0.35 + 0.65 * Math.sqrt(power)}
                strokeDasharray={power < 0.001 ? "4 5" : undefined}
              />
            )}
            {i < hits.length && power > 0 && (
              <>
                <circle cx={x} cy={y} r="3" fill="#ed5934" />
                {Number.isFinite(r.exit) && (
                  <line
                    x1={x}
                    y1={y}
                    x2={x + dx}
                    y2={y + dy}
                    stroke="#e97420"
                    strokeWidth="2.5"
                    opacity={0.4 + 0.6 * Math.sqrt(power * (1 - R))}
                    strokeDasharray={
                      power * (1 - R) < 0.001 ? "4 5" : undefined
                    }
                  />
                )}
              </>
            )}
          </g>
        );
      })}
      <rect x="25" y={mid - 15} width="49" height="30" rx="6" fill={steel} />
      <rect x="63" y={mid - 12} width="14" height="24" rx="3" fill={metal} />
      <circle cx="76" cy={mid} r="4" fill="#f4513c" />
      <rect x="579" y={top - 3} width="21" height={h + 6} rx="4" fill={steel} />
      <rect x="579" y={top} width="5" height={h} fill="#233751" />
      {r.output > 0 && (
        <circle
          cx={left + width}
          cy={endY}
          r="5"
          fill="#ff6934"
          stroke="white"
        />
      )}
      <text x="620" y={mid} transform={`rotate(90 620 ${mid})`} fill={dim}>
        {tr("Detector", "探测器")}
      </text>
      <g
        {...drag(
          props,
          models.tir,
          "angle",
          (x) => (Math.atan((x - left) / (h / 2)) * 180) / Math.PI,
          label,
        )}
      >
        <circle cx={hits[0]} cy={top} r="22" fill="transparent" />
        <circle
          cx={hits[0]}
          cy={top}
          r="10"
          fill={blue}
          stroke="white"
          strokeWidth="2"
        />
        <path d={`M${hits[0] - 5} ${top}h10`} stroke="white" strokeWidth="2" />
      </g>
      <Tag x={114} y={top - 44} w={116}>
        i = {p.angle}°
      </Tag>
      <Tag x={513} y={lower + 36} w={125}>
        n₂ = {p.outside}
      </Tag>
      <Tag x={136} y={lower + 36} w={125}>
        n₁ = {p.core}
      </Tag>
      <text x="36" textAnchor="start" y="327" fill={ink}>
        {tr("At detector", "末端接收")} · {output} mW
      </text>
      <text x="624" textAnchor="end" y="327" fill="#cb601d">
        {tr("Escaped", "侧漏")} · {Number(r.leak.toPrecision(4))} mW
      </text>
      <rect x="36" y="342" width="588" height="11" rx="5" fill="#f7ac75" />
      <rect
        x="36"
        y="342"
        width={(588 * r.efficiency) / 100}
        height="11"
        rx="5"
        fill={color}
      />
      <text x="330" y="378" fill={dim}>
        {tr("End power / input", "末端功率 / 入射功率")} ={" "}
        {Number(r.efficiency.toPrecision(4))}%
      </text>
    </>
  );
}
export const scenes = { tir: Guide };

import { useId } from "react";
import type { SceneProps } from "../../core/types";
import {
  drag,
  Tag,
  Bolt,
  at,
  range,
  blue,
  ink,
  dim,
  card,
  steel,
  metal,
  dark,
} from "../../instruments/parts";
import { models, objectHeight, aperture } from "./models";

const accent = "var(--accent)",
  red = "#ed4a43",
  green = "#0c9c85";
const deg = Math.PI / 180;
// Angles here use the upward normal as zero. Mirror the scale vertically
// for transmission angles measured from the downward normal.
function Protractor({
  radius,
  lower = false,
}: {
  radius: number;
  lower?: boolean;
}) {
  return (
    <g>
      <path
        d={`M${-radius} 0A${radius} ${radius} 0 0 ${lower ? 0 : 1} ${radius} 0`}
        fill={card}
        fillOpacity=".35"
        stroke={dim}
        strokeOpacity=".65"
      />
      {range(37).map((i) => {
        const a = 5 * i - 90;
        const label = i % 3 === 0 && Math.abs(a) < 90;
        const y = (lower ? 1 : -1) * (radius - 24);
        return (
          <g key={i}>
            <path
              transform={`rotate(${lower ? -a : a})`}
              d={`M0 ${lower ? radius : -radius}v${(lower ? -1 : 1) * (label ? 12 : 6)}`}
              stroke={dim}
              strokeWidth={label ? 1.7 : 1}
            />
            {label && (
              <text
                x={(radius - 24) * Math.sin(a * deg)}
                y={y * Math.cos(a * deg) + 4}
                fontSize="11"
                fill={dim}
              >
                {Math.abs(a)}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

function Sector({
  angle,
  color,
  lower = false,
}: {
  angle: number;
  color: string;
  lower?: boolean;
}) {
  const y = lower ? 1 : -1;
  const d = `M0 ${y * 50}A50 50 0 0 ${angle * y < 0 ? 1 : 0} ${50 * Math.sin(angle * deg)} ${y * 50 * Math.cos(angle * deg)}`;
  return (
    <g>
      <path d={d + "L0 0Z"} fill={color} opacity=".13" />
      <path d={d} stroke={color} fill="none" strokeWidth="2.4" />
    </g>
  );
}

function Beam({
  angle,
  length,
  incoming = false,
  coincident = false,
}: {
  angle: number;
  length: number;
  incoming?: boolean;
  coincident?: boolean;
}) {
  const color = incoming ? red : blue;
  return (
    <g transform={`rotate(${angle})`} fill={color} pointerEvents="none">
      <path d={`M0 0V-${length}`} stroke={color} strokeWidth="8" opacity=".1" />
      <path
        d={`M0 0V-${length}`}
        stroke={color}
        strokeWidth="2.7"
        strokeDasharray={coincident ? "6 5" : undefined}
      />
      <path
        transform={`translate(0 ${incoming ? -68 : -99}) rotate(${incoming ? 180 : 0})`}
        d="M0 -9L-6 6L0 3L6 6Z"
      />
    </g>
  );
}

function Laser({
  props,
  mirror,
  cy,
  tip,
}: {
  props: SceneProps;
  mirror: boolean;
  cy: number;
  tip: number;
}) {
  const label = props.lang
    ? "拖动激光器调节入射角"
    : "Drag laser to change incidence";
  return (
    <g
      {...drag(
        props,
        mirror ? models.reflection : models.refraction,
        "angle",
        (x, y) => Math.atan2(Math.max(0, 330 - x), Math.max(0, cy - y)) / deg,
        label,
      )}
    >
      <title>{label}</title>
      <g transform={`rotate(${-props.p.angle}) translate(0 ${-tip})`}>
        <rect x="-9" y="-14" width="18" height="14" rx="3" fill={dark} />
        <rect x="-5" y="-3" width="10" height="4" rx="2" fill={red} />
        <rect
          x="-15"
          y="-53"
          width="30"
          height="45"
          rx="5"
          fill={steel}
          stroke="#667896"
        />
        <rect x="-16" y="-55" width="32" height="10" rx="3" fill={dark} />
        <rect x="-15" y="-18" width="30" height="7" fill={red} />
        <circle cy="-31" r="7" fill={dark} />
        <circle cy="-31" r="4" fill="#f15c48" />
        <rect x="-25" y="-56" width="50" height="74" fill="transparent" />
      </g>
    </g>
  );
}

const materials = [
  { n: 1, label: ["Air", "空气"] },
  { n: 1.333, label: ["Water", "水"] },
  { n: 1.5, label: ["Glass", "玻璃"] },
];

function Media({ props, k }: { props: SceneProps; k: "n1" | "n2" }) {
  const { p, set, lang } = props;
  const index = k === "n1" ? "n₁" : "n₂";
  return (
    <g transform={at(76, k === "n1" ? 25 : 253)}>
      <text>
        {index} = {p[k].toFixed(3)}
      </text>
      {materials.map(({ n, label }, i) => {
        const active = p[k] === n,
          choose = () => set(k, n);
        return (
          <g
            key={n}
            role="button"
            tabIndex={0}
            aria-label={`${index} ${label[lang]}`}
            aria-pressed={active}
            onClick={choose}
            onKeyDown={(e) => {
              if (e.key === " " || e.key === "Enter") {
                e.preventDefault();
                choose();
              }
            }}
            style={{ cursor: "pointer" }}
            transform={at(0, 27 + 37 * i)}
          >
            <rect
              x="-52"
              y="-16"
              rx="8"
              width="104"
              height="32"
              fill={card}
              stroke={active ? accent : "var(--line)"}
              strokeWidth={active ? 1.8 : 1}
            />
            {active && (
              <path
                d="M-42 0l4 4 7 -8"
                stroke={accent}
                strokeWidth="2"
                fill="none"
              />
            )}
            <text fill={active ? accent : ink} y="5">
              {label[lang]}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function RayBench({ props, mirror }: { props: SceneProps; mirror: boolean }) {
  const { p, r, lang } = props;
  const y = mirror ? 261 : 193;
  const reflected = mirror || !!r.tir;
  const outgoing = mirror ? r.reflected : r.tir ? p.angle : r.transmitted;
  const tip = mirror ? 192 : 126;
  const t = (en: string, zh: string) => (lang ? zh : en);
  return (
    <>
      {!mirror && (
        <>
          {[p.n1, p.n2].map((n, i) => (
            <rect
              key={i}
              x="12"
              y={i ? y : 8}
              width="636"
              height={i ? 382 - y : y - 8}
              rx="8"
              fill={blue}
              opacity={0.02 + (n - 1) * 0.105}
            />
          ))}
          <Media props={props} k="n1" />
          <Media props={props} k="n2" />
        </>
      )}
      <g transform={at(330, y)}>
        <Protractor radius={mirror ? 163 : 115} />
        {!mirror && <Protractor radius={115} lower />}
        <path
          d={`M0 ${12 - y}V${mirror ? 0 : 177}`}
          stroke={dim}
          strokeDasharray="6 5"
          strokeWidth="1.7"
        />
        {mirror ? (
          <g>
            <rect
              x="-261"
              width="522"
              height="23"
              rx="4"
              fill={metal}
              stroke="#7292b5"
            />
            <rect
              x="-261"
              width="522"
              height="6"
              fill="#86cfe7"
              stroke="#4783ac"
            />
            <path d="M-219 14H219" stroke="#798ca5" strokeWidth="2" />
            <Bolt x={-242} y={14} />
            <Bolt x={242} y={14} />
            <text y="56">{t("Plane mirror", "平面镜")}</text>
          </g>
        ) : (
          <path d="M-317 0H317" stroke={dim} strokeWidth="1.6" />
        )}
        <Sector angle={-p.angle} color={red} />
        <Sector angle={outgoing} lower={!reflected} color={blue} />
        <Beam angle={-p.angle} length={tip} incoming />
        <Beam
          angle={reflected ? outgoing : 180 - outgoing}
          length={mirror ? 236 : 150}
          coincident={reflected && p.angle < 0.8}
        />
        <circle r="4" fill={card} stroke={ink} />
        <Laser props={props} mirror={mirror} cy={y} tip={tip} />
      </g>
      {mirror && (
        <>
          <Tag x={94} y={40} w={135}>
            i = {p.angle.toFixed(1)}°
          </Tag>
          <Tag x={330} y={356} w={202}>
            {t("Direction change", "方向改变")} {r.turn.toFixed(1)}°
          </Tag>
        </>
      )}
      {!mirror && (
        <Tag x={570} y={39} w={125}>
          i = {p.angle.toFixed(1)}°
        </Tag>
      )}
      <Tag x={570} y={mirror ? 40 : 77} w={125} color={accent}>
        {reflected ? "r" : "t"} = {outgoing.toFixed(mirror ? 1 : 2)}°
      </Tag>
      {!mirror && (
        <>
          <Tag x={544} y={327} w={205}>
            {t("Critical angle", "临界角")}{" "}
            {Number.isFinite(r.critical) ? r.critical.toFixed(2) + "°" : "—"}
          </Tag>
          <Tag x={544} y={362} w={205} color={accent}>
            {r.tir
              ? t("Total internal reflection", "全反射")
              : r.transmitted === 90
                ? t("At critical angle", "达到临界角")
                : t("Transmission", "透射")}
          </Tag>
        </>
      )}
    </>
  );
}

// Plot a paraxial ray from the tip of the object through a given lens
// height. Use its slope, so even infinite images need no large coordinate.
const X = 450,
  Y = X * 16,
  base = 176,
  centre = 330;
const pixelY = (height: number) => base - Y * height;
const pixelX = (distance: number) => centre + X * distance;
function Lens(props: SceneProps) {
  const { p, r, lang } = props;
  const t = (en: string, zh: string) => (lang ? zh : en);
  const clip = useId();
  const left = pixelX(-p.object),
    right = pixelX(p.screen),
    tip = pixelY(objectHeight);
  const finite = Number.isFinite(r.image),
    virtual = r.image < 0;
  const imageX = pixelX(r.image),
    imageY = pixelY(r.height);
  const headSize = Math.min(1, Math.abs(imageY - base) / 14);
  const onPlot = imageX > 12 && imageX < 648 && imageY > 48 && imageY < 304;
  const description = !finite
    ? t("Parallel rays", "平行光束")
    : virtual
      ? t("Virtual · upright", "虚像 · 正立")
      : t("Real · inverted", "实像 · 倒立");
  const outputY = (atLens: number, dist: number) =>
    pixelY(
      atLens * (1 - dist * r.inverseImage) - (objectHeight * dist) / p.object,
    );
  const screenY = outputY(0, p.screen);
  const dx = 0.7,
    radius = (Y * aperture) / 2;
  const mode = t("Object distance", "物距");
  const detector = t("Screen distance", "光屏距离");
  return (
    <>
      <defs>
        <clipPath id={clip}>
          <rect x="10" y="46" width="640" height="260" />
        </clipPath>
      </defs>
      <Tag x={120} y={24} w={206} color={accent}>
        {description}
      </Tag>
      <Tag x={330} y={24} w={194}>
        {!finite
          ? "v = ∞"
          : `v = ${+r.image.toPrecision(4)} m${onPlot ? "" : " *"}`}
      </Tag>
      <Tag x={540} y={24} w={205}>
        {r.blur === 0
          ? t("In focus", "清晰成像")
          : t("Spot", "光斑") + " " + +(1000 * r.blur).toPrecision(3) + " mm"}
      </Tag>
      <g clipPath={`url(#${clip})`}>
        <path d={`M10 ${base}H650`} stroke={dim} strokeDasharray="9 5" />
        <g transform={at(centre, base)}>
          <rect x="-4" y={radius} width="8" height="138" fill={steel} />
          <path
            d={
              p.diverging
                ? `M-13 -${radius}H13 Q-5 0 13 ${radius}H-13 Q5 0 -13 -${radius}Z`
                : `M0 -${radius}Q28 0 0 ${radius}Q-28 0 0 -${radius}Z`
            }
            fill="#77caed"
            fillOpacity=".48"
            stroke="#368ec6"
            strokeWidth="2"
          />
          <path d={`M0 -${radius}V${radius}`} stroke="#368ec6" />
        </g>
        {[-r.signedFocal, r.signedFocal].map((f, i) => (
          <g key={i} transform={at(pixelX(f), base)}>
            <circle r="4" fill={dim} />
            <text fill={dim} y="21" fontSize="13">
              {i ? "F′" : "F"}
            </text>
          </g>
        ))}
        <g transform={at(right, 0)}>
          <rect
            x="-6"
            y="52"
            width="12"
            height="251"
            rx="4"
            fill={steel}
            fillOpacity=".52"
            stroke="#94aac9"
          />
          <path d="M0 55V299" stroke={dim} strokeDasharray="2 3" />
          <path
            d={`M0 ${screenY - (r.blur * Y) / 2}v${r.blur * Y}`}
            stroke="#e99c2b"
            strokeWidth="7"
            strokeLinecap="round"
          />
        </g>
        {/* Limiting rays of the bundle subtended by the aperture. */}
        {[-aperture / 2, aperture / 2].map((h) => (
          <path
            key={h}
            d={`M${left} ${tip}L330 ${pixelY(h)}L${right} ${outputY(h, p.screen)}`}
            fill="none"
            stroke="#df982a"
            strokeOpacity=".6"
            strokeWidth="1.4"
          />
        ))}
        {[objectHeight, 0].map((h, i) => {
          const color = i ? blue : red;
          const y = pixelY(h),
            end = outputY(h, dx);
          const tilt = Math.atan2(y - tip, centre - left) / deg;
          return (
            <g key={i}>
              <path
                d={`M${left} ${tip}L330 ${y}L${pixelX(dx)} ${end}`}
                fill="none"
                stroke={color}
                strokeWidth="2.2"
              />
              {virtual && (
                <path
                  d={`M330 ${y}L${pixelX(-dx)} ${outputY(h, -dx)}`}
                  fill="none"
                  stroke={color}
                  strokeDasharray="5 4"
                  strokeWidth="1.8"
                />
              )}
              <path
                d="M-6 -4L6 0L-6 4Z"
                fill={color}
                transform={`${at((left + centre) / 2, (tip + y) / 2)} rotate(${tilt})`}
              />
            </g>
          );
        })}
        {finite && Math.abs(r.image) <= dx && (
          <g transform={at(imageX, base)} pointerEvents="none">
            <path
              d={`M0 0V${imageY - base}`}
              stroke={green}
              strokeWidth="4.5"
              strokeDasharray={virtual ? "5 3" : undefined}
            />
            <path
              d="M0 0L-7 11H7Z"
              transform={`translate(0 ${imageY - base}) scale(${headSize} ${(virtual ? 1 : -1) * headSize})`}
              fill={green}
            />
          </g>
        )}
      </g>
      <rect
        x="21"
        y="302"
        width="618"
        height="16"
        rx="5"
        fill={metal}
        stroke="#889bb5"
      />
      {range(25).map((i) => (
        <path
          key={i}
          d={`M${60 + i * 22.5} 303v${i % 2 ? 5 : 10}`}
          stroke="#455c79"
          strokeWidth="1.5"
        />
      ))}
      <g {...drag(props, models.lens, "object", (x) => (centre - x) / X, mode)}>
        <title>{mode}</title>
        <g transform={at(left, 0)}>
          <rect
            x="-21"
            y={tip - 16}
            width="42"
            height={332 - tip}
            fill="transparent"
          />
          <rect x="-4" y={base} width="8" height={127} fill={steel} />
          <path d={`M0 ${base}V${tip + 7}`} stroke={ink} strokeWidth="5" />
          <path d="M0 0L-8 12H8Z" transform={at(0, tip)} fill={ink} />
          <rect x="-17" y="298" width="34" height="21" rx="4" fill={dark} />
          <Bolt x={0} y={308} />
        </g>
      </g>
      <g
        {...drag(
          props,
          models.lens,
          "screen",
          (x) => (x - centre) / X,
          detector,
        )}
      >
        <title>{detector}</title>
        <rect
          x={right - 20}
          y="50"
          width="40"
          height="272"
          fill="transparent"
        />
        <rect
          x={right - 14}
          y="298"
          width="28"
          height="21"
          rx="4"
          fill={dark}
        />
        <Bolt x={right} y={308} />
      </g>
      <Tag x={116} y={340} w={202}>
        {t("Object", "物体")} · u = {p.object.toFixed(3)} m
      </Tag>
      <Tag x={330} y={340} w={144}>
        f = {r.signedFocal.toFixed(3)} m
      </Tag>
      <Tag x={544} y={340} w={202}>
        {t("Screen", "光屏")} · d = {p.screen.toFixed(3)} m
      </Tag>
      <text x="330" y="378" fill={dim} fontSize="13">
        {t("Vertical scale ×16", "纵向放大 16 倍")}
        {finite && !onPlot
          ? t("   ·   * Image tip outside view", "   ·   * 像的顶端超出视野")
          : ""}
      </text>
    </>
  );
}
export const scenes = {
  reflection: (props: SceneProps) => <RayBench props={props} mirror />,
  refraction: (props: SceneProps) => <RayBench props={props} mirror={false} />,
  lens: Lens,
};

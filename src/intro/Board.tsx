import { useId } from "react";
import { Part as P } from "../modules/builder/network";
import { Bulb } from "./Bulb";
import {
  inspect,
  type Board as Circuit,
  type Slot,
  type Lead,
  type Meter,
} from "./session";
import { X } from "lucide-react";

type Props = {
  lang: 0 | 1;
  board: Circuit;
  locked: boolean;
  slot: Slot | null;
  select: (slot: Slot | null) => void;
  update: (patch: Partial<Circuit>) => void;
};
export function Board({ lang, board: b, locked, slot, select, update }: Props) {
  const t = (en: string, zh: string) => (lang ? zh : en);

  const { result: r } = inspect(b);
  const pad = useId();
  const power = (index: number) => r.flow.get(index)?.power;
  const light = (i: number) => {
    const p = power(i);
    return p && p > 1e-10 ? Math.min(1, Math.sqrt(p / 4)) : 0;
  };
  const live = (i: number) => Math.abs(r.flow.get(i)?.i ?? 0) > 1e-10;
  const tone = (on: boolean) => (on ? "#5ae1d6" : "#91aaca");
  const place = (x: number, y: number) => ({
    left: (100 * x) / 660 + "%",
    top: (100 * y) / 368 + "%",
  });
  const leads: [Lead, number, number, number, string][] = [
    ["returnWire", 142, 200, 3, t("Lamp 1 to negative", "灯 1 接负极")],
    ["join", 308, 200, 4, t("Link the two lamps", "连接两灯")],
    ["feed", 395, 121, 11, t("Positive to lamp 2 branch", "正极接灯 2 支路")],
  ];
  const slots: [Slot, number, number, string][] = [
    ["inline", 510, 200, t("Upper socket", "上表位")],
    ["across", 395, 264, t("Lower socket", "下表位")],
  ];
  const meters: [Meter, string][] = [
    [P.Ammeter, t("A · Current", "A · 电流表")],
    [P.Voltmeter, t("V · Voltage", "V · 电压表")],
    [P.Empty, t("Remove", "拆下")],
  ];
  function lampState(i: number) {
    return power(i) === undefined
      ? "—"
      : live(i)
        ? t("On", "亮")
        : t("Off", "灭");
  }
  return (
    <div className="first-board-wrap">
      <div className="first-board">
        <svg viewBox="0 0 660 368" aria-hidden="true" className="rig">
          <defs>
            <pattern
              id={pad}
              patternUnits="userSpaceOnUse"
              width="22"
              height="22"
            >
              <circle cx="2" cy="2" r="1.1" fill="#7397bc" opacity=".34" />
            </pattern>
          </defs>
          <rect width="660" height="368" fill={"url(#" + pad + ")"} />
          <g
            fill="none"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M60 86V42H222M60 168V328H395" stroke={tone(live(9))} />
            <path d="M222 42H395" stroke={tone(live(1))} />
            <path
              d={b.removed ? "M222 42V54 M222 171V200" : "M222 42V200"}
              stroke={tone(live(10))}
            />
            <path d="M395 328H590V200H395" stroke={tone(live(16))} />
            <path d="M395 200V328" stroke={tone(live(15))} />
            {leads.map(([k, x, y, i]) => (
              <g
                key={k}
                transform={`translate(${x} ${y}) rotate(${i === 11 ? 90 : 0})`}
              >
                <path d="M-82 0H-43M43 0H88" stroke={tone(live(i))} />
                <path
                  d="M-43 0H43"
                  stroke={b[k] ? tone(live(i)) : "#6695c7"}
                  strokeDasharray={b[k] ? "none" : "4 9"}
                  strokeWidth={b[k] ? 6 : 3}
                />
                {[-43, 43].map((a) => (
                  <circle
                    key={a}
                    cx={a}
                    r="7"
                    fill="#0e2440"
                    strokeWidth="4"
                    stroke={b[k] ? "#55dace" : "#89c4ff"}
                  />
                ))}
              </g>
            ))}
          </g>
          {[
            [60, 200],
            [222, 42],
            [222, 200],
            [395, 200],
            [395, 328],
            [395, 42],
          ].map(([x, y]) => (
            <circle key={x + "-" + y} cx={x} cy={y} r="6" fill="#cfecff" />
          ))}
          <rect
            x="18"
            y="85"
            width="84"
            height="84"
            rx="16"
            fill="#203d61"
            stroke="#81a5cc"
            strokeWidth="2"
          />
          <g fontSize="21" fontWeight="600" textAnchor="middle" fill="#e3f5ff">
            <text x="60" y="108" fill="#ffbca8">
              +
            </text>
            <text x="60" y="135">
              {b.voltage} V
            </text>
            <text x="60" y="162">
              −
            </text>
            <text x="298" y="119">
              {t("L1", "灯 1")}
            </text>
            <text x="298" y="145" fill="#aec8e6">
              {b.removed ? t("Out", "拔出") : lampState(10)}
            </text>
            <text x="499" y="268">
              {t("L2", "灯 2")}
            </text>
            <text x="499" y="294" fill="#aec8e6">
              {lampState(16)}
            </text>
          </g>
          <Bulb x={222} y={122} lit={light(10)} lift={b.removed ? 17 : 0} />
          {b.removed && (
            <path
              d="M206 167H238"
              stroke="#efb164"
              strokeWidth="6"
              strokeLinecap="round"
            />
          )}
          <Bulb x={590} y={264} lit={light(16)} />
        </svg>
        {leads.map(([k, x, y, , name], i) => (
          <button
            type="button"
            key={k}
            className={"bridge" + (k === "feed" ? " upright" : "")}
            style={place(x, y)}
            disabled={locked}
            data-lead={k}
            aria-pressed={b[k]}
            aria-label={name}
            title={name}
            onClick={() => {
              select(null);
              update({ [k]: !b[k] });
            }}
          >
            <span>{i + 1}</span>
          </button>
        ))}
        {slots.map(([k, x, y, name]) => (
          <button
            key={k}
            style={place(x, y)}
            className="meter-hole"
            data-slot={k}
            disabled={locked}
            aria-label={
              name +
              " · " +
              (b[k] === 0
                ? t("Empty", "空")
                : b[k] === P.Ammeter
                  ? t("Ammeter", "电流表")
                  : t("Voltmeter", "电压表"))
            }
            aria-expanded={slot === k}
            data-kind={b[k]}
            onClick={() => select(slot === k ? null : k)}
          >
            {b[k] === 0 ? "+" : b[k] === P.Ammeter ? "A" : "V"}
          </button>
        ))}
        {locked && (
          <button
            className="take-bulb"
            aria-label={
              b.removed
                ? t("Put back lamp 1", "装回灯 1")
                : t("Unplug lamp 1", "拔下灯 1")
            }
            style={place(222, 122)}
            onClick={() => update({ removed: !b.removed })}
          />
        )}
      </div>
      {locked ? (
        <div className="wire-key">
          {t(
            "Wiring and supply fixed for this pair of readings.",
            "本组读数的接线和电压已锁定。",
          )}
        </div>
      ) : slot ? (
        <div
          className="meter-pick"
          role="group"
          aria-label={t("Choose a meter", "选择电表")}
        >
          <strong>{slot === "inline" ? slots[0][3] : slots[1][3]}</strong>
          {meters.map(([part, label]) => (
            <button
              key={part}
              data-part={part}
              disabled={
                b[slot] === part ||
                (!!part && b[slot === "inline" ? "across" : "inline"] === part)
              }
              onClick={() => {
                update({ [slot]: part });
                select(null);
              }}
            >
              {label}
            </button>
          ))}
          <button
            className="plain"
            onClick={() => select(null)}
            aria-label={t("Cancel", "取消")}
          >
            <X />
          </button>
        </div>
      ) : (
        <div className="wire-key">
          <span>
            {t(
              "1–3 · Tap a gap to connect or remove its wire",
              "1–3 · 点断口接线，再点拆线",
            )}
          </span>
          <span>{t("＋ · Meter socket", "＋ · 电表插位")}</span>
        </div>
      )}
    </div>
  );
}

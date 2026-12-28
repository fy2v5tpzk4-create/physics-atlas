import type { Field, Values } from "../../core/types";
import { checked, field, metric, tick } from "../../engine/shared";
import {
  example,
  links,
  messages,
  Part,
  solve,
  type Solution,
} from "./network";
const hidden = (f: Field) => ({ ...f, hidden: true });
const fields = [
  field("voltage", "DC supply", "直流电源", "V", 0, 12, 0.1, 6),
  field("r1", "R₁", "电阻 R₁", "Ω", 1, 100, 1, 2),
  field("r2", "R₂", "电阻 R₂", "Ω", 1, 100, 1, 3),
  field("variable", "Rheostat", "滑动变阻器", "Ω", 1, 100, 1, 10),
  hidden(field("probe", "Probe slot", "探测插槽", "", 0, 16, 1, 1)),
  ...links.map(({ key, i, a, b }) =>
    hidden(
      field(
        key,
        "Slot " + a + "–" + b,
        "插槽 " + a + "–" + b,
        "",
        -Part.Capacitor,
        Part.Capacitor,
        1,
        example[i],
      ),
    ),
  ),
];
const optional = (...args: Parameters<typeof metric>) => ({
  ...metric(...args),
  optional: true,
});
const metrics = [
  optional("current", "First supply out", "首电源输出电流", "A"),
  optional("power", "Net supply power", "电源净输出功率", "W"),
  optional("drop", "Probe voltage", "所选元件电压", "V"),
  optional("branch", "Probe current", "所选元件电流", "A"),
  optional("absorbed", "Probe power", "所选元件吸收功率", "W"),
  optional("charge", "Capacitor charge", "所选电容电荷量", "µC"),
];
// No time dependence. Cache only the most recent topology, by value.
// This keeps recording affordable while changes invalidate the solve.
let cached: { key: string; value: Solution } | undefined;
export function solution(p: Values) {
  if (!Number.isInteger(p.probe)) throw RangeError("probe");
  const key = fields.map((f) => p[f.key]).join(",");
  if (!cached || cached.key !== key) cached = { key, value: solve(p) };
  return cached.value;
}
const tidy = (v: number | undefined) =>
  v === undefined ? NaN : Math.abs(v) < 1e-11 ? 0 : v;
const builder = checked({
  fields,
  metrics,
  step: tick,
  init: (p) => {
    solution(p);
    return { t: 0 };
  },
  read(_, p) {
    const result = solution(p);
    const probe = result.flow.get(p.probe);
    const cap = Math.abs(p["e" + p.probe]) === Part.Capacitor;
    return {
      current: tidy(result.current),
      power: tidy(result.total),
      drop: tidy(probe?.over ? undefined : probe?.v),
      branch: tidy(probe?.over ? undefined : probe?.i),
      absorbed: tidy(probe?.over ? undefined : probe?.power),
      charge: tidy(probe && cap ? 100 * probe.v : undefined),
    };
  },
  warning(p) {
    const { status } = solution(p);
    return status === "ok" ? undefined : messages[status];
  },
});
export const models = { builder };

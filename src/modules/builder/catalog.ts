import type { Entry } from "../../core/types";
export const catalog = {
  builder: {
    code: "B02",
    topic: 2,
    level: 1,
    time: 25,
    static: true,
    name: ["Circuit Builder", "自由电路搭建"],
    desc: [
      "Wire your own DC networks and probe branch currents, power and potential.",
      "自由搭建直流网络，测量各支路电流、功率与节点电势。",
    ],
    hint: [
      "Select a part, then tap a slot. Use the probe to read a part or toggle S.",
      "选元件再点插槽。用探针读数或切换开关 S。",
    ],
    axes: ["p.voltage", "current"],
  },
} satisfies Record<string, Entry>;

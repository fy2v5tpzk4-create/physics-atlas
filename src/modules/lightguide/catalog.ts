import type { Entry } from "../../core/types";
export const catalog = {
  tir: {
    code: "D03",
    topic: 4,
    level: 1,
    time: 15,
    static: true,
    name: ["Total Internal Reflection", "全反射与导光"],
    desc: [
      "Trace a light guide and measure power lost at successive walls.",
      "追踪导光板内多次反射，测量功率损失。",
    ],
    hint: [
      "Drag the first reflection point along the upper face. Dashed paths carry less than 0.1%.",
      "沿上沿拖动首次反射点。虚线路段的功率低于入射功率的 0.1%。",
    ],
    axes: ["p.angle", "efficiency"],
  },
} satisfies Record<string, Entry>;

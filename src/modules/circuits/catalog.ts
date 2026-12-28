import type { Entry } from "../../core/types";
export const catalog = {
  series: {
    code: "B03a",
    name: ["Series Circuits", "串联电路"],
    topic: 2,
    level: 0,
    time: 15,
    hint: [
      "Tap the switch. Drag a blue slider to tune the load.",
      "点按开关，拖动蓝色滑片调节电阻。",
    ],
    desc: [
      "Investigate how two resistors share the supply voltage.",
      "研究两个串联电阻如何分配电源电压。",
    ],
    axes: ["p.voltage", "v2"],
    static: true,
  },
  parallel: {
    code: "B03b",
    name: ["Parallel Circuits", "并联电路"],
    topic: 2,
    level: 0,
    time: 15,
    hint: [
      "Switch each branch or slide its blue control.",
      "点按各支路开关或拖动蓝色滑片。",
    ],
    desc: [
      "Trace current through two independent branches.",
      "追踪两条独立支路中的电流。",
    ],
    axes: ["p.voltage", "current"],
    static: true,
  },
} satisfies Record<string, Entry>;

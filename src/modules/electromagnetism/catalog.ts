import type { Entry } from "../../core/types";
export const catalog = {
  power: {
    code: "B04",
    name: ["Electrical Power", "电功率"],
    topic: 2,
    level: 1,
    time: 15,
    desc: [
      "Match a load to a source and track where the energy goes.",
      "改变负载，研究电源输出功率和能量分配。",
    ],
    hint: [
      "Drag the load slider. Record power before changing resistance.",
      "拖动负载滑片，改变电阻前先记录功率。",
    ],
    axes: ["p.load", "power"],
  },
  rc: {
    code: "B05",
    name: ["RC Circuit", "RC 电路"],
    topic: 2,
    level: 1,
    time: 20,
    desc: [
      "Measure how fast a capacitor charges and discharges.",
      "测量电容器充放电的时间常数。",
    ],
    hint: [
      "Tap the changeover switch to restart in the other mode.",
      "点按转换开关，以另一种模式重新开始。",
    ],
    axes: ["t", "vc"],
  },
  magnet: {
    code: "B06",
    name: ["Magnetic Fields", "磁场"],
    topic: 2,
    level: 1,
    time: 15,
    static: true,
    desc: [
      "Map a field with a compass near a bar magnet or wire.",
      "用磁针探测磁棒或通电导线周围的磁场。",
    ],
    hint: [
      "Drag the compass horizontally. Set its height with y.",
      "水平拖动磁针，用 y 改变探针高度。",
    ],
    axes: ["p.x", "strength"],
  },
  induction: {
    code: "B07",
    name: ["Electromagnetic Induction", "电磁感应"],
    topic: 2,
    level: 1,
    time: 20,
    desc: [
      "Move a magnet through a coil and test Faraday’s law.",
      "让磁铁穿过线圈，探究法拉第电磁感应定律。",
    ],
    hint: [
      "Drag the magnet to set its release position. Run through the coil.",
      "拖动磁铁调整起点，运行后观察磁铁穿过线圈。",
    ],
    axes: ["x", "emf"],
  },
} satisfies Record<string, Entry>;

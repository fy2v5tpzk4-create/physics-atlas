import type { Entry } from "../../core/types";

export const catalog = {
  pressure: {
    code: "F01",
    name: ["Liquid Pressure", "液体压强"],
    topic: 6,
    level: 0,
    time: 10,
    static: true,
    axes: ["p.depth", "gauge"],
    hint: [
      "Drag the probe up or down to change depth.",
      "上下拖动探头改变深度。",
    ],
    desc: [
      "Measure gauge and absolute pressure below the surface.",
      "测量液面下不同深度的表压和绝对压强。",
    ],
  },
  buoyancy: {
    code: "F02",
    name: ["Buoyancy", "浮力"],
    topic: 6,
    level: 1,
    time: 15,
    static: true,
    axes: ["displaced", "buoyancy"],
    hint: [
      "Slide the mass control to compare equilibrium positions.",
      "拖动质量滑块，比较不同平衡位置。",
    ],
    desc: [
      "Discover when a block floats, suspends or sinks.",
      "探究物块漂浮、悬浮与下沉的条件。",
    ],
  },
  density: {
    code: "F03",
    name: ["Density Measurement", "密度测量"],
    topic: 6,
    level: 0,
    time: 15,
    static: true,
    axes: ["displaced", "reading"],
    hint: [
      "Drag the first water line or zero the balance.",
      "拖动初始水位线，或点击天平调零。",
    ],
    desc: [
      "Weigh a sample and measure its volume by displacement.",
      "称量样品并用排水法测量体积。",
    ],
  },
} satisfies Record<string, Entry>;

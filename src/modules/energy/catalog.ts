import type { Entry } from "../../core/types";
export const catalog = {
  energy: {
    code: "A09",
    topic: 1,
    level: 1,
    time: 20,
    name: ["Mechanical Energy in a Loop", "机械能守恒与竖直圆环"],
    desc: [
      "Track kinetic and potential energy and find the speed needed to stay in contact.",
      "跟踪动能和势能，寻找小球恰好不脱轨的初速。",
    ],
    hint: [
      "Drag the energy handle. An unsupported bead leaves the track.",
      "拖动右上方能量滑钮。接触所需支持力变负时小球脱轨。",
    ],
    axes: ["height", "kinetic"],
  },
} satisfies Record<string, Entry>;

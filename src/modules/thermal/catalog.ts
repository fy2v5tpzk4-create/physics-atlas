import type { Entry } from "../../core/types";
export const catalog = {
  heat: {
    code: "C01",
    topic: 3,
    level: 0,
    time: 15,
    name: ["Specific Heat Capacity", "比热容"],
    desc: [
      "Compare temperature rise in different heated blocks.",
      "比较不同材质金属块吸热后的温升。",
    ],
    hint: [
      "Drag the heater control. The test stops at 95 °C.",
      "拖动加热器调节功率，达到 95 °C 时停止。",
    ],
    axes: ["energy", "temperature"],
  },
  cooling: {
    code: "C02",
    topic: 3,
    level: 1,
    time: 15,
    name: ["Cooling Curve", "冷却曲线"],
    desc: [
      "Compare heat loss from a pair of insulated and bare cups.",
      "对比裸杯和保温杯的散热曲线。",
    ],
    hint: [
      "Drag the start temperature marker to change both cups.",
      "拖动初温标记，同时改变两个杯子的起始温度。",
    ],
    axes: ["t", "logRatio"],
  },
  phase: {
    code: "C03",
    topic: 3,
    level: 1,
    time: 20,
    name: ["Change of State", "物态变化"],
    desc: [
      "Track heat and phase fractions in melting and boiling water.",
      "追踪冰融化、水沸腾及逆过程的热量与物态比例。",
    ],
    hint: [
      "Drag to adjust the heat transfer rate at 1 atm.",
      "在 1 个标准大气压下拖动调节传热功率。",
    ],
    axes: ["energy", "temperature"],
  },
  gas: {
    code: "C04",
    topic: 3,
    level: 1,
    time: 20,
    static: true,
    name: ["Gas Laws", "气体定律"],
    desc: [
      "Measure pressure, volume and temperature with a sealed piston.",
      "在密闭活塞中检验压强、体积与温度的关系。",
    ],
    hint: [
      "Drag the piston control to set volume or pressure.",
      "拖动活塞控制器设定体积或压强。",
    ],
    axes: ["inverse", "pressure"],
  },
  conduction: {
    code: "C05",
    topic: 3,
    level: 1,
    time: 20,
    name: ["Thermal Conduction", "热传导"],
    desc: [
      "Scan the temperature and heat rate along a metal rod.",
      "沿金属杆测量温度与热流率。",
    ],
    hint: [
      "Drag the probe from the hot end to the cold end.",
      "将探头从热端拖向冷端。",
    ],
    axes: ["distance", "temperature"],
  },
} satisfies Record<string, Entry>;

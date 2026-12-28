import type { Entry } from "../../core/types";
export const catalog = {
  wave: {
    code: "E01",
    topic: 5,
    level: 0,
    time: 10,
    name: ["Wave Properties", "波的基本性质"],
    axes: ["p.frequency", "speed"],
    desc: [
      "Compare motion along and across a travelling wave.",
      "比较横波与纵波中的质点运动。",
    ],
    hint: [
      "Drag the probe or slide the speed handle to tune λ.",
      "拖动探头，或移动波速滑钮来调节波长。",
    ],
  },
  interference: {
    code: "E02",
    topic: 5,
    level: 1,
    time: 15,
    name: ["Wave Interference", "波的干涉"],
    axes: ["p.phase", "resultant"],
    desc: [
      "Add two coherent waves and tune the phase for cancellation.",
      "叠加两列相干波，调节相位观察相消。",
    ],
    hint: [
      "Drag the probe across both sources and their sum.",
      "拖动探头，对照两列波和它们的叠加结果。",
    ],
  },
  standing: {
    code: "E03",
    topic: 5,
    level: 1,
    time: 20,
    name: ["Standing Waves", "驻波"],
    axes: ["p.drive", "amplitude"],
    desc: [
      "Find the nodes and sweep the drive through resonance.",
      "寻找波节，改变驱动频率观察共振。",
    ],
    hint: [
      "Drag the sensor between nodes and antinodes.",
      "在波节和波腹之间拖动传感器。",
    ],
  },
  diffraction: {
    code: "E04",
    topic: 5,
    level: 1,
    time: 15,
    static: true,
    name: ["Single-slit Diffraction", "单缝衍射"],
    axes: ["p.offset", "intensity"],
    desc: [
      "Scan the intensity of a far-field diffraction pattern.",
      "扫描远场衍射条纹的光强分布。",
    ],
    hint: [
      "Drag the detector across the projected pattern.",
      "沿着投影条纹横向拖动探测器。",
    ],
  },
  doppler: {
    code: "E05",
    topic: 5,
    level: 1,
    time: 15,
    name: ["Doppler Effect", "多普勒效应"],
    axes: ["p.source", "received"],
    desc: [
      "Track sound crests between a moving source and listener.",
      "跟踪运动声源与观察者之间的声波波前。",
    ],
    hint: [
      "Slide the velocity handles. Positive motion is to the right.",
      "拖动速度滑钮，向右为正。",
    ],
  },
} satisfies Record<string, Entry>;

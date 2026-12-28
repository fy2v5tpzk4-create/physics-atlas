import { catalog as builder } from "./modules/builder/catalog";
import { catalog as energy } from "./modules/energy/catalog";
import { catalog as electromagnetism } from "./modules/electromagnetism/catalog";
import { catalog as thermal } from "./modules/thermal/catalog";
import { catalog as dynamics } from "./modules/dynamics/catalog";
import { catalog as waves } from "./modules/waves/catalog";
import { catalog as lightguide } from "./modules/lightguide/catalog";
import { catalog as optics } from "./modules/optics/catalog";
import { catalog as circuits } from "./modules/circuits/catalog";
import { catalog as fluids } from "./modules/fluids/catalog";
import { catalog as mechanics } from "./modules/mechanics/catalog";
import type { Id, Pair, Entry } from "./core/types";
export const catalog: Record<Id, Entry> = {
  ...lightguide,
  ...waves,
  ...dynamics,
  ...thermal,
  ...electromagnetism,
  ...energy,
  ...builder,
  ...optics,
  ...circuits,
  ...fluids,
  ...mechanics,
  fall: {
    axes: ["t", "velocity"],
    code: "A01",
    name: ["Free Fall", "自由落体"],
    topic: 1,
    level: 0,
    time: 10,
    hint: [
      "Drag the ball to set its release height.",
      "拖动小球设置初始高度。",
    ],
    desc: [
      "Compare falling objects in vacuum and air.",
      "比较真空与空气中物体的下落过程。",
    ],
  },
  spring: {
    axes: ["equilibrium", "weight"],
    code: "A04",
    name: ["Hooke’s Law", "胡克定律"],
    topic: 1,
    level: 0,
    time: 15,
    hint: ["Drag the load to change its mass.", "拖动砝码调整质量。"],
    desc: [
      "Relate load to equilibrium extension.",
      "探究弹簧平衡伸长量与负载的关系。",
    ],
  },
  ohm: {
    axes: ["voltage", "current"],
    code: "B01",
    name: ["Ohm’s Law", "欧姆定律"],
    topic: 2,
    level: 0,
    time: 15,
    hint: [
      "Toggle the switch or adjust the supply dial.",
      "点击开关或拖动电源旋钮。",
    ],
    desc: [
      "Measure current as you vary the voltage.",
      "改变电压，测量通过电阻的电流。",
    ],
  },
  lever: {
    axes: ["p.left", "net"],
    code: "A07",
    name: ["Moments & Equilibrium", "力矩与平衡"],
    topic: 1,
    level: 1,
    time: 20,
    hint: [
      "Slide the weights or pivot. The beam is held horizontal.",
      "拖动砝码或支点，杆被约束在水平位置。",
    ],
    desc: [
      "Find the pivot that balances two loads.",
      "移动支点，寻找杠杆的平衡条件。",
    ],
  },
  pendulum: {
    axes: ["t", "angle"],
    code: "A05",
    name: ["Simple Pendulum", "单摆实验"],
    topic: 1,
    level: 1,
    time: 15,
    hint: ["Drag the bob to set its release angle.", "拖动摆球调整初始角度。"],
    desc: [
      "Explore how length, release angle and gravity affect the period of a pendulum.",
      "调节摆长、初始角度和重力加速度，探索影响单摆周期的因素。",
    ],
  },
};
export const levels: Pair[] = [
  ["Beginner", "基础"],
  ["Intermediate", "进阶"],
  ["Advanced", "高阶"],
];
export const topics: Pair[] = [
  ["All", "全部"],
  ["Mechanics", "力学"],
  ["Electricity & magnetism", "电磁学"],
  ["Thermal", "热学"],
  ["Optics", "光学"],
  ["Waves", "波动"],
  ["Fluids & pressure", "流体与压强"],
];

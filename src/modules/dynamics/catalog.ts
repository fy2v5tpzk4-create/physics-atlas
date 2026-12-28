import type { Entry } from "../../core/types";
export const catalog = {
  projectile: {
    code: "A02",
    name: ["Projectile Motion", "抛体运动"],
    topic: 1,
    level: 1,
    time: 15,
    axes: ["p.angle", "range"],
    hint: [
      "Drag the blue handle to change the angle. The dashed arc is a vacuum trial.",
      "拖动蓝色手柄改变角度，虚线是真空对照轨迹。",
    ],
    desc: [
      "Compare a ball’s path with a second throw in vacuum.",
      "比较小球抛出后的轨迹与真空对照轨迹。",
    ],
  },
  newton: {
    code: "A03",
    name: ["Newton’s Second Law", "牛顿第二定律"],
    topic: 1,
    level: 0,
    time: 15,
    axes: ["net", "acceleration"],
    hint: [
      "Drag the force sensor control left or right. Right is positive.",
      "左右拖动力传感器滑钮，向右为正方向。",
    ],
    desc: [
      "Find how net force and mass change a cart’s acceleration.",
      "探究合力和质量对小车加速度的影响。",
    ],
  },
  hydraulic: {
    code: "F04",
    name: ["Hydraulic Systems", "液压系统"],
    topic: 6,
    level: 1,
    time: 10,
    static: true,
    axes: ["p.stroke", "lift"],
    hint: [
      "Drag the left piston down. Compare force and travel on the right.",
      "向下拖动左侧活塞，比较右侧活塞的受力与位移。",
    ],
    desc: [
      "Check force gain against piston travel and work.",
      "比较活塞的力、位移和功，检验液压传动的能量守恒。",
    ],
  },
} satisfies Record<string, Entry>;

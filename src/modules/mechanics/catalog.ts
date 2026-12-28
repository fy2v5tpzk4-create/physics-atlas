import type { Entry } from "../../core/types";
export const catalog = {
  collision: {
    code: "A06",
    name: ["Momentum & Collisions", "动量与碰撞"],
    topic: 1,
    level: 1,
    time: 20,
    hint: [
      "Drag the two velocity controls. Right is positive.",
      "拖动两个初速度滑钮，向右为正方向。",
    ],
    desc: [
      "Test momentum conservation from rebounds to sticking.",
      "检验小车弹开或粘连时总动量是否守恒。",
    ],
    axes: ["p.restitution", "loss"],
  },
  incline: {
    code: "A08",
    name: ["Friction & Inclined Plane", "摩擦力与斜面"],
    topic: 1,
    level: 1,
    time: 15,
    hint: [
      "Lift the blue handle to change the slope. Downhill is positive.",
      "拖动蓝色把手改变倾角，沿斜面向下为正方向。",
    ],
    desc: [
      "Find the slope that starts a block sliding.",
      "探究滑块开始滑动的临界倾角。",
    ],
    axes: ["p.angle", "acceleration"],
  },
} satisfies Record<string, Entry>;

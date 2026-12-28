import type { Id, Pair, Values } from "./types";
export const starters = ["series", "collision", "lens"] as const;
export type StarterId = (typeof starters)[number];
export function isStarter(id: Id): id is StarterId {
  return starters.some((i) => i === id);
}
export type LessonState = {
  step: number;
  prediction: string;
  parallel: boolean;
};
type Task = {
  title: Pair;
  question: Pair;
  change: Pair;
  measure: Pair;
  explain: Pair;
  key: string;
  y: string;
};
export const tasks: Record<StarterId, Task> = {
  series: {
    title: ["Series & parallel", "串联与并联"],
    question: [
      "With the same pair of resistors, how will the source current change as you turn up the voltage in each circuit?",
      "用相同的两个电阻，逐渐调高电压。串联和并联时，电源电流各会怎样变化？",
    ],
    change: [
      "Keep 2 Ω and 3 Ω connected. Change the supply from 6 V using the dial or slider. Switch views to inspect both circuits.",
      "保持 2 Ω 和 3 Ω 电阻接通。用旋钮或滑块把电压从 6 V 调到另一个值，切换接法查看两组读数。",
    ],
    measure: [
      "Record three different voltages. Each reading captures both circuits. Compare their current–voltage plots.",
      "选三个不同的电压，逐次记录。每次同时采集两种接法的读数，切换图表比较电流随电压的变化。",
    ],
    explain: [
      "Compare the slopes. Use currents from both circuits at the same voltage to explain your prediction. What does the effective resistance tell you?",
      "比较两张图的斜率。选同一电压下的两组电流，用等效电阻解释结果，和你的预测一致吗？",
    ],
    key: "voltage",
    y: "current",
  },
  collision: {
    title: ["Momentum & collisions", "动量与碰撞"],
    question: [
      "Two 1 kg carts approach at 1 m/s each. As you lower the coefficient of restitution, what will happen to total momentum and kinetic energy after impact?",
      "两辆 1 kg 的小车各以 1 m/s 相向运动。降低恢复系数后，碰撞后的总动量和总动能会怎样变化？",
    ],
    change: [
      "Move restitution e away from 1. Keep both masses and starting velocities fixed. Watch the collision with Run.",
      "把恢复系数 e 从 1 调低，保持质量和初速度不变。点运行观察两车碰撞。",
    ],
    measure: [
      "For each e, run until the carts collide, then record. Include e = 1 and two other values. Plot kinetic energy lost against e.",
      "每次改变 e 后重新运行，等两车相撞再记录。取 e = 1 及另外两个不同的值，画出动能损失随 e 的变化。",
    ],
    explain: [
      "Use the energy loss plot and the initial and final momentum readings. What changed between trials? Account for the energy in the carts.",
      "结合动能损失图与碰撞前后的总动量读数，哪些量在不同试次间发生了变化？如何解释能量的去向？",
    ],
    key: "restitution",
    y: "loss",
  },
  lens: {
    title: ["Lens imaging", "透镜成像"],
    question: [
      "Move an object closer to a converging lens, staying beyond the focal point. Where do you expect its image to move?",
      "让物体从远处靠近凸透镜，始终保持在焦点以外。你预测像会往哪边移动？",
    ],
    change: [
      "Keep f at 0.10 m and leave the screen fixed. Drag the object or adjust u from 0.30 m to another value beyond the focal point.",
      "保持焦距 0.10 m 和光屏位置不变。拖动物体或调节物距 u，从 0.30 m 移到焦点外的另一位置。",
    ],
    measure: [
      "Record three different object distances beyond the focal point. Plot image distance v from the ray intersection, not the fixed screen position.",
      "在焦点外选三个不同的物距，逐次记录。读出光线交点对应的像距 v 作图，注意区分像距与固定的光屏距离。",
    ],
    explain: [
      "Compare two points on your graph. How does image distance vary with object distance? What do the rays show near the focus?",
      "在图上比较两组读数。像距随物距如何变化？当物体靠近焦点时，光线的走向能解释你的观察吗？",
    ],
    key: "object",
    y: "image",
  },
};
export function lessonReady(id: StarterId, marks: Values[]) {
  const distinct = new Set(marks.map((row) => row["p." + tasks[id].key]));
  return distinct.size >= 3 && (id !== "collision" || distinct.has(1));
}
export function admissible(id: StarterId, p: Values) {
  return id !== "lens" || p.object > p.focal;
}

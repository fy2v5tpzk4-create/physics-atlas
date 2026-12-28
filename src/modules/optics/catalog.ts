import type { Entry } from "../../core/types";

export const catalog = {
  reflection: {
    code: "D01",
    name: ["Reflection", "光的反射"],
    topic: 4,
    level: 0,
    time: 10,
    hint: [
      "Drag the laser. Measure both angles from the dashed normal.",
      "拖动激光器。以虚线法线为基准测量两个角。",
    ],
    desc: [
      "Trace a beam as it reflects from a plane mirror.",
      "追踪平面镜反射的光束。",
    ],
    static: true,
    axes: ["p.angle", "reflected"],
  },
  refraction: {
    code: "D02",
    name: ["Refraction", "光的折射"],
    topic: 4,
    level: 1,
    time: 15,
    hint: [
      "Drag the laser or tap a material to set its refractive index.",
      "拖动激光器，或点选两侧介质设置折射率。",
    ],
    desc: [
      "Test Snell’s law and find the critical angle.",
      "验证斯涅尔定律并探究临界角。",
    ],
    static: true,
    axes: ["sinI", "sinT"],
  },
  lens: {
    code: "D04",
    name: ["Lens & Image Formation", "透镜成像"],
    topic: 4,
    level: 1,
    time: 20,
    hint: [
      "Drag the object and screen. Dashed rays are backward extensions.",
      "拖动物体和光屏。虚线光路表示反向延长线。",
    ],
    desc: [
      "Focus a thin lens and locate real and virtual images.",
      "用薄透镜聚焦，定位实像和虚像。",
    ],
    static: true,
    axes: ["inverseObject", "inverseImage"],
  },
} satisfies Record<string, Entry>;

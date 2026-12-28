// Shares the TS loader and rebuilds the companion model index as well.
import { version } from "./catalog.mjs";
import { writeFileSync, readdirSync } from "node:fs";
const { catalog } = await import("../src/catalog.ts");
const { lessons } = await import("../src/education/index.ts");
const { models } = await import("../src/engine/index.ts");
const { ids } = await import("../src/core/types.ts");
const { tasks } = await import("../src/assessment/tasks.ts");
const { probes } = await import("../src/measurement/noise.ts");
const paths = {};
for (const name of readdirSync(new URL("../src/modules/", import.meta.url))) {
  const { catalog: rows } = await import(
    "../src/modules/" + name + "/catalog.ts"
  );
  for (const id of Object.keys(rows)) paths[id] = name;
}
const ranked = [...ids].sort((a, b) =>
  catalog[a].code.localeCompare(catalog[b].code),
);
const codes = new Set(
  ranked.map((i) => catalog[i].code.replace(/B03[ab]/, "B03")),
);
if (
  codes.size !== 34 ||
  ids.length !== 35 ||
  Object.keys(catalog).length !== 35
)
  throw Error("Inventory changed");
const lines = [
  "# Physics Atlas · 工作台核对表",
  "",
  version +
    " 公开源码候选快照。B03a 与 B03b 共享 B03，A09 为补充。代码路径相对 src，模块目录中的 models、scenes、lessons 分别对应计算、显示和教学。基础组使用 engine/index.ts、instruments/Scene.tsx 与 education/index.ts。模型、单位、假设、步骤和来源见 [双语索引](content.md) 的对应编号。",
  "",
  "1 表示有相应功能和测试用例，破折号表示未提供独立互动课。此表描述功能范围。公开源码快照的验证范围见[构建说明](release.md)。",
  "",
  "|路线图|工作台 ID|模块|模型 / 手动观测轴|自由 / 引导卡 / 互动课|测验变量 X → Y|默认模拟探头|测量 / 存档 / 导出|风险与验收动作|",
  "|---|---|---|---|---|---|---|---|---|",
];
const check = {
  fall: "阻力换向与极端步长",
  spring: "弹性上限与平衡伸长",
  pendulum: "大角周期与步长收敛",
  lever: "支点两侧符号",
  ohm: "开路与短路边界",
  series: "串联分压与并联撤回",
  parallel: "单支路断开",
  builder: "KCL、过量程与开路诊断",
  heat: "极限温升与停止时间",
  cooling: "散热时间常数",
  phase: "潜热平台与相分数",
  gas: "绝对温度与压力",
  conduction: "热流符号和稳态",
  power: "电源与负载功率",
  rc: "一倍时间常数充放电",
  magnet: "极性和场衰减",
  induction: "反向移动电动势",
  energy: "离轨与回转临界",
  projectile: "地面零时长",
  newton: "净力与摩擦转折",
  incline: "静滑边界",
  collision: "动量及动能损失",
  lens: "无穷像距和虚像",
  reflection: "法线角",
  refraction: "斯涅尔关系与临界角",
  tir: "全反射与匹配介质",
  pressure: "表压和绝对压强",
  buoyancy: "浸没上限和反力",
  density: "零偏量化和分辨率",
  hydraulic: "力程乘积相等",
  wave: "频率波速联动",
  standing: "边界与谐振",
  interference: "相消条件",
  diffraction: "一级极小",
  doppler: "静止频率与速度约束",
};
for (const id of ranked) {
  const c = catalog[id],
    l = lessons[id],
    m = models[id];
  if (!l || !m || !check[id]) throw Error(id);
  const starter = ["series", "collision", "lens"].includes(id);
  lines.push(
    "|" +
      [
        c.code,
        "`" + id + "`",
        paths[id] ? "modules/" + paths[id] : "基础组",
        l.formula.replaceAll("|", "\\|") + " · " + c.axes.join(" → "),
        "1 / 1 / " + (starter ? "1" : "—"),
        [tasks[id].x, tasks[id].y].join(" → "),
        probes(id)[0].key,
        "1 / 1 / 1",
        check[id],
      ].join("|") +
      "|",
  );
}
lines.push(
  "",
  "## " + version + " · 保留入门体验",
  "",
  "B03 首轮接线使用 B02 既有求解器。见 [候选版验证记录](release.md)。",
  "",
);
writeFileSync(
  new URL("../docs/inventory.md", import.meta.url),
  lines.join("\n") + "\n",
);

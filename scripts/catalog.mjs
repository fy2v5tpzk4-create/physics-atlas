// Generate a portable lesson index from the same catalogue and teaching text
// as the app. Run with npm run catalog on Node 24 to transform the component enum.
import { registerHooks } from "node:module";
import { existsSync, writeFileSync } from "node:fs";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith(".")) {
      for (const suffix of [".ts", "/index.ts"]) {
        const url = new URL(specifier + suffix, context.parentURL);
        if (existsSync(url)) return { shortCircuit: true, url: url.href };
      }
    }
    return nextResolve(specifier, context);
  },
});
const { catalog } = await import("../src/catalog.ts");
const { lessons } = await import("../src/education/index.ts");
const { ids } = await import("../src/core/types.ts");
const { models } = await import("../src/engine/index.ts");
const { columns } = await import("../src/core/run.ts");
export const { version } = await import("../package.json", {
  with: { type: "json" },
}).then((m) => m.default);
const sorted = [...ids].sort((a, b) =>
  catalog[a].code.localeCompare(catalog[b].code),
);
const original = new Set(
  "A01 A04 A05 A06 A07 A08 B01 B03a B03b D01 D02 D04 F01 F02 F03".split(" "),
);
const title = (id) =>
  catalog[id].code + " · " + catalog[id].name[1] + " / " + catalog[id].name[0];
const lines = [
  "# Physics Atlas · " + version + " · 实验索引 / Investigation index",
  "",
  "原清单列出 33 个编号。新增 A09 机械能守恒与竖直圆环后共有 34 个编号。B03a 与 B03b 在路线图中合计一项，实验库共 35 个工作台。下表列出全部已实现的教学模型。原清单没有遗漏的编号。实现状态与正式验收分开记录。",
  "",
  "The original list specifies 33 codes. A09 is the additional energy investigation. Series and parallel use separate workbenches under B03. These 35 workbenches implement 34 numbered topics. Formal release acceptance remains open.",
  "",
  "在首页搜索编号即可打开实验。也可在已启动的应用网址末尾添加表中路径。各项数据来自模拟，核对值为理论预测。页面只需加载本地资源。外部参考需联网阅读。",
  "",
  "Search by code or append the fragment below to the running app URL. Record before changing a setting. Use the manual plot to compare settings. The predictions below refer to simulated data. External reading requires a connection.",
  "",
  "|编号与实验 / Investigation|路径 / Route|来源 / Scope|手动图表横轴 → 纵轴 / Manual axes|",
  "|---|---|---|---|",
];
for (const id of sorted) {
  const c = catalog[id];
  const axes = c.axes.map((key) => {
    const metric = columns(id).find((m) => m.key === key);
    return (
      metric.label[1] +
      " / " +
      metric.label[0] +
      (metric.unit ? " (" + metric.unit + ")" : "")
    );
  });
  const source = original.has(c.code)
    ? "沿用 / Existing"
    : c.code === "A09"
      ? "补充 / Additional"
      : "新增 / New";
  lines.push(
    "|" +
      title(id) +
      "|`#" +
      id +
      "`|" +
      source +
      "|" +
      axes.join(" → ").replaceAll("|", "\\|") +
      "|",
  );
}
lines.push(
  "",
  "## 模型与手算 / Models and worked checks",
  "",
  "图中数值可能有显示舍入。有限采样会遗漏峰值，数值积分可能漂移。F03 的零偏和量化来自模拟仪器。自动采样为模型数据，手动记录可另加带种子的模拟测量列。参数列出最小值、最大值、步长和单位，开关值为 0 或 1。",
  "",
  "Display rounding, sampling, numerical drift and instrument effects have different causes. F03 includes intentional zero offset and quantization. Automatic samples are model data. Manual records can include a separate simulated probe column with seeded noise. Settings give bounds, increments and units. Switches use 0 or 1.",
);
for (const id of sorted) {
  const l = lessons[id];
  lines.push("", "### " + title(id), "", "**" + l.formula + "**", "");
  for (const n of [1, 0]) {
    lines.push(l.assumptions[n], "", l.check[n], "", l.error[n], "");
  }
  const m = models[id];
  lines.push(
    "**参数 / Settings**",
    "",
    "|参数 / Parameter|Key|Min|Max|Step|Unit|",
    "|---|---|---:|---:|---:|---|",
  );
  for (const f of m.fields)
    lines.push(
      "|" +
        [
          f.label.join(" / ").replaceAll("|", "\\|"),
          f.key,
          f.min,
          f.max,
          f.step,
          f.unit || "1",
        ].join("|") +
        "|",
    );
  lines.push(
    "",
    "**读数 / Readings** · t (s) · " +
      m.metrics
        .map((v) => v.label.join(" / ") + " (" + (v.unit || "1") + ")")
        .join(" · "),
    "",
  );
  lines.push("[参考 / Further reading](" + l.reference + ")");
}
writeFileSync(
  new URL("../docs/content.md", import.meta.url),
  lines.join("\n") + "\n",
);

import type { Lesson } from "../../education";
export const lessons = {
  tir: {
    objective: [
      "Measure when a flat light guide keeps all of its input power.",
      "探究平板导光器何时能保留全部入射功率。",
    ],
    apparatus: [
      "160 mm long, 40 mm thick core, adjustable cladding, polarized source and end power meter.",
      "长 160 mm、厚 40 mm 的芯层，可调包层、偏振光源与末端功率计。",
    ],
    theory: [
      "Light starts inside the core. Measure i from the wall normal. When the core has a higher index and i exceeds the critical angle c, no propagating transmitted ray exists. Otherwise each encounter retains a Fresnel power fraction R. The s and p settings select electric fields perpendicular or parallel to the plane of incidence.",
      "光从芯层内部出发。入射角 i 从壁面法线量起。芯层折射率较高且 i 大于临界角 c 时发生全反射（total internal reflection），没有传播的透射光线。低于临界角时每次反射只保留菲涅耳反射率 R 对应的功率。s 和 p 分别表示电场垂直和平行于入射面。",
    ],
    formula: "sin c = n₂/n₁ (n₁ > n₂)     •     Pₙ = P₀ Rᴺ",
    assumptions: [
      "One ray, flat lossless walls, uniform isotropic media and no returning side leakage. An ideal detector intercepts the ray just inside the end, including at a corner. Ignore interference and absorption.",
      "单光线、平直无损界面和均匀各向同性介质。侧漏光不返回，忽略干涉和吸收。理想探测器在末端内侧截获光线，角点也算到达末端。",
    ],
    variables: [
      "Vary i. Hold the two indices, polarization and input power fixed. Measure wall count N and retained power.",
      "改变 i，固定两侧折射率、偏振和入射功率，记录界面接触次数 N 与保留的功率。",
    ],
    steps: [
      [
        "Set core 1.5, cladding 1.0, s polarization and 10 mW.",
        "设置芯层 1.5、包层 1.0、s 偏振、10 mW。",
      ],
      [
        "Drag the first spot to 35° and record the output and leakage.",
        "拖动首个光点至 35°，记录输出与侧漏。",
      ],
      [
        "Record trials at 41.8°, 41.9° and 45°. Inspect retained percentage against angle.",
        "分别记录 41.8°、41.9° 和 45°，观察功率保留率随入射角的变化。",
      ],
      [
        "Raise the cladding index to 1.5. Predict the end reading before measuring.",
        "将包层折射率提高至 1.5，测量前预测末端读数。",
      ],
    ],
    analysis: [
      "Check input = output + leakage. A step below c can also arise from a change in bounce count. At c the refracted direction grazes the surface and normal transmitted power vanishes.",
      "验证入射功率等于末端功率与侧漏之和。临界角以下的台阶也可能来自反射次数变化。恰达临界角时折射方向沿界面，法向透射功率为零。",
    ],
    check: [
      "For n₁ = 1.5 and n₂ = 1, c ≈ 41.81°. At 45° the ray strikes at 20, 60, 100 and 140 mm. R = 1, so all 10 mW reach the end.",
      "芯层 1.5、包层 1 时 c ≈ 41.81°。45° 时光线在距入口 20、60、100、140 mm 处反射。R = 1，末端得到全部 10 mW。",
    ],
    error: [
      "A 0.1° control step brackets the onset. Real surface roughness and a finite beam spread reduce transmission. The schematic exaggerates weak rays.",
      "角度步长为 0.1°，只能夹逼临界角。实际粗糙表面和光束发散会降低传输效率。图中弱光束已增强显示。",
    ],
    safety: [
      "Use a supervised ray box for demonstrations. Never look into a beam or guide end. The source power is a simulation parameter.",
      "实物演示应在教师监督下使用光线盒，不能直视光束或导光器末端。光源功率仅作模拟参数。",
    ],
    exercise: [
      "Why might the end signal change after immersion in water? Predict the new critical angle for n₂ = 1.333.",
      "导光板浸入水中后末端信号为何可能改变？预测包层折射率为 1.333 时的新临界角。",
    ],
    advanced: [
      "For s polarization R = [(n₁ cos i − n₂ cos t)/(n₁ cos i + n₂ cos t)]². Swap the two indices in this expression for p, keeping the angles. Locate the p reflection minimum near tan i = n₂/n₁.",
      "s 偏振下 R = [(n₁ cos i − n₂ cos t)/(n₁ cos i + n₂ cos t)]²。计算 p 偏振时在此式交换折射率，角度不变。在 tan i = n₂/n₁ 附近寻找 p 偏振反射率最小值。",
    ],
    reference:
      "https://openstax.org/books/university-physics-volume-3/pages/1-4-total-internal-reflection",
  },
} satisfies Record<string, Lesson>;

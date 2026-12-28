import type { Lesson } from "../../education";
export const lessons = {
  energy: {
    objective: [
      "Test conservation of mechanical energy and find the minimum speed for a complete loop.",
      "验证机械能守恒，测定小球保持接触完成整圈所需的最小初速。",
    ],
    apparatus: [
      "Inside circular track, sliding bead, speed sensor and normal-force sensor.",
      "竖直圆环内轨、滑动小球、测速仪与支持力传感器。",
    ],
    theory: [
      "The bead starts at the bottom with kinetic energy mgH. H is an equivalent release height. Gravity trades kinetic energy K for gravitational potential U, while the normal force does no work. An uncovered track can push the bead inward but cannot pull it back onto the track.",
      "小球从最低点出发，初动能为 mgH，H 是等效释放高度。重力使动能 K 与重力势能 U 相互转化，支持力不做功。单侧轨道只能推小球，不能把小球拉回轨道。",
    ],
    formula: "K + U = ½mv² + mgh = mgH     •     N = m(v²/R + g cos θ)",
    assumptions: [
      "Point mass, fixed smooth circular track, no rolling, no drag, constant gravity. θ starts at the bottom. Follow the first upward motion up to reversal, loss of contact or one complete lap. The diagram scales with R.",
      "将小球视为质点，圆轨道固定光滑，无滚动、无空气阻力，重力加速度恒定。θ 从最低点计。模型在首次折返、脱轨或完成一圈时停止。圆环按半径归一化绘制。",
    ],
    variables: [
      "Vary H/R at fixed mass, radius and gravity. Record speed, height, support and the two energies.",
      "改变 H/R，固定质量、半径和重力加速度。记录速率、高度、支持力和两种能量。",
    ],
    steps: [
      [
        "Set R = 1 m, g = 10 m/s², mass = 0.5 kg and H/R = 2.0.",
        "设 R 为 1 m、g 为 10 m/s²、质量为 0.5 kg、H/R 为 2.0。",
      ],
      [
        "Run at 0.25×. Pause at several heights and record. At which point does the normal force vanish?",
        "用 0.25 倍速运行，在不同高度暂停并记录。支持力在哪里消失？",
      ],
      [
        "Inspect kinetic energy against height. Select total energy on the vertical axis, then predict whether H/R = 2.4 will suffice.",
        "观察动能随高度变化的图线。将纵轴切换到机械能，预测 H/R 为 2.4 时能否完成整圈。",
      ],
      [
        "Test 2.4, 2.5 and 2.6 in separate trials. Compare the outcome at the top.",
        "分别测试 2.4、2.5 和 2.6，比较小球能否通过最高点。",
      ],
    ],
    analysis: [
      "At the top N ≥ 0 requires v² ≥ gR. Combine this with h = 2R to find H ≥ 2.5R. For H/R ≤ 1, the simulation ends at the turning point. At H/R = 1 both speed and normal force vanish there.",
      "最高点处 N ≥ 0 要求 v² ≥ gR。结合 h = 2R 得到 H ≥ 2.5R。若 H/R ≤ 1，模拟在折返点结束。恰好 H/R = 1 时，折返点处的速率与支持力同时为零。",
    ],
    check: [
      "With R = 1 m, g = 10 m/s², m = 0.5 kg and H/R = 2.5, total energy is 12.5 J. At the top U = 10 J, K = 2.5 J and N = 0 N.",
      "R = 1 m、g = 10 m/s²、m = 0.5 kg 且 H/R = 2.5 时总能量为 12.5 J。最高点势能 10 J，动能 2.5 J，支持力 0 N。",
    ],
    error: [
      "RK4 time stepping introduces small numerical drift. A sampled minimum may miss the exact top. A rolling ball in a real loop also stores rotational energy.",
      "四阶龙格–库塔积分产生微小数值漂移。采样点可能错过最高点。真实滚动小球还具有转动动能。",
    ],
    safety: [
      "Use a guarded classroom track with a catch tray under teacher supervision.",
      "实物演示应由教师指导，使用带防护罩的轨道和接球盘。",
    ],
    exercise: [
      "Does doubling the mass change the minimum starting speed? Which plotted slope changes?",
      "质量加倍会改变最小初速吗？哪条图线的斜率会变化？",
    ],
    advanced: [
      "Resolve gravity along the inward radial direction to derive the expression for N. For H = 2R, find the height where N first reaches zero.",
      "将重力分解到指向圆心的方向，推导支持力表达式。若 H = 2R，求支持力首次为零时的高度。",
    ],
    reference:
      "https://openstax.org/books/university-physics-volume-1/pages/8-3-conservation-of-energy",
  },
} satisfies Record<string, Lesson>;

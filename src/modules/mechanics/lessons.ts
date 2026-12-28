import type { Lesson } from "../../education";
export const lessons = {
  collision: {
    objective: [
      "Compare total momentum and kinetic energy before and after a collision.",
      "比较碰撞（collision）前后的总动量和总动能。",
    ],
    apparatus: [
      "Two 1 m carts A and B, level track, position scale and velocity sensors.",
      "长度均为 1 m 的小车 A、B，水平轨道、位置标尺和速度传感器。",
    ],
    theory: [
      "Momentum is mass times signed velocity. Right is positive. With no external impulse, the two carts exchange equal and opposite impulses. Restitution e is the speed of separation divided by the speed of approach.",
      "动量（momentum）是质量与有向速度的乘积，向右为正。无外界冲量时，两车相互作用产生的冲量大小相等、方向相反。恢复系数（restitution）e 为分离速率与接近速率之比。",
    ],
    formula:
      "Σp = m₁v₁ + m₂v₂     •     Eₖ = ½mv²     •     v₂ − v₁ = e(u₁ − u₂)",
    assumptions: [
      "Frictionless motion in one dimension and instantaneous impact. Cart centres start at ±1.5 m. Observation ends at a rail end or 12 s. Each edit resets the run.",
      "无摩擦的一维运动，碰撞在瞬间完成。两车中心从 ±1.5 m 出发。车头到达轨道端点或经过 12 s 后停止观察。修改参数将重新开始。",
    ],
    variables: [
      "Change e. Compare energy loss and total momentum with fixed masses and initial velocities u₁ and u₂.",
      "改变 e，比较动能损失和总动量。保持质量及初速度 u₁、u₂ 不变。",
    ],
    steps: [
      [
        "Use 1 kg each. Set A to +1 m/s and B to −1 m/s. Choose e = 1 for an elastic impact.",
        "两车各 1 kg，设 A 初速度为 +1 m/s，B 为 −1 m/s。选 e = 1 模拟弹性碰撞。",
      ],
      [
        "Predict the contact time from the 2 m gap. Record both initial velocities, momentum and kinetic energy.",
        "由两车间 2 m 的空隙预测碰撞时刻，记录初速度、总动量和总动能。",
      ],
      [
        "Run past contact and pause. Record both final velocities and the totals.",
        "运行至碰撞后暂停。记录两车末速度、总动量和总动能。",
      ],
      [
        "Repeat at e = 0.5 and 0. Check which run leaves the carts moving together or at rest in contact.",
        "分别设 e 为 0.5 和 0 重复实验。观察哪次碰撞后两车粘在一起运动或静止。",
      ],
    ],
    check: [
      "For equal 1 kg masses at +1 and −1 m/s, contact occurs after 2/2 = 1 s. At e = 0 both stop. Initial kinetic energy ½ + ½ = 1 J becomes internal energy in this model.",
      "两辆 1 kg 小车以 +1 和 −1 m/s 相向运动，2/2 = 1 s 后相碰。若 e = 0，两车都停止。模型中原有的 ½ + ½ = 1 J 动能转化为内能。",
    ],
    analysis: [
      "Plot energy lost against e after impact. Which total is conserved in all three trials? Explain your conclusion using the signed readings.",
      "碰撞后以 e 为横轴、动能损失为纵轴作图。哪个总量在三次实验中都守恒？用有正负号的数据说明。",
    ],
    error: [
      "The model uses the exact contact time to floating point precision, without sensor noise by default. Samples can straddle the jump in velocity. Choose a higher sample rate and compare points on each side. Real carts experience rolling resistance.",
      "模型按浮点精度求接触时刻，默认不加测量噪声。采样点可能跨过速度突变。提高采样率，比较突变两侧读数。实际小车还受滚动阻力影响。",
    ],
    safety: [
      "Secure the track, use end stops and keep fingers away from the contact faces.",
      "固定轨道并安装挡块，手指远离碰撞面。",
    ],
    exercise: [
      "Double the mass of B. Predict the common velocity at e = 0 before testing it.",
      "将 B 的质量加倍。预测 e = 0 时的共同速度，再进行验证。",
    ],
    advanced: [
      "For masses m₁ and m₂ define reduced mass μ = m₁m₂/(m₁ + m₂). Test whether energy lost equals ½μ(1 − e²)(u₁ − u₂)².",
      "定义约化质量 μ = m₁m₂/(m₁ + m₂)。验证动能损失是否为 ½μ(1 − e²)(u₁ − u₂)²。",
    ],
    reference:
      "https://openstax.org/books/university-physics-volume-1/pages/9-4-types-of-collisions",
  },
  incline: {
    objective: [
      "Find the slope at which static friction can no longer hold a block.",
      "探究静摩擦力（static friction）无法维持滑块静止的临界倾角。",
    ],
    apparatus: [
      "Adjustable plane, block, angle scale, constant tangential force and motion sensors.",
      "可调斜面、滑块、角度刻度、沿斜面的恒力装置和运动传感器。",
    ],
    theory: [
      "Downhill is positive. The drive D combines gravity along the plane and applied force F. Static friction cancels D up to the limit μₛN. Beyond that limit the block slides and kinetic friction of magnitude μₖN opposes motion.",
      "沿斜面向下为正。驱动力 D 为重力沿斜面的分力与外力 F 之和。静摩擦力可平衡 D，最大值为 μₛN。超过极限后滑块开始滑动，动摩擦力（kinetic friction）大小为 μₖN，方向与运动相反。",
    ],
    formula: "N = mg cos θ     •     D = mg sin θ + F     •     ma = D + f",
    assumptions: [
      "Released from rest on a uniform surface. Constant forces, no tipping or air drag. Set μₖ as a fraction of μₛ to keep μₖ ≤ μₛ. Observation ends 4 m either side of release.",
      "从静止释放，表面均匀，所受各力恒定。忽略倾翻和空气阻力。通过比例设置 μₖ，保证 μₖ ≤ μₛ。向任一方向移动 4 m 后停止观察。",
    ],
    variables: [
      "Change slope θ and measure acceleration. Keep mass, gravity, both friction settings and applied force fixed.",
      "改变倾角 θ，测量加速度。保持质量、重力加速度、两个摩擦参数和外力不变。",
    ],
    steps: [
      [
        "Set mass to 1 kg, gravity to 9.81 m/s² and applied force to zero. Choose μₛ = 0.40 and ratio 0.75.",
        "设质量为 1 kg、重力加速度为 9.81 m/s²、外力为零，选 μₛ = 0.40，比例为 0.75。",
      ],
      [
        "Release at 15°. Compare drive with friction and the static limit.",
        "在 15° 释放，比较驱动力、摩擦力和最大静摩擦力。",
      ],
      [
        "Repeat at 30°. Record acceleration and estimate it again from the velocity–time graph.",
        "在 30° 重复实验，记录加速度，并由速度与时间图像再估算一次。",
      ],
      [
        "Narrow the interval between the last stationary angle and the first sliding angle to 0.5°.",
        "在静止和滑动对应的两个角度之间继续试验，直到两者只差 0.5°。",
      ],
    ],
    check: [
      "On a horizontal surface at g = 10 m/s² with m = 1 kg and μₛ = 0.4, up to 4 N can be balanced. At F = 5 N and μₖ = 0.3, a = (5 − 3)/1 = 2 m/s².",
      "水平放置，g = 10 m/s²，m = 1 kg，μₛ = 0.4，最大静摩擦力为 4 N。若 F = 5 N、μₖ = 0.3，则 a = (5 − 3)/1 = 2 m/s²。",
    ],
    analysis: [
      "With F = 0, compare tan θ at each end of your interval with μₛ. Explain the change in acceleration at release.",
      "外力为零时，比较区间两端的 tan θ 与 μₛ。解释开始滑动时加速度的变化。",
    ],
    error: [
      "The calculation uses constant acceleration and treats differences within 10⁻¹² N of the static limit as balanced. Sensor noise is off by default. Angle increments limit your estimate. On a real plane, repeat at different surface positions.",
      "采用恒加速度解析式，超过静摩擦上限不多于 10⁻¹² N 时按平衡处理。默认不加测量噪声。角度步长限制估计精度。实际斜面可在不同位置重复测量。",
    ],
    safety: [
      "Clamp the ramp and catch the block in a padded tray.",
      "夹紧斜面，使用带软垫的托盘接住滑块。",
    ],
    exercise: [
      "At 30°, how much uphill force is needed to hold a stationary block? Test with negative F.",
      "倾角为 30° 时，至少需要多大的上坡力才能使滑块保持静止？设置负外力检验。",
    ],
    advanced: [
      "For a sliding block compare Ds with ½mv² plus energy dissipated by friction. Use signed displacement s.",
      "滑动时，比较 Ds 与 ½mv² 加上摩擦耗散能量之和。位移 s 应保留正负号。",
    ],
    reference:
      "https://openstax.org/books/university-physics-volume-1/pages/6-2-friction",
  },
} satisfies Record<string, Lesson>;

import { lessons as builder } from "../modules/builder/lessons";
import { lessons as energy } from "../modules/energy/lessons";
import { lessons as electromagnetism } from "../modules/electromagnetism/lessons";
import { lessons as thermal } from "../modules/thermal/lessons";
import { lessons as dynamics } from "../modules/dynamics/lessons";
import { lessons as waves } from "../modules/waves/lessons";
import { lessons as lightguide } from "../modules/lightguide/lessons";
import { lessons as optics } from "../modules/optics/lessons";
import { lessons as circuits } from "../modules/circuits/lessons";
import { lessons as fluids } from "../modules/fluids/lessons";
import { lessons as mechanics } from "../modules/mechanics/lessons";
import type { Id, Pair } from "../core/types";

export interface Lesson {
  assumptions: Pair;
  check: Pair;
  objective: Pair;
  apparatus: Pair;
  theory: Pair;
  formula: string;
  variables: Pair;
  steps: Pair[];
  analysis: Pair;
  error: Pair;
  safety: Pair;
  exercise: Pair;
  advanced: Pair;
  reference: string;
}

export const lessons: Record<Id, Lesson> = {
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
  pendulum: {
    assumptions: [
      "Massless taut string, fixed support, point bob. The displayed undamped period uses the release angle, even when damping is on.",
      "轻绳不可伸长，支点固定，摆球视为质点。无阻尼周期按释放角计算，开启阻尼后仅供比较。",
    ],
    check: [
      "At 1° with L = 1 m and g = 9.81 m/s², 2π√(1/9.81) ≈ 2.006 s.",
      "摆长 1 m，g = 9.81 m/s²，初始摆角 1°，小角度周期约 2π√(1/9.81) ≈ 2.006 s。",
    ],
    objective: [
      "Find how the length of a simple pendulum affects its period.",
      "探究单摆（simple pendulum）的摆长如何影响周期。",
    ],
    apparatus: [
      "Fixed pivot, light string, bob, angle scale and timer.",
      "固定悬点、轻绳、摆球、角度刻度和计时器。",
    ],
    theory: [
      "One period T takes the bob back to the same position moving in the same direction. Measure L from the pivot to the centre of the bob. For small swings with negligible damping, gravity provides an almost linear restoring torque.",
      "摆球回到原位置、运动方向也相同的一次完整往复所用的时间叫周期（period）T。摆长 L 从悬点量到球心。小角度且阻尼可忽略时，重力的回复力矩近似与偏角成正比。",
    ],
    formula: "T ≈ 2π√(L/g)     •     T² ≈ (4π²/g)L",
    variables: [
      "Vary length L and measure period T. Keep the release angle, mass, gravity and damping fixed.",
      "改变摆长 L，测量周期 T。保持释放角、质量、重力加速度和阻尼不变。",
    ],
    steps: [
      [
        "Set L to 0.50 m, the angle to 5°, g to 9.81 m/s² and damping to zero.",
        "设摆长为 0.50 m，偏角为 5°，g 为 9.81 m/s²，阻尼为零。",
      ],
      [
        "Release the bob. Note the time when it first crosses the centre moving left.",
        "释放摆球，记下它第一次向左经过最低点的时刻。",
      ],
      [
        "Time five more leftward crossings. Divide the elapsed time by five to find T.",
        "再数五次，记下最后一次向左经过最低点的时刻。用这段时间除以五，求出 T。",
      ],
      [
        "Repeat at 1.00 m and 1.50 m. Record L, T and T² for each trial.",
        "将摆长改为 1.00 m 和 1.50 m 重复实验，逐次记录 L、T 和 T²。",
      ],
    ],
    analysis: [
      "Plot T² from your simulated timings against L on a worksheet. Use the slope to estimate g. How close is the intercept to zero?",
      "将模拟计时得到的周期平方，在记录纸上以 L 为横轴、T² 为纵轴作图。由斜率估算 g，观察纵截距与零相差多少。",
    ],
    error: [
      "A missed crossing changes the cycle count. Use slow playback near the centre and time several cycles to reduce the effect of timing resolution.",
      "漏数过零点会改变周期计数。经过最低点时放慢播放速度，测量多个周期以减小计时分辨率的影响。",
    ],
    safety: [
      "On a real stand, secure the clamp and keep the swing path clear.",
      "实物实验中要固定支架和夹具，摆动区域内不要站人或放置物品。",
    ],
    exercise: [
      "Predict the period for twice the length. Test whether doubling the mass has the same effect.",
      "预测摆长变为两倍时的周期，再检验将摆球质量变为两倍是否有同样的效果。",
    ],
    advanced: [
      "The model uses sin θ for the restoring term. At 60°, compare the period timed in the simulation with the small-angle estimate. The displayed reference period assumes zero damping even when damping is enabled.",
      "模型的回复项包含 sin θ。将释放角设为 60°，比较模拟计时得到的周期与小角度估算值。即使启用阻尼，显示的参考周期仍按无阻尼模型计算。",
    ],
    reference:
      "https://openstax.org/books/university-physics-volume-1/pages/15-4-pendulums",
  },
  fall: {
    assumptions: [
      "Uniform g, still air and a constant drag coefficient. The final sample is at ground level, just before any contact force acts.",
      "重力场均匀，空气静止，阻力系数固定。末次采样位于地面，记录接触力作用前的运动状态。",
    ],
    check: [
      "From rest at 30 m in a vacuum, after 2 s the downward displacement is ½ × 9.81 × 2² = 19.62 m.",
      "真空中从 30 m 高处静止释放，2 s 后向下位移为 ½ × 9.81 × 2² = 19.62 m。",
    ],
    objective: [
      "Test whether mass affects vertical acceleration in a vacuum, then investigate air resistance.",
      "检验真空中自由落体（free fall）的加速度是否与质量有关，再探究空气阻力的影响。",
    ],
    apparatus: [
      "Falling body, height scale, timer and motion readouts.",
      "下落物体、高度标尺、计时器和运动读数。",
    ],
    theory: [
      "Displacement s is the signed change in position from release. Take down as positive. With uniform gravity and no drag, weight mg is the only force, so acceleration is constant.",
      "位移（displacement）s 是相对释放点的位置变化，向下为正。重力场均匀且无阻力时，物体只受重力 mg，加速度恒定。",
    ],
    formula: "s = v₀t + ½gt²     •     v = v₀ + gt",
    variables: [
      "Vary mass and measure acceleration. Hold height, initial velocity, gravity and the air settings constant within each comparison.",
      "改变质量，测量加速度。每组比较中保持高度、初速度、重力加速度和空气阻力相关设置不变。",
    ],
    steps: [
      [
        "Choose vacuum. Start from rest at 30 m with mass 0.10 kg and g = 9.81 m/s².",
        "选择真空，设高度为 30 m、初速度为零、质量为 0.10 kg、g 为 9.81 m/s²。",
      ],
      [
        "Run the drop. Near 2 s, pause and note the actual time, displacement, velocity and acceleration.",
        "开始下落，在接近 2 s 时暂停，记录实际时刻、位移、速度和加速度。",
      ],
      [
        "Repeat with 1.00 kg. Compare the velocity–time slopes before impact.",
        "用 1.00 kg 的物体重复实验，比较落地前速度与时间图线的斜率。",
      ],
      [
        "Enable drag with nonzero air density, drag coefficient and area. Repeat both trials at the same settings.",
        "开启空气阻力，将空气密度、阻力系数和迎风面积设为正值。保持这三项相同，重做两次实验。",
      ],
    ],
    analysis: [
      "Calculate 2s/t² for each drop from rest in vacuum. Compare with the measured acceleration. How does the slope change in air?",
      "对每次真空中从静止释放的数据计算 2s/t²，并与加速度读数比较。在空气中速度图线的斜率怎样变化？",
    ],
    error: [
      "A late pause changes the distance. Use the recorded simulation time and exclude ground contact. In a real drop, use a release device to avoid a push.",
      "暂停偏晚会改变位移。用记录的模拟时间计算，排除触地后的数据。实物实验可用释放装置避免手推产生初速度。",
    ],
    safety: [
      "For a real drop use a low height, a soft object and a clear landing area.",
      "实物实验应从低处释放柔软物体，确保落点附近无人。",
    ],
    exercise: [
      "If the release height doubles in vacuum, by what factor does the fall time from rest change?",
      "真空中从静止释放，若高度变为两倍，下落时间会变为原来的几倍？",
    ],
    advanced: [
      "The vacuum equations above exclude drag. In still air the signed drag is −½ρCᴅA v|v|. Find the downward speed at which the resultant force vanishes. Would this height allow the body to approach it?",
      "上式只适用于真空模型。静止空气中的有向阻力为 −½ρCᴅA v|v|。求合力为零时的向下速度，并判断当前高度是否足以让物体接近该速度。",
    ],
    reference:
      "https://openstax.org/books/university-physics-volume-1/pages/3-5-free-fall",
  },
  spring: {
    assumptions: [
      "Massless spring, no damping. The linear model stops at the 0.4 m limit.",
      "忽略弹簧质量和阻尼。模型不外推至 0.4 m 弹性限度之外。",
    ],
    check: [
      "With g = 10 m/s², 0.2 kg and k = 100 N/m, equilibrium extension is 2/100 = 0.02 m.",
      "取 g = 10 m/s²，质量 0.2 kg，k = 100 N/m，平衡伸长为 2/100 = 0.02 m。",
    ],
    objective: [
      "Estimate the spring constant from the relationship between load and equilibrium extension.",
      "利用载荷与平衡伸长量的关系估算弹簧的劲度系数（spring constant）。",
    ],
    apparatus: [
      "Vertical spring, fixed support, masses and length scale.",
      "竖直弹簧、固定支架、砝码和长度标尺。",
    ],
    theory: [
      "Extension x is the increase from the natural length. In the linear range the restoring force opposes the extension. At equilibrium the upward spring force balances the weight.",
      "伸长量（extension）x 是相对原长增加的长度。在线性范围内，弹簧回复力与伸长方向相反。平衡时，向上的弹力与重力大小相等。",
    ],
    formula: "|F| = kx     •     mg = kxₑ     •     E = ½kx²",
    variables: [
      "Vary the load mg and measure equilibrium extension xₑ. Use the same spring, gravity and starting position.",
      "改变载荷 mg，测量平衡伸长量 xₑ。保持弹簧、重力加速度和起始位置不变。",
    ],
    steps: [
      [
        "Select 60 Hz sampling. Set k = 100 N/m, g = 9.81 m/s² and mass = 0.10 kg.",
        "选择 60 Hz 采样，设 k 为 100 N/m，g 为 9.81 m/s²，质量为 0.10 kg。",
      ],
      [
        "Release from rest at the natural length. Find the greatest extension during the first oscillation.",
        "从原长位置静止释放，找出第一次振动中的最大伸长量。",
      ],
      [
        "Take the midpoint of the minimum and maximum extensions. Compare it with the equilibrium reading.",
        "取最小与最大伸长量的平均值，与平衡伸长量读数比较。",
      ],
      [
        "Repeat with 0.20 kg and 0.30 kg. Record the weight and midpoint in each trial.",
        "改用 0.20 kg 和 0.30 kg 重复实验，分别记录重力及伸长量的中间值。",
      ],
    ],
    analysis: [
      "Plot weight vertically against equilibrium extension in metres. Compare the slope in N/m with the chosen k.",
      "以平衡伸长量（m）为横轴、重力（N）为纵轴作图，比较斜率（N/m）与设定的 k。",
    ],
    error: [
      "Sparse samples can miss the turning point. Inspect multiple peaks on the 60 Hz trace. In a real static test, wait for motion to settle and read at eye level.",
      "采样太稀会漏掉转折点。用 60 Hz 采样，检查多个波峰。实物静态实验应等振动停止后平视读数。",
    ],
    safety: [
      "Secure real masses and protect your eyes. The simulation stops before crossing its 0.40 m limit. Check the actual rating of a real spring.",
      "固定好砝码并佩戴护目镜。若预计超过限值，模拟会在伸长 0.40 m 时停止。实物实验应核对所用弹簧的实际限值。",
    ],
    exercise: [
      "What happens to the equilibrium extension if k and the mass both double?",
      "若劲度系数和质量都变为两倍，平衡伸长量会怎样变化？",
    ],
    advanced: [
      "This ideal oscillator has no damping. At the lower turning point all the lost gravitational potential energy is stored in the spring. Use energy conservation to predict the maximum extension.",
      "该理想振子没有阻尼。在最低点，减少的重力势能全部转化为弹性势能。用能量守恒预测最大伸长量。",
    ],
    reference:
      "https://openstax.org/books/university-physics-volume-1/pages/15-1-simple-harmonic-motion",
  },
  lever: {
    assumptions: [
      "A massless beam is held horizontal. Reported torque excludes the couple that prevents rotation.",
      "无质量杆被约束于水平位置，所示合力矩不计阻止旋转的约束力偶。",
    ],
    check: [
      "Two 1 kg loads, each 0.6 m from the pivot on opposite sides, give opposing moments of 5.886 N·m at g = 9.81 m/s².",
      "支点两侧各距 0.6 m 放 1 kg，取 g = 9.81 m/s²，两侧力矩均为 5.886 N·m，方向相反。",
    ],
    objective: [
      "Find where to place two unequal masses to balance a horizontal lever.",
      "探究如何放置两个质量不同的砝码，使水平杠杆（lever）平衡。",
    ],
    apparatus: [
      "Graduated light beam, movable pivot and two masses.",
      "带刻度的轻杆、可移动支点和两个砝码。",
    ],
    theory: [
      "The moment of a force about a pivot measures its turning effect. Its magnitude is the force times the perpendicular distance d from the pivot to its line of action. Count anticlockwise moments as positive.",
      "力矩（moment）描述力使物体绕支点转动的作用。其大小等于力乘以力臂 d，即支点到力的作用线的垂直距离。逆时针力矩取正。",
    ],
    formula: "|τ| = Fd     •     Στ = 0     •     ΣF = 0",
    variables: [
      "Vary the second mass position and measure the net moment of the loads. Fix the pivot, both masses, gravity and the first position.",
      "改变第二个砝码的位置，测量两个载荷的合力矩。保持支点、两个砝码的质量、重力加速度和第一个砝码的位置不变。",
    ],
    steps: [
      [
        "Place the pivot at 1.00 m. Put 1.00 kg at the 0.40 m mark.",
        "将支点放在 1.00 m 处，把 1.00 kg 的砝码放在 0.40 m 处。",
      ],
      [
        "Put 2.00 kg at 1.50 m. Record both moments and their signed sum.",
        "将 2.00 kg 的砝码放在 1.50 m 处，记录两个力矩及其代数和。",
      ],
      [
        "Predict which way to move the second mass. Adjust its position until the load moments cancel.",
        "预测第二个砝码应向哪边移动，再调整位置，直至两个力矩抵消。",
      ],
      [
        "Note both distances from the pivot. Move the pivot to 0.80 m and find a new balance point.",
        "记下两个力臂，将支点移至 0.80 m 处，再找出新的平衡位置。",
      ],
    ],
    analysis: [
      "At each balance point compare m₁d₁ and m₂d₂. Check the upward support force against the total weight.",
      "在每个平衡位置比较 m₁d₁ 和 m₂d₂，再将向上的支撑力与总重力比较。",
    ],
    error: [
      "Using the scale origin as the pivot biases both distances. Subtract the pivot reading first. In a real test, balance the bare beam before adding masses.",
      "把刻度零点当作支点会导致力臂测量偏差。先减去支点读数再取绝对值。实物实验应先调平空杆，再加砝码。",
    ],
    safety: [
      "Keep hands away from the pivot and use stops to prevent real masses sliding off.",
      "双手远离支点，实物实验应使用限位装置防止砝码滑落。",
    ],
    exercise: [
      "Can two downward loads on the same side of the pivot balance each other? Explain using signs.",
      "支点同一侧的两个向下载荷能互相平衡吗？试用力矩的正负号解释。",
    ],
    advanced: [
      "This static model holds the massless beam horizontal. If the load moment is nonzero, a holding couple must oppose it. Predict how a uniform beam with mass would change the balance.",
      "静态模型将质量忽略不计的杆保持水平。载荷的合力矩非零时，需要额外的反向力偶维持水平。预测若杆具有质量且均匀分布，平衡条件将怎样变化。",
    ],
    reference:
      "https://openstax.org/books/university-physics-volume-1/pages/12-1-conditions-for-static-equilibrium",
  },
  ohm: {
    assumptions: [
      "Ideal meters and voltage source. The resistance is independent of temperature.",
      "理想仪表和电源，电阻不随温度变化。",
    ],
    check: [
      "At 6 V and 3 Ω with a closed switch, I = 6/3 = 2 A and P = 12 W.",
      "闭合开关，取 6 V 和 3 Ω，I = 6/3 = 2 A，P = 12 W。",
    ],
    objective: [
      "Use an I–V graph to determine the resistance of an ohmic conductor.",
      "用电流与电压关系图求出欧姆导体（ohmic conductor）的电阻。",
    ],
    apparatus: [
      "Adjustable DC supply, resistor, switch, series ammeter and parallel voltmeter.",
      "可调直流电源、电阻器、开关、串联电流表和并联电压表。",
    ],
    theory: [
      "Current I is charge flowing per second. Potential difference V is energy transferred per unit charge. For an ohmic resistor at fixed temperature, V is proportional to I.",
      "电流（current）I 是单位时间内通过的电荷量。电势差（potential difference）V 是单位电荷转移的能量。温度恒定时，欧姆电阻两端的电压与电流成正比。",
    ],
    formula: "V = IR     •     P = VI",
    variables: [
      "Vary the supply voltage and measure current I and resistor voltage V. Keep the same resistance and close the switch for every reading.",
      "改变电源电压，测量电流 I 和电阻器两端的电压 V。保持电阻值相同，每次读数时闭合开关。",
    ],
    steps: [
      [
        "With the switch open, set R to 3 Ω and the supply to 2 V. Check the current.",
        "断开开关，将电阻设为 3 Ω，电源电压设为 2 V，观察电流。",
      ],
      [
        "Close the switch. Record the voltage across the resistor and the current through it.",
        "闭合开关，记录电阻器两端的电压和通过它的电流。",
      ],
      [
        "Repeat at 4 V and 6 V. Record each pair before changing the supply.",
        "将电源电压依次调为 4 V 和 6 V，每次调整前记下这组电压和电流。",
      ],
      [
        "Set R to 6 Ω. Collect a second set of readings at the same voltages.",
        "改用 6 Ω 的电阻，在相同电压下记录第二组数据。",
      ],
    ],
    analysis: [
      "Plot I vertically against V for each resistor. Find ΔI/ΔV using widely separated points. Take its reciprocal and compare with R.",
      "对每个电阻器，以 V 为横轴、I 为纵轴作图。选相距较远的两点求 ΔI/ΔV，取其倒数并与 R 比较。",
    ],
    error: [
      "Rounding affects small readings most in relative terms. Use several points. Real resistors can heat up, so open the switch between readings to reduce temperature changes.",
      "小读数受舍入影响时相对误差较大，应多取几个数据点。实际电阻器可能发热，读数间隔应断开开关以减小温度变化。",
    ],
    safety: [
      "Use these values in simulation only. A real 3 Ω resistor at 6 V dissipates 12 W. Use a current-limited source and suitably rated components. Never place an ammeter across the supply.",
      "这些参数仅供模拟。实际 3 Ω 电阻器在 6 V 下会消耗 12 W 功率。实物实验须用限流电源及额定功率合适的元件，切勿将电流表直接并联在电源两端。",
    ],
    exercise: [
      "Predict the current when both the supply voltage and resistance double. Test your prediction.",
      "预测电源电压和电阻同时变为两倍时的电流，再检验你的预测。",
    ],
    advanced: [
      "An ideal ammeter has zero resistance and an ideal voltmeter has infinite resistance. How would a nonzero series meter resistance affect current at a fixed supply voltage?",
      "理想电流表的内阻为零，理想电压表的内阻为无穷大。若串联电流表的内阻不为零，在电源电压一定时，电流会怎样变化？",
    ],
    reference:
      "https://openstax.org/books/university-physics-volume-2/pages/9-4-ohms-law",
  },
};

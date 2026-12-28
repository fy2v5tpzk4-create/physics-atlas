import type { Lesson } from "../../education";
const source = "https://openstax.org/books/university-physics-volume-1/pages/";
export const lessons = {
  wave: {
    objective: [
      "Distinguish particle velocity from the speed of a wave.",
      "区分质点速度与波速（wave speed）。",
    ],
    apparatus: [
      "Variable oscillator, medium, ruler and displacement probe.",
      "可调振源、介质、标尺和位移探头。",
    ],
    theory: [
      "Wavelength is the distance along the direction of travel between adjacent points in phase at the same instant. A crest travels one wavelength per period T. Transverse displacement is perpendicular to travel. Longitudinal displacement is parallel to it.",
      "波长是同一时刻沿传播方向相邻两个同相位点之间的距离。经过周期 T，波峰前进一个波长。横波的质点位移与传播方向垂直，纵波则平行。",
    ],
    formula: "v = fλ    T = 1/f    ξ(x,t) = A cos[2π(ft − x/λ)]",
    assumptions: [
      "Uniform, lossless travelling wave. Selecting f and λ sets the wave speed in the medium. The probe follows the particle whose equilibrium position is x. The blue curve magnifies displacement in both views.",
      "假定匀质无损介质中的行波。选择 f 与 λ 即设定介质波速。探头跟踪平衡位置为 x 的质点。两种视图中的蓝线均放大表示位移。",
    ],
    variables: [
      "Vary f at fixed λ and A. Record wave speed and period.",
      "固定波长和振幅，改变频率，记录波速和周期。",
    ],
    steps: [
      [
        "Choose 1 m wavelength and 2 Hz. Drag the probe to 1 m.",
        "设波长 1 m、频率 2 Hz，将探头移至 1 m。",
      ],
      [
        "Run slowly and time two successive displacement maxima. At a maximum, compare the particle velocity with the wave speed.",
        "低速运行，测量相邻两次位移最大值的时间间隔。位移最大时，比较质点速度与波速。",
      ],
      [
        "Repeat for 1 and 3 Hz. Record each speed before changing frequency.",
        "换成 1 和 3 Hz 重复。每次调频前记录波速。",
      ],
      [
        "Switch to longitudinal motion. Follow a highlighted particle as a compression passes.",
        "切换至纵波，观察密部经过时高亮质点的运动。",
      ],
    ],
    analysis: [
      "Find the slope of speed against frequency. What property has been held fixed?",
      "求波速对频率图线的斜率。实验中哪一个量保持不变？",
    ],
    check: [
      "With λ = 1 m and f = 2 Hz, v = 2 m/s and T = 0.5 s.",
      "λ = 1 m 且 f = 2 Hz 时，波速为 2 m/s，周期为 0.5 s。",
    ],
    error: [
      "Sensor noise is off by default. Sparse sampling shifts apparent peaks. Use 60 Hz and average over several periods.",
      "默认不加测量噪声。稀疏采样会使峰值时刻看似移动。用 60 Hz 采样并对多个周期取平均。",
    ],
    safety: [
      "Keep hands clear of an operating mechanical oscillator.",
      "手部远离运行中的机械振源。",
    ],
    exercise: [
      "Can a particle turn around while the wave continues right?",
      "波向右传播时，质点能否反向运动？",
    ],
    advanced: [
      "Hold v constant by adjusting λ after each frequency change. Test f against 1/λ.",
      "每次调频后调整波长以保持波速不变，研究 f 与 1/λ 的关系。",
    ],
    reference: source + "16-1-traveling-waves",
  },
  interference: {
    objective: [
      "Relate phase difference to constructive and destructive interference.",
      "探究相位差与相长、相消干涉（interference）的关系。",
    ],
    apparatus: [
      "Two synchronized sources A and B, a phase control and a common probe.",
      "同步波源 A、B，相位调节器及共用探头。",
    ],
    theory: [
      "In a linear medium the total displacement is the signed sum of both contributions. Fixed phase difference allows their amplitudes to combine reproducibly.",
      "线性介质中合位移是两列波位移的代数和。保持相位差不变，便可得到稳定的合振幅。",
    ],
    formula: "ξ = ξ₁ + ξ₂    R² = A² + B² + 2AB cos Δφ",
    assumptions: [
      "Co-propagating coherent plane waves with the same polarization, frequency and speed 2 m/s. The three strips show contributions and sum at matching positions. No spreading, loss or source coupling.",
      "同向传播的相干平面波，振动方向及频率相同，波速 2 m/s。三条轨迹对应相同位置的两列分波及合波。忽略扩散、损耗及波源间的耦合。",
    ],
    variables: [
      "Change the phase lead of B and record resultant amplitude R at fixed amplitudes and frequency.",
      "固定各波振幅和频率，改变 B 的超前相位，记录合振幅 R。",
    ],
    steps: [
      [
        "Set both amplitudes to 0.03 m. Start in phase and record R.",
        "两列波振幅均设为 0.03 m。从同相开始，记录 R。",
      ],
      [
        "Run and read the three displacements at one instant.",
        "运行并读取同一时刻的三个瞬时位移。",
      ],
      [
        "Record R every 45° through a complete phase cycle.",
        "每隔 45° 记录一次 R，覆盖一个完整相位周期。",
      ],
      [
        "Repeat near 180° with B reduced to 0.02 m.",
        "把 B 的振幅减至 0.02 m，在 180° 附近重复。",
      ],
    ],
    check: [
      "A = B = 0.03 m gives R = 0.06 m at 0°, and zero at 180°. At 90°, R ≈ 0.04243 m.",
      "A = B = 0.03 m 时，同相合振幅为 0.06 m，反相为零。相差 90° 时约为 0.04243 m。",
    ],
    analysis: [
      "Explain why one zero reading of instantaneous displacement cannot establish complete cancellation.",
      "为什么某一时刻合位移为零不足以证明完全相消？",
    ],
    error: [
      "Random noise is off by default. Phase settings have 5° increments. Near a minimum compare the calculated amplitude with a full cycle of samples.",
      "默认不加随机噪声。相位调节步长为 5°。在极小值附近，将计算振幅与整个周期的采样对照。",
    ],
    safety: [
      "Keep physical sound sources at a comfortable level.",
      "实物声源的音量应保持在舒适范围内。",
    ],
    exercise: [
      "What is the smallest possible R when A and B differ?",
      "当 A 和 B 不相等，最小的合振幅是多少？",
    ],
    advanced: [
      "Plot R² against cos Δφ from exported data. Predict the slope.",
      "用导出数据绘制 R² 对 cos Δφ 的图像，预测斜率。",
    ],
    reference: source + "16-5-interference-of-waves",
  },
  standing: {
    objective: [
      "Map nodes, antinodes and the frequency response of a single string mode.",
      "定位驻波（standing wave）的波节和波腹，研究弦的单个模态的频率响应。",
    ],
    apparatus: [
      "String with fixed left end, selectable right end, distributed driver and displacement sensor.",
      "左端固定、右端可选的弦，分布式驱动器和位移传感器。",
    ],
    theory: [
      "Nodes remain at rest. Antinodes reach the largest amplitudes. Fixed ends are nodes and a free end is an antinode. For mode m the number of half waves q equals m with two fixed ends or m − ½ with a free end.",
      "波节静止，波腹振幅最大。固定端为波节，自由端为波腹。第 m 个模态容纳的半波数 q 在两端固定时为 m，一端自由时为 m − ½。",
    ],
    formula: "λ = 2L/q    f₀ = v/λ    R = D/√[(1 − r²)² + (2ζr)²]    r = f/f₀",
    assumptions: [
      "Linear string, v = 2 m/s. Distributed sinusoidal forcing matches one mode. Only the steady response is shown. D is the static deflection amplitude for the same peak force, ζ = 0.10. Dashed curves magnify the envelope.",
      "线性弦上波速为 2 m/s。正弦分布驱动力只激发所选模态，仅显示稳态响应。D 是同样峰值力产生的静态形变幅值，阻尼比 ζ = 0.10。虚线为放大的包络。",
    ],
    variables: [
      "Sweep drive frequency f. Measure antinode amplitude R with fixed mode, end condition, length and D.",
      "扫描驱动频率 f，记录波腹振幅 R。固定模态、边界、弦长和 D。",
    ],
    steps: [
      [
        "Fix both ends. Set L = 1 m, mode 2, D = 3 mm and drive at 2 Hz.",
        "两端固定，弦长 1 m，模态序号为 2，D = 3 mm，驱动频率为 2 Hz。",
      ],
      [
        "Run and move the probe from 25% to 50%. Compare the traces after each restart.",
        "运行后把探头从 25% 移到 50%，比较每次重启后的曲线。",
      ],
      [
        "Record R at several frequencies around 2 Hz. Locate the peak.",
        "在 2 Hz 附近选择多个频率记录 R，寻找峰值。",
      ],
      [
        "Free the right end and repeat for the same mode number.",
        "释放右端，保持模态序号重复实验。",
      ],
    ],
    check: [
      "With both ends fixed, m = 2 and L = 1 m, λ = 1 m and f₀ = 2 Hz. At f = f₀, D = 3 mm gives R = 15 mm.",
      "两端固定、m = 2、L = 1 m 时，λ = 1 m，f₀ = 2 Hz。驱动频率为 f₀ 且 D = 3 mm 时，波腹振幅为 15 mm。",
    ],
    analysis: [
      "Compare the natural frequency and the peak frequency. Describe how the end condition changes the nodes.",
      "比较固有频率与响应峰值频率，说明边界变化如何影响波节。",
    ],
    error: [
      "The model omits transient decay. Noise is off by default. Use 60 Hz sampling for faster modes and small frequency steps near the peak.",
      "模型忽略暂态衰减，默认不加测量噪声。高频时宜用 60 Hz 采样，在峰值附近细调频率。",
    ],
    safety: [
      "Secure the supports and avoid over-tensioning a real string.",
      "固定好支架，避免实物琴弦张力过大。",
    ],
    exercise: [
      "How many nodes does mode 3 have with one end free?",
      "一端自由时，第 3 模态有多少个波节？",
    ],
    advanced: [
      "The peak occurs at f₀√(1 − 2ζ²). Derive it by minimizing the squared denominator.",
      "将分母平方最小化，推导峰值频率 f₀√(1 − 2ζ²)。",
    ],
    reference: source + "16-6-standing-waves-and-resonance",
  },
  diffraction: {
    objective: [
      "Measure the width of a single-slit diffraction maximum.",
      "测量单缝衍射（diffraction）中央亮纹宽度。",
    ],
    apparatus: [
      "Monochromatic source, slit, distant screen and movable detector.",
      "单色光源、狭缝、远处光屏和可移动探测器。",
    ],
    theory: [
      "Light from different parts of a slit adds with different phases. For slit width a the first minimum satisfies a sin θ = λ. At screen distance L, detector offset x = L tan θ.",
      "狭缝不同位置发出的光以不同相位叠加。缝宽为 a 时第一级暗纹满足 a sin θ = λ。屏距为 L 时，探测器偏移量 x = L tan θ。",
    ],
    formula: "β = πa sin θ/λ    I/I₀ = (sin β/β)²    W = 2L tan[asin(λ/a)]",
    assumptions: [
      "Scalar far-field model, uniform illumination at normal incidence and a long slit. Intensity is normalized to the central value in each trial. Illustrative screen colour and brightness are for visibility. The blue curve gives the ratio.",
      "标量远场模型，均匀光垂直照射长狭缝。每次实验以各自中央光强归一化。屏幕示意色与亮度便于观察，蓝线表示定量强度比。",
    ],
    variables: [
      "Sweep detector offset at fixed λ, a and L. Then vary a to study central width W.",
      "固定波长、缝宽、屏距，扫描探测器位置。再改变缝宽，研究中央亮纹宽度 W。",
    ],
    steps: [
      [
        "Set 500 nm, 0.1 mm and 1 m. Record the central intensity.",
        "设波长 500 nm、缝宽 0.1 mm、屏距 1 m。记录中央光强。",
      ],
      [
        "Move the detector in small steps to locate the first minimum on each side.",
        "小步移动探测器，找到两侧第一级暗纹。",
      ],
      [
        "Plot intensity against offset and measure the separation of the minima.",
        "绘制相对光强与偏移量关系图，测出两条暗纹的间距。",
      ],
      [
        "Halve the slit width and repeat at the same screen distance.",
        "将缝宽减半，保持屏距不变，重复实验。",
      ],
    ],
    check: [
      "At λ = 500 nm, a = 0.1 mm and L = 1 m, sin θ₁ = 0.005. The first minima are near ±5 mm and W ≈ 10 mm.",
      "当 λ = 500 nm、a = 0.1 mm、L = 1 m，sin θ₁ = 0.005。第一级暗纹约在 ±5 mm，中央亮纹宽度约为 10 mm。",
    ],
    analysis: [
      "Compare your measured W with the small-angle prediction 2Lλ/a. Why is the centre a maximum despite β = 0?",
      "将测得的 W 与小角近似 2Lλ/a 对照。为什么 β = 0 处仍为极大值？",
    ],
    error: [
      "Detector noise is off by default. A 0.1 mm step can miss a true zero. The far-field approximation omits near-field structure.",
      "默认不加探测器噪声。0.1 mm 的步长可能错过光强零点。远场近似忽略近场结构。",
    ],
    safety: [
      "Never look into a beam or its reflection. Use supervised low-power equipment.",
      "切勿直视光束及反射光。实物实验须在指导下使用低功率设备。",
    ],
    exercise: [
      "If λ increases by 20%, what change in a keeps W fixed?",
      "若波长增加 20%，缝宽怎样调整才能保持 W 不变？",
    ],
    advanced: [
      "Evaluate a²/(λL) in SI units. Its maximum here is 0.05, supporting the far-field approximation.",
      "用 SI 单位计算 a²/(λL)，本实验范围内最大为 0.05，符合远场近似条件。",
    ],
    reference:
      "https://openstax.org/books/university-physics-volume-3/pages/4-2-intensity-in-single-slit-diffraction",
  },
  doppler: {
    objective: [
      "Distinguish the effects of source and observer motion on received frequency.",
      "区分声源和观察者运动对接收频率的影响，研究多普勒效应（Doppler effect）。",
    ],
    apparatus: [
      "Moving infrasound source, moving receiver, wavefront display and normalized signal probe.",
      "运动次声源、移动接收器、波前显示器和归一化信号探头。",
    ],
    theory: [
      "A moving source changes the crest spacing. A moving observer changes the rate of meeting crests. Define n = +1 if the observer is right of the source, −1 if left. Velocities are relative to still air.",
      "移动声源改变波峰间距，观察者的运动改变遇到波峰的速率。观察者在声源右侧时 n = +1，左侧时 n = −1。速度均相对静止空气。",
    ],
    formula: "λ = (c − n vₛ)/f    f′ = (c − n vₒ)/λ",
    assumptions: [
      "Still air, c = 340 m/s, collinear subsonic motion. Emission began before t = 0. The view follows the source. Arrows at the edge indicate an off-screen observer. At coincidence the side-dependent frequency and wavelength are undefined.",
      "空气静止，声速 340 m/s，两者沿同一直线亚声速运动。计时前已发声。视图跟随声源，边缘箭头表示观察者已移出视野。重合瞬间不定义接收侧频率与波长。",
    ],
    variables: [
      "Vary the signed source velocity at fixed f and observer velocity. Record the frequency while the observer is to the right of the source.",
      "固定发射频率和观察者速度，改变声源速度的大小或方向，在观察者位于声源右侧时记录接收频率。",
    ],
    steps: [
      [
        "Set f = 1.5 Hz, initial separation 340 m and both velocities to zero.",
        "设发射频率为 1.5 Hz、初始间距为 340 m，两者均静止。",
      ],
      [
        "Set source velocity to +40 m/s. Compare crest spacing ahead and behind.",
        "将声源速度设为 +40 m/s，观察前后波峰间距。",
      ],
      [
        "Run beyond 8.5 s. Compare received periods before and after passing.",
        "运行超过 8.5 s，比较相遇前后接收信号的周期。",
      ],
      [
        "Match the observer velocity to the source velocity. Repeat the measurement.",
        "使观察者速度与声源速度相同，重新测量。",
      ],
    ],
    check: [
      "At +40 m/s toward a stationary listener, f′ = 1.5 × 340/300 = 1.7 Hz. After passing, f′ = 1.5 × 340/380 ≈ 1.342 Hz.",
      "声源以 +40 m/s 接近静止观察者时，f′ = 1.5 × 340/300 = 1.7 Hz。经过后 f′ = 1.5 × 340/380 ≈ 1.342 Hz。",
    ],
    analysis: [
      "Find period from several peak intervals on each side separately. Compare the reciprocal with f′.",
      "分别测量相遇前后多个波峰间隔，求平均周期，将倒数与 f′ 对照。",
    ],
    error: [
      "The model omits attenuation and wind. Noise is off by default. Sampling can miss a crest or exact coincidence. Use 60 Hz to reduce timing error.",
      "模型忽略衰减和风，默认不加测量噪声。采样可能错过波峰或重合时刻。用 60 Hz 采样减小计时误差。",
    ],
    safety: [
      "Use simulations for moving sound sources. Stay clear of traffic.",
      "使用模拟研究运动声源，远离车流。",
    ],
    exercise: [
      "Does moving the listener toward the source by 40 m/s produce the same shift as moving the source?",
      "观察者以 40 m/s 接近静止声源与声源以同速接近观察者时，频移相同吗？",
    ],
    advanced: [
      "The normalized signal uses the retarded time t − |xₒ − xₛ|/(c − n vₛ). Differentiate this time on either side to recover the frequency ratio.",
      "归一化信号使用延迟时间 t − |xₒ − xₛ|/(c − n vₛ)。分别在相遇前后对时间求导，验证频率比。",
    ],
    reference: source + "17-7-the-doppler-effect",
  },
} satisfies Record<string, Lesson>;

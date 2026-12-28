import type { Lesson } from "../../education";

const base = "https://openstax.org/books/university-physics-volume-2/pages/";
const electricalSafety = [
  "Use a supervised low-voltage, current-limited source. Check power ratings before connecting a real load.",
  "实物实验须由教师指导，使用低压限流电源。接通电路前检查元件额定功率。",
] as const;
const magnetSafety = [
  "Keep strong magnets away from medical implants and electronics. Secure the apparatus and protect fingers from pinch points.",
  "强磁体应远离植入式医疗器械和电子设备。固定器材，避免夹伤。",
] as const;
export const lessons = {
  power: {
    objective: [
      "Find the load that receives the most power from a source with internal resistance.",
      "求有内阻的电源向负载输出最大功率时的条件。",
    ],
    apparatus: [
      "DC source of emf ℰ with series resistance r, adjustable load R, voltmeter, ammeter and energy meter.",
      "电动势为 ℰ、内阻为 r 的直流电源，可调负载 R、电压表、电流表与电能表。",
    ],
    theory: [
      "Power is the rate of energy transfer. Terminal voltage V is smaller than ℰ because current also heats r. The load receives only part of the source power ℰI.",
      "电功率（power）表示能量转移的快慢。内阻发热消耗部分能量，端电压 V 小于电动势 ℰ。负载仅得到总功率 ℰI 的一部分。",
    ],
    formula:
      "I = ℰ/(R + r)   •   V = IR   •   P = VI = I²R = V²/R   •   E = Pt",
    assumptions: [
      "Fixed DC emf and ohmic resistances. No temperature feedback or meter loading. An edit begins a fresh energy count.",
      "电源电动势恒定，负载和内阻为恒定欧姆电阻，不考虑温升反馈与仪表分流。修改参数重新累计电能。",
    ],
    variables: [
      "Vary R while keeping ℰ and r fixed. Compare power and efficiency.",
      "只改变 R，保持 ℰ 与 r 不变。比较输出功率和效率。",
    ],
    steps: [
      [
        "Set ℰ to 6 V and r to 3 Ω. Predict the current for R = 3 Ω.",
        "设 ℰ = 6 V、r = 3 Ω，预测 R = 3 Ω 时的电流。",
      ],
      [
        "Set R to 1, 2, 3, 4, 6 and 9 Ω in turn. Record each reading.",
        "依次调节 R 至 1、2、3、4、6、9 Ω，每次记录读数。",
      ],
      [
        "Plot load power against R. Identify the peak and inspect the efficiency there.",
        "绘制负载功率与 R 的关系图，找出峰值并检查此时的效率。",
      ],
      [
        "At the peak run the clock. Measure the slope of the load energy versus time graph.",
        "在峰值条件下运行，测量负载电能随时间图线的斜率。",
      ],
    ],
    analysis: [
      "Compare the energy slope with VI. Why can efficiency rise as useful power falls?",
      "比较电能图线斜率和 VI。为什么效率上升时有用功率可能下降？",
    ],
    check: [
      "At ℰ = 6 V and R = r = 3 Ω, I = 1 A and V = 3 V. The load receives 3 W, or 30 J in 10 s. Efficiency is 50%.",
      "设 ℰ = 6 V，R = r = 3 Ω，则 I = 1 A，V = 3 V。负载功率 3 W，10 s 消耗 30 J，效率 50%。",
    ],
    error: [
      "Exact constant-power model with display rounding and no added noise by default. Real batteries warm up. Use short runs and monitor their voltage.",
      "恒功率解析模型只存在数值及显示舍入，默认未添加噪声。真实电池会升温，可缩短测量时间并监测电压。",
    ],
    safety: electricalSafety,
    exercise: [
      "Find two different loads with equal power at r = 3 Ω.",
      "内阻为 3 Ω 时，找出输出功率相同的两个不同负载。",
    ],
    advanced: [
      "Differentiate ℰ²R/(R + r)² with respect to R. Explain the sign change at R = r.",
      "对 ℰ²R/(R + r)² 关于 R 求导。解释导数在 R = r 两侧的符号变化。",
    ],
    reference: base + "9-5-electrical-energy-and-power",
  },
  rc: {
    objective: [
      "Measure the time constant of a resistor–capacitor circuit during charging and discharging.",
      "测量电阻电容电路充电与放电时的时间常数（time constant）。",
    ],
    apparatus: [
      "Changeover switch, DC source U, resistor R, capacitor C, current and voltage sensors.",
      "转换开关、直流电源 U、电阻 R、电容器 C、电流及电压传感器。",
    ],
    theory: [
      "Charge Q = CV. Charging reduces the voltage across R as the capacitor fills. During discharge the voltage falls exponentially. Positive current enters the upper plate.",
      "电荷量 Q = CV。充电时电容器电压逐渐上升，电阻电压逐渐下降。放电时电容器电压指数衰减。流入上极板为正电流。",
    ],
    formula:
      "τ = RC   •   Vcharge = U(1 − exp(−t/τ))   •   Vdischarge = U exp(−t/τ)",
    assumptions: [
      "Ideal DC components without leakage. Switching resets time. Charging starts at zero. Discharge starts with a separate precharge to U, then the source is disconnected.",
      "理想直流元件，无漏电。切换模式重新计时，充电从零开始；放电从已预充至 U 并断开电源的状态开始。",
    ],
    variables: [
      "Change R, measure τ and hold C and U constant.",
      "改变 R，测量 τ，保持 C 与 U 不变。",
    ],
    steps: [
      [
        "Choose 1 kΩ, 1 mF and 6 V. Select charge.",
        "设置 1 kΩ、1 mF、6 V，选择充电。",
      ],
      [
        "Run for at least five time constants. Find the first sample near 0.632 U.",
        "运行至少五个时间常数，找出首次接近 0.632 U 的样本。",
      ],
      [
        "Switch to discharge. Repeat for 0.368 U and check the sign of the current.",
        "切换至放电，测量降至 0.368 U 的时间，检查电流符号。",
      ],
      [
        "Double R, repeat, and record the times and voltages. Compare curves in exported data.",
        "将 R 加倍，重复操作，记录时间和电压，用导出数据比较曲线。",
      ],
    ],
    analysis: [
      "Do the two threshold times agree? Compare the source work with stored energy and resistor heat.",
      "两种方式得到的时间常数是否一致？比较电源做功、储存电能及电阻放热。",
    ],
    check: [
      "For 1 kΩ and 1 mF, τ = 1 s. At t = τ with U = 6 V, discharge gives 6/e ≈ 2.207 V and charging gives 3.793 V.",
      "取 1 kΩ 和 1 mF，τ = 1 s。取 U = 6 V，在 t = τ 时放电电压为 6/e ≈ 2.207 V，充电电压为 3.793 V。",
    ],
    error: [
      "No synthetic noise by default. The exponential solution is evaluated at sample times. Faster sampling narrows the interval containing a crossing. A real meter can discharge the capacitor.",
      "指数解析式按采样时刻计算，默认无人工噪声。提高采样频率可缩小阈值所在区间。真实电压表会给电容器增加放电通路。",
    ],
    safety: [
      "Check capacitor polarity and voltage rating. Under supervision discharge through a suitable resistor before handling.",
      "检查电容器极性和耐压，在教师指导下通过合适的电阻放电后再接触。",
    ],
    exercise: [
      "Find two other settings giving τ = 2 s.",
      "另找两组设置使 τ = 2 s。",
    ],
    advanced: [
      "For discharge, plot ln(V/U) against t externally. Relate the slope to RC.",
      "将放电数据导出，绘制 ln(V/U) 对 t 图，说明斜率和 RC 的关系。",
    ],
    reference: base + "10-5-rc-circuits",
  },
  magnet: {
    objective: [
      "Compare a bar magnet’s exterior field with the circular field of a long straight wire.",
      "对比条形磁铁的外部磁场与长直载流导线周围的环形磁场。",
    ],
    apparatus: [
      "Bar magnet or wire normal to the page, movable compass and two-axis field probe.",
      "条形磁铁或垂直纸面的导线，可移动磁针和双轴磁场探针。",
    ],
    theory: [
      "The red compass end points along B. The angle is measured anticlockwise from +x. The wire field follows the right-hand rule. A dot means current toward you and a cross means away.",
      "磁针红端指向磁场 B 的方向。角度自 +x 轴逆时针量起。导线磁场遵循右手定则，点表示电流朝向你，叉表示远离你。",
    ],
    formula: "Bwire = μ₀I/(2πρ)    •    Bbar = μ₀q/(4π) [rN/|rN|³ − rS/|rS|³]",
    assumptions: [
      "One source at a time. Ignore Earth’s field. Wire is infinitely long. Bar uses equivalent poles 8 cm apart with q = moment / 0.08 m. The vectors rN and rS point from each pole to the exterior probe. Line spacing is schematic.",
      "每次只选一种场源，忽略地磁。导线无限长。磁棒采用相距 8 cm 的等效磁极模型，q = 磁矩除以 0.08 m。向量 rN、rS 从各磁极指向外部探针。线条间距仅作示意。",
    ],
    variables: [
      "Scan probe x at a fixed y. With the wire selected vary current I at fixed radius ρ.",
      "固定 y 扫描探针横坐标 x。使用导线时，保持半径 ρ 不变并改变电流 I。",
    ],
    steps: [
      [
        "Use the bar, x = 0 and y = 3 cm. Note the direction of the red tip.",
        "选择磁棒，设 x = 0、y = 3 cm，观察红端方向。",
      ],
      [
        "Drag across the bar and record equal positive and negative x values. Plot field magnitude against x.",
        "水平拖动磁针，在正负对称位置记录数据，绘制磁场大小与 x 的关系图。",
      ],
      [
        "Use the wire. Set x = 0 and y = 3 cm and vary current. Record each value.",
        "切换至导线，设 x = 0、y = 3 cm，改变电流并逐次记录。",
      ],
      [
        "Reverse the polarity and check the compass. Compare the magnitudes before and after.",
        "反向后检查磁针方向，比较反向前后的磁场大小。",
      ],
    ],
    analysis: [
      "Which field components change sign under reflection across x = 0?",
      "关于 x = 0 镜像对称的位置上，哪些磁场分量会变号？",
    ],
    check: [
      "At 3 A out of the page and x = 0, y = 3 cm, B = 2 × 10⁻⁷ × 3/0.03 T = 20 µT to the left.",
      "3 A 电流垂直纸面向外，x = 0、y = 3 cm 时，B = 2 × 10⁻⁷ × 3/0.03 T = 20 µT，方向向左。",
    ],
    error: [
      "Probe values use the field formula directly without noise by default. Finite steps affect only the drawn bar field lines. In practice remove nearby steel and measure the background field.",
      "探针读数由场公式直接算出，默认未添加噪声。有限步长只影响磁棒场线绘制。实物实验要移开附近钢铁并测量背景磁场。",
    ],
    safety: magnetSafety,
    exercise: [
      "At x = 0, what happens when you double y for each source?",
      "在 x = 0 处，将 y 加倍，两种场源的磁场各如何改变？",
    ],
    advanced: [
      "Far from the bar compare the inverse cube trend with the inverse distance law for a wire.",
      "比较远离磁棒时磁场的反立方趋势与导线磁场的反比规律。",
    ],
    reference: base + "12-2-magnetic-field-due-to-a-thin-straight-wire",
  },
  induction: {
    objective: [
      "Test how speed, winding count and field direction affect induced emf.",
      "探究移动速度、线圈匝数和磁场方向如何影响感应电动势（emf）。",
    ],
    apparatus: [
      "Sliding magnet, N-turn pickup coil, centre-zero voltage meter and position scale.",
      "滑动磁铁、N 匝感应线圈、中央零点电压表和位置尺。",
    ],
    theory: [
      "Magnetic flux Φ through one turn equals the mean normal field times area A. Faraday’s law relates emf to the rate of change of flux linkage. The negative sign expresses Lenz’s law.",
      "单匝磁通量 Φ 等于平均法向磁感应强度乘面积 A。法拉第定律将电动势与磁通链变化率联系起来，负号体现楞次定律。",
    ],
    formula: "Φ = AB₀[1 + (x/a)²]⁻³ᐟ²   •   ℰ = −N dΦ/dt   •   x = x₀ + vt",
    assumptions: [
      "Coil normal is +x. A = 0.001 m² and a = 0.10 m. A smooth prescribed axial field profile approximates a passing magnet. Identical turns, high-impedance meter, constant speed, no back reaction. The winding drawing is symbolic. End readings are just before stopping.",
      "线圈法线为 +x，A = 0.001 m²，a = 0.10 m。以给定的平滑轴向场分布近似磁铁通过线圈的过程。各匝等效，高阻电表，速度恒定且忽略反作用。图中绕组为示意，终点读数取停止前瞬间。",
    ],
    variables: [
      "Change speed v or turns N one at a time. Measure peak emf at fixed peak field B₀.",
      "分别改变速度 v 或匝数 N，保持峰值磁场 B₀ 不变，测量峰值电动势。",
    ],
    steps: [
      [
        "Set x₀ = −0.1 m, v = +0.05 m/s, B₀ = 20 mT and N = 200.",
        "设 x₀ = −0.1 m、v = +0.05 m/s、B₀ = 20 mT、N = 200。",
      ],
      [
        "Run through the coil. Inspect emf versus time, then switch the vertical axis to flux.",
        "运行使磁铁穿过线圈，查看电动势随时间的变化，再将纵轴改为磁通量。",
      ],
      [
        "Reset and step to the centre. Record the reading. Compare with readings either side.",
        "重置后单步到中心，记录读数，并与中心两侧比较。",
      ],
      [
        "Compare peak magnitudes after doubling the speed alone, then after doubling only N from the original settings. Finally reverse the poles and compare signs.",
        "以原设置为基准，分别只将速度加倍、只将匝数加倍，比较电动势峰值的大小。最后反转磁极，比较电动势的符号。",
      ],
    ],
    analysis: [
      "Why does the emf change sign where the magnitude of the flux is greatest? Compare the slopes of the flux curve with the meter deflections.",
      "为什么在磁通量绝对值最大时电动势变号？比较磁通曲线斜率和指针偏转。",
    ],
    check: [
      "With the first settings the centre is reached at 2 s. Φ = 0.001 × 0.020 = 20 µWb, NΦ = 0.004 Wb·turn, but the emf is zero.",
      "第一组设置在 2 s 到达中心。Φ = 0.001 × 0.020 = 20 µWb，NΦ = 0.004 Wb·turn，此刻电动势为零。",
    ],
    error: [
      "An analytical derivative sets the voltage without noise by default. Coarse sampling misses peaks. A real meter may respond slowly, so compare sweeps at several speeds.",
      "电压由解析导数给出，默认不加噪声。采样过疏可能漏掉峰值。真实电表可能响应较慢，应比较多种扫过速度。",
    ],
    safety: magnetSafety,
    exercise: [
      "Predict the reading of a stationary magnet at x = 0.05 m and test it.",
      "预测磁铁静止于 x = 0.05 m 时的读数并验证。",
    ],
    advanced: [
      "Integrate emf with respect to time on each side of the centre. Compare each signed area with −Δ(NΦ) over the same interval.",
      "以通过中心的时刻为界，分别对两段电动势做时间积分，将各段有向面积与对应时间内的 −Δ(NΦ) 比较。",
    ],
    reference: base + "13-1-faradays-law",
  },
} satisfies Record<string, Lesson>;

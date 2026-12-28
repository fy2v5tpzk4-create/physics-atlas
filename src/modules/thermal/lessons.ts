import type { Lesson } from "../../education";
const physics = "https://openstax.org/books/university-physics-volume-2/pages/";
export const lessons = {
  heat: {
    objective: [
      "Infer a metal’s specific heat capacity from its temperature rise.",
      "由金属温升估测比热容（specific heat capacity）。",
    ],
    apparatus: [
      "Aluminium or copper block, heater, thermal probe and timer.",
      "铝块或铜块、加热器、温度探头和计时器。",
    ],
    theory: [
      "Specific heat capacity c is the energy per unit mass per kelvin of temperature rise without a phase change. At constant power P, the room takes heat at rate K(T − 20 °C).",
      "物态不变时，比热容 c 是单位质量物质温度升高 1 K 所需的热量。加热器功率 P 恒定，向室内散热的功率为 K(T − 20 °C)。",
    ],
    formula: "mc ΔT = Pt − Qₗₒₛₜ     •     mc dT/dt = P − K ΔT",
    assumptions: [
      "Uniform block starting at room temperature, 20 °C. Constant c of 900 for Al or 385 for Cu in J/(kg·K). No probe heat capacity. The 95 °C stop is reached only if power exceeds the loss at that temperature. At equality the display may round to 95 °C as heating slows.",
      "金属块温度均匀，初温及室温均为 20 °C。铝和铜的比热容分别取 900 和 385 J/(kg·K)，忽略探头热容。只有加热功率大于 95 °C 时的散热功率才会触发停机。两者相等时温度逐渐接近 95 °C，读数可能因舍入而显示为 95 °C。",
    ],
    variables: [
      "Change the metal. Measure ΔT for the same mass, input power, time and insulation.",
      "改变金属种类，保持质量、输入功率、时间和隔热条件不变，测温升 ΔT。",
    ],
    steps: [
      [
        "Choose Al, 0.10 kg, 90 W. Set the loss coefficient to zero.",
        "选铝块、0.10 kg 和 90 W，散热系数设为零。",
      ],
      [
        "Record the starting point. Run for about 10 s and pause. Use the actual recorded time.",
        "记录起始读数，运行约 10 s 后暂停。计算时使用实际记录的时间。",
      ],
      [
        "Record the final reading and calculate c from the supplied heat and temperature rise.",
        "记录末态，用输入热量和温升计算比热容。",
      ],
      [
        "Reset and repeat with copper. Then add a heat loss of 1 W/K and compare slopes.",
        "重置后换铜块重做。再将散热系数改成 1 W/K，比较斜率。",
      ],
    ],
    analysis: [
      "Plot T against supplied energy for one material. Without heat loss the gradient is 1/(mc).",
      "取同一材料的数据作温度随输入热量的关系图。无散热时斜率为 1/(mc)。",
    ],
    check: [
      "Al, 0.10 kg, 90 W for 10 s with K = 0 gives 900 J. ΔT = 900/(0.10 × 900) = 10 K, so T = 30 °C.",
      "0.10 kg 铝块以 90 W 加热 10 s，K = 0，吸热 900 J。温升 900/(0.10 × 900) = 10 K，末温 30 °C。",
    ],
    error: [
      "Sensor noise is off by default. The analytic solution rounds on display. Real heater leads can carry away energy. Insulate the block.",
      "默认不加传感器噪声，解析解显示时舍入。实际导线会带走热量，应为金属块隔热。",
    ],
    exercise: [
      "Why does ignoring a positive heat loss overestimate c?",
      "为什么忽略散热会高估比热容？",
    ],
    safety: [
      "Switch off before adjusting a real heater. Allow the block to cool.",
      "实际操作先切断电源，等金属块冷却后再调整。",
    ],
    advanced: [
      "For K > 0 the limiting rise is P/K. Predict whether 95 °C can be reached in finite time.",
      "当 K > 0 时，极限温升为 P/K。判断能否在有限时间达到 95 °C。",
    ],
    reference: physics + "1-4-heat-transfer-specific-heat-and-calorimetry",
  },
  cooling: {
    objective: [
      "Compare two containers using Newton’s law of cooling.",
      "利用牛顿冷却定律（Newton’s law of cooling）比较两种容器。",
    ],
    apparatus: [
      "Two equal water samples, bare cup, foam sleeve, probes and timer. The left cup is measured.",
      "两份等量的水、裸杯、泡沫保温套、探头和计时器。左杯为测量对象。",
    ],
    theory: [
      "Heat flows out at a rate proportional to temperature excess above ambient. The time constant τ is the time for this excess to fall to 1/e of its initial value.",
      "散热速率与水温高于室温的差值成正比。时间常数 τ 是该温差减至初值 1/e 所需的时间。",
    ],
    formula: "ΔT = (T₀ − Tₐ) exp(−t/τ)     •     τ = C/K",
    assumptions: [
      "Each well-mixed sample and cup has effective heat capacity C = 200 J/K. K is the effective thermal conductance of the measured cup. A sleeve reduces K to a quarter of the bare value. Ambient temperature is fixed. No evaporation.",
      "两杯水均混合均匀，每杯含容器的等效热容为 200 J/K。式中 K 为被测杯的有效热导。加保温套后 K 降至裸杯热导的四分之一。室温固定，忽略蒸发。",
    ],
    variables: [
      "Change the jacket on the measured cup. Hold initial temperature, room temperature and bare conductance fixed.",
      "改变左杯的保温状态，保持水的初温、室温及裸杯热导不变。",
    ],
    steps: [
      [
        "Set 80 °C initially, 20 °C ambient and 4 W/K bare conductance.",
        "设初温 80 °C、室温 20 °C、裸杯热导 4 W/K。",
      ],
      [
        "Keep the left cup bare. Record both temperatures at the start.",
        "左杯不加保温套。记录起始时两杯的温度。",
      ],
      [
        "Run for 50 s. Pause and compare the two temperature drops.",
        "运行 50 s，暂停后比较两杯的降温幅度。",
      ],
      [
        "Move the sleeve to the left cup. Repeat for the same elapsed time and examine the logarithmic ratio for that cup.",
        "勾选保温套，将它从右杯移至左杯。重复相同时长的实验，观察左杯的对数温差比。",
      ],
    ],
    analysis: [
      "Plot ln(ΔT/ΔT₀) against time for one cup. The slope is −1/τ. Compare the two time constants.",
      "取一个杯子的 ln(ΔT/ΔT₀) 对时间作图，斜率为 −1/τ。比较两个时间常数。",
    ],
    check: [
      "For the bare cup τ = 200/4 = 50 s. After 50 s, T = 20 + 60/e ≈ 42.07 °C. The jacket gives τ = 200 s.",
      "裸杯 τ = 200/4 = 50 s。经过 50 s 后，T = 20 + 60/e ≈ 42.07 °C。保温杯 τ = 200 s。",
    ],
    error: [
      "Noise is off by default. The log ratio uses −t/τ before rounding. A real temperature probe may lag. Stir gently before reading.",
      "默认不加噪声。对数温差比直接用 −t/τ 计算，不使用舍入后的读数。实际探头可能有延迟，读数前轻轻搅拌。",
    ],
    exercise: [
      "If both samples start 10 K hotter, which time constant changes?",
      "若两杯初温均提高 10 K，哪个时间常数会改变？",
    ],
    safety: [
      "Use warm water under supervision and protect against spills.",
      "在监督下使用温水，防止倾洒。",
    ],
    advanced: [
      "Assess the straight-line assumption at large temperature differences, where radiation and evaporation may be significant.",
      "温差较大时，辐射和蒸发可能显著。分析直线关系是否仍然成立。",
    ],
    reference: physics + "1-6-mechanisms-of-heat-transfer",
  },
  phase: {
    objective: [
      "Distinguish latent heat from energy that changes temperature.",
      "区分潜热（latent heat）与引起温度变化的热量。",
    ],
    apparatus: [
      "Ideal constant-pressure chamber, heater and cooler, thermometer and mass fraction indicators.",
      "理想恒压容器、加热与冷却装置、温度计和质量分数显示器。",
    ],
    theory: [
      "At constant pressure with only pressure–volume work, heat supplied equals the increase in enthalpy. A pure substance can absorb or release latent heat at constant temperature as the relative masses of its phases change.",
      "在恒压且只涉及体积功时，系统吸收的热量等于焓的增量。纯物质相变时，各物态的质量比例改变，温度保持不变，同时吸收或释放潜热。",
    ],
    formula: "|Q| = Pt     •     |Qₚₕₐₛₑ| = m L     •     Qₗᵢq = m c ΔT",
    assumptions: [
      "Pure water at 1 atm in equilibrium. Ice at 0 °C to steam at 100 °C or the reverse. Lf = 334 kJ/kg, Lv = 2256 kJ/kg, c = 4180 J/(kg·K). No mass escapes. The bars show mass fractions.",
      "1 个标准大气压下的纯水，处于相平衡。从 0 °C 冰到 100 °C 蒸汽，或反向变化。熔化潜热 334 kJ/kg，汽化潜热 2256 kJ/kg，液态比热容 4180 J/(kg·K)。质量守恒，柱高表示质量分数。",
    ],
    variables: [
      "Vary the rate of heat transfer at constant mass and pressure. Compare plateau durations.",
      "改变传热功率，保持总质量和压强不变，比较平台持续时间。",
    ],
    steps: [
      [
        "Start with 0.010 kg of ice. Choose 500 W.",
        "初始为 0.010 kg 冰，选 500 W。",
      ],
      [
        "Time the melting plateau. Repeat at 1000 W for the same mass, then return to 500 W.",
        "记录冰完全熔化所需的时间。保持质量不变，改用 1000 W 重测，再调回 500 W。",
      ],
      [
        "Track liquid heating and boiling. Note when the mass becomes entirely vapour.",
        "观察液态升温和沸腾，记下全部变为蒸汽的时刻。",
      ],
      [
        "Select cooling from steam and compare condensation and freezing with the heating plateaus.",
        "选择从蒸汽开始冷却，将冷凝和凝固与加热时的平台比较。",
      ],
    ],
    analysis: [
      "Multiply the duration of each plateau by the power magnitude and divide by mass to estimate its specific latent heat.",
      "将各平台持续时间乘以功率大小，再除以总质量，估测相应的比潜热。",
    ],
    check: [
      "Melting requires 0.010 × 334000 = 3340 J. At 500 W it takes 6.68 s. Vaporization alone takes 45.12 s.",
      "熔化需 0.010 × 334000 = 3340 J。500 W 下需要 6.68 s。仅汽化过程需要 45.12 s。",
    ],
    error: [
      "Measurement noise is off by default. Sampling may miss a plateau boundary. Increase the sampling rate. Real impurities and pressure changes shift these temperatures.",
      "默认不加测量噪声。采样可能错过平台边界，可提高采样频率。实际杂质及压强变化会改变相变温度。",
    ],
    exercise: [
      "Predict the fraction of water vapour halfway through condensation. Is the liquid temperature falling then?",
      "预测冷凝进行到一半时水蒸气的质量分数。此时液态水是否正在降温？",
    ],
    safety: [
      "Steam causes severe burns. Never heat a sealed rigid container.",
      "蒸汽会造成严重烫伤。严禁加热刚性密闭容器。",
    ],
    advanced: [
      "Compare latent heat per kilogram for fusion and vaporization, accounting for expansion work during vaporization.",
      "比较单位质量熔化与汽化所需的潜热，考虑汽化时的膨胀功。",
    ],
    reference: physics + "1-5-phase-changes",
  },
  gas: {
    objective: [
      "Explore Boyle’s law, Charles’s law and the pressure law with one ideal gas sample.",
      "用同一份理想气体探究玻意耳定律（Boyle’s law）、查理定律（Charles’s law）和定容压强定律。",
    ],
    apparatus: [
      "Sealed piston with a volume scale, absolute pressure gauge and thermostat.",
      "带体积刻度的密闭活塞、绝对压强计和恒温器。",
    ],
    theory: [
      "For fixed gas amount, any two of absolute pressure, volume and kelvin temperature determine the third. Specify volume or pressure with the selector. The unused set point is ignored.",
      "气体物质的量固定时，绝对压强、体积与热力学温度中任意两个量决定第三个量。由开关选择指定体积或压强，另一设定值不参与计算。",
    ],
    formula: "pV = nRT     •     1 kPa·L = 1 J",
    assumptions: [
      "Equilibrium states of an ideal gas with nR = 1/3 J/K, set by 100 kPa and 1 L at 300 K. No piston friction or leaks. No transition time is modeled.",
      "理想气体处于平衡态，以 300 K、100 kPa、1 L 确定 nR = 1/3 J/K。无活塞摩擦、无泄漏，忽略状态转换时间。",
    ],
    variables: [
      "Fix temperature for Boyle’s law, pressure for Charles’s law and volume for the pressure law. Use the actual readings for plots.",
      "分别固定温度、压强或体积，检验三条气体定律。作图时使用实际读数。",
    ],
    steps: [
      [
        "At 300 K set the volume to 1 L. Record the pressure.",
        "300 K 下设定体积 1 L，记录压强。",
      ],
      [
        "Keep temperature fixed, increase volume to 1.5 L and 2 L and record both pressures.",
        "保持温度不变，将体积调至 1.5 L 和 2 L，分别记录压强。",
      ],
      [
        "Hold the piston at 1 L. Raise temperature to 450 K and record pressure.",
        "把活塞固定在 1 L 处，升温到 450 K，记录压强。",
      ],
      [
        "Use pressure control at 100 kPa. Compare actual volumes at 300 and 450 K.",
        "改为指定压强 100 kPa，比较 300 K 与 450 K 时的实际体积。",
      ],
    ],
    analysis: [
      "Use separate runs for each law. At fixed temperature plot p against 1/V. For the other laws plot V or p against absolute temperature.",
      "每条定律使用单独的数据组。恒温时将 p 对 1/V 作图。另两条定律分别将 V 或 p 对绝对温度作图。",
    ],
    check: [
      "At 300 K, pV = 100 J. Changing from 1 L to 2 L lowers pressure from 100 kPa to 50 kPa.",
      "300 K 下 pV = 100 J。体积从 1 L 增至 2 L 时，压强从 100 kPa 降至 50 kPa。",
    ],
    error: [
      "By default the display rounds the result without adding noise. In practice use absolute pressure and wait for thermal equilibrium after compression.",
      "默认对读数进行显示舍入，不加合成噪声。实际实验须用绝对压强，压缩后等待热平衡。",
    ],
    exercise: [
      "How does volume change if you double both absolute pressure and absolute temperature?",
      "绝对压强和热力学温度同时加倍，体积如何变化？",
    ],
    safety: [
      "Use only rated gas equipment under supervision. Do not heat sealed vessels.",
      "只在监督下使用符合额定要求的气体装置，不加热密闭容器。",
    ],
    advanced: [
      "Use pV/T from the simulated readings to infer the amount of gas with R ≈ 8.314 J/(mol·K).",
      "用模拟读数计算 pV/T，再结合 R ≈ 8.314 J/(mol·K) 推算物质的量。",
    ],
    reference: physics + "2-1-molecular-model-of-an-ideal-gas",
  },
  conduction: {
    objective: [
      "Link the temperature gradient in a metal rod to local heat flow and distinguish steady from transient conduction.",
      "联系金属杆中的温度梯度与局部热流，区分稳态和瞬态热传导（thermal conduction）。",
    ],
    apparatus: [
      "Aluminium or copper rod, constant-temperature ends, movable probe and length scale.",
      "铝杆或铜杆、恒温端、可移动探头和长度刻度。",
    ],
    theory: [
      "Fourier’s law gives heat transfer rate Φ from the temperature gradient. Energy flows from hot to cold. If more heat enters a slice than leaves, that slice warms.",
      "傅里叶定律由温度梯度确定热流率 Φ。热量由热端传向冷端。若流入一小段杆的热量多于流出量，该段会升温。",
    ],
    formula: "Φ = −kA ∂T/∂x     •     Φₛₜₑₐdy = kA(Tₕ − T𝚌)/L",
    assumptions: [
      "One-dimensional insulated sides, A = 1 cm². Fixed ends. Al and Cu have k = 205 and 400 W/(m·K) and volumetric heat capacities 2.43 and 3.45 MJ/(m³·K). Transient mode starts below the steady profile with a sinusoidal deficit.",
      "一维导热，侧面绝热，截面积 1 cm²，两端恒温。铝、铜的热导率分别取 205、400 W/(m·K)，体积热容分别取 2.43、3.45 MJ/(m³·K)。瞬态初温比稳态低一个正弦形温差。",
    ],
    variables: [
      "Move the probe. Compare temperature and heat rate at fixed material, length, end temperatures and time.",
      "移动探头，在相同材质、长度、端温和时刻下比较温度与热流率。",
    ],
    steps: [
      [
        "Choose Al, length 0.10 m, ends 80 and 20 °C. Leave transient heating off.",
        "选铝杆，长 0.10 m，两端 80 与 20 °C，关闭瞬态升温。",
      ],
      [
        "Record at 0%, 25%, 50%, 75% and 100% of the length.",
        "在全长的 0%、25%、50%、75% 和 100% 处记录。",
      ],
      [
        "Replace Al with Cu. Compare the midpoint temperature and heat rate.",
        "换铜杆，比较中点温度与热流率。",
      ],
      [
        "Turn on transient heating. Set the midpoint before running. Probe changes restart the clock.",
        "开启瞬态升温，先设中点再运行。改变探头位置会重新计时。",
      ],
    ],
    analysis: [
      "Plot steady temperature against distance. Compare the gradient with the heat rate. During warm-up compare local rates at equal times.",
      "作稳态温度随距离变化的图，把斜率和热流率联系起来。升温时，在相同时刻比较各处热流率。",
    ],
    check: [
      "Steady Al at 0.10 m and a 60 K difference gives Φ = 205 × 0.0001 × 60/0.10 = 12.3 W. The midpoint is at 50 °C.",
      "0.10 m 铝杆两端温差 60 K，稳态 Φ = 205 × 0.0001 × 60/0.10 = 12.3 W，中点温度 50 °C。",
    ],
    error: [
      "Probe noise is off by default. Probe steps limit position resolution. Real side losses bend the steady profile, so insulate the rod.",
      "默认不加探头噪声。探头步长限制定位分辨率。实际侧面散热会使稳态曲线弯曲，应给杆隔热。",
    ],
    exercise: [
      "If length doubles at fixed end temperatures, what happens to steady heat rate and the thermal time constant?",
      "端温不变时，长度加倍会如何影响稳态热流率和时间常数？",
    ],
    safety: [
      "Keep hands off hot ends and allow rods to cool before handling.",
      "勿触摸热端，待金属杆冷却后再操作。",
    ],
    advanced: [
      "For volumetric heat capacity Cᵥ, τ = CᵥL²/(π²k). The exact deficit below the linear profile is (Tₕ − T𝚌) sin(πx/L) exp(−t/τ)/π.",
      "体积热容为 Cᵥ 时，τ = CᵥL²/(π²k)。低于线性稳态分布的温差解析式为 (Tₕ − T𝚌) sin(πx/L) exp(−t/τ)/π。",
    ],
    reference: physics + "1-6-mechanisms-of-heat-transfer",
  },
} satisfies Record<string, Lesson>;

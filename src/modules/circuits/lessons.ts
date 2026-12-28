import type { Lesson } from "../../education";

const reference =
  "https://openstax.org/books/university-physics-volume-2/pages/10-2-resistors-in-series-and-parallel";
const safety = [
  "Some settings would overheat real resistors. In class, use a supervised, current-limited low-voltage source. Check component power ratings first and turn off power before rewiring.",
  "部分设置会使真实电阻过热。实物实验请在教师指导下使用限流低压电源，先核对元件的额定功率，改接前断电。",
] as const;
const assumptions = [
  "The displayed formulas assume closed switches. Steady DC, ideal voltage source, negligible wire resistance, perfect switches and constant ohmic loads. Readings are instantaneous. No heating feedback, meter loading or simulated noise by default.",
  "上式假定所有开关闭合。稳恒直流（DC），理想电压源，导线电阻忽略，开关理想，电阻恒定且服从欧姆定律。读数即时更新，默认未模拟温升对电阻的影响、仪表的负载效应或读数噪声。",
] as const;

export const lessons = {
  series: {
    objective: [
      "Find what fraction of the supply voltage appears across each resistor in a single loop.",
      "研究单一回路中每个电阻两端的电压占电源电压的比例。",
    ],
    apparatus: [
      "Adjustable DC supply, switch S, two variable resistors in series and ideal readouts.",
      "可调直流电源、开关 S、两个串联（series）的可变电阻和理想读数装置。",
    ],
    theory: [
      "In a closed series circuit charge has one path, so the current is the same everywhere. Voltage measures energy transferred per unit charge. The two voltage drops add to the supply voltage V. Equivalent resistance is the resistance of one load drawing the same current at that voltage.",
      "闭合串联电路只有一条路径，各处电流相同。电压（voltage）表示单位电荷转移的能量。两电阻的电压降之和等于电源电压 V。等效电阻（equivalent resistance）是同一电压下产生相同总电流的单个电阻的阻值。",
    ],
    formula: "R = R₁ + R₂     •     I = V/R     •     V₂ = VR₂/(R₁ + R₂)",
    variables: [
      "Vary V, measure V₂ and keep R₁, R₂ and the closed switch fixed.",
      "改变电源电压 V，测量 R₂ 两端的电压 V₂。保持两个电阻的阻值不变，开关保持闭合。",
    ],
    steps: [
      [
        "Close S. Set R₁ to 2 Ω and R₂ to 3 Ω. Predict which will have the greater voltage drop.",
        "闭合 S，设置 R₁ = 2 Ω、R₂ = 3 Ω。预测哪个电阻的电压降较大。",
      ],
      [
        "Set V to 2, 4, 6 and 8 V in turn. Record a manual reading at each setting.",
        "依次设置电源电压为 2、4、6、8 V，每次手动记录一组读数。",
      ],
      [
        "Compare the three current readings. For each row add V₁ and V₂, then compare the sum with V.",
        "比较三处电流读数。把每行的 V₁ 与 V₂ 相加，同电源电压 V 比较。",
      ],
      [
        "Plot V₂ against V for those rows. Fit a straight line. Then open S without adding a reading and inspect both loads.",
        "用这些数据以 V 为横轴、V₂ 为纵轴作图并拟合直线。随后断开 S，观察两个负载，不把这次读数加入拟合。",
      ],
    ],
    analysis: [
      "What fraction does the fitted slope represent? Explain where the voltage appears when both resistor drops vanish after opening S.",
      "拟合直线的斜率（slope）代表什么比例？断开 S 后，两电阻上的电压都变成零，电源电压此时加在哪里？",
    ],
    check: [
      "At 6 V with S closed, 2 Ω + 3 Ω gives 5 Ω. The loop current is 1.2 A. The drops are 2.4 V and 3.6 V, and 2.88 W + 4.32 W equals the 7.2 W supplied.",
      "闭合 S，电源为 6 V。总电阻 2 Ω + 3 Ω = 5 Ω，回路电流 1.2 A。电压降分别为 2.4 V 和 3.6 V，功率之和 2.88 W + 4.32 W 等于电源输出的 7.2 W。",
    ],
    error: [
      "The algebraic solution has no time-step error. Rounding and floating-point arithmetic can shift the last digits. Fit recorded values instead of copying the screen. A real voltmeter draws current, so use one with high input resistance.",
      "代数解没有时间步长误差。显示舍入与浮点运算可影响末位，拟合应直接使用记录值。实物电压表会分流，应选择输入电阻较大的仪表。",
    ],
    advanced: [
      "With a load across R₂, replace R₂ by its parallel combination with that load before predicting the output. Explain why the unloaded divider gives a higher voltage.",
      "若在 R₂ 两端接入负载，应先将 R₂ 换成它与负载并联的等效电阻，再预测输出电压。解释为什么空载分压器（potential divider）的输出较高。",
    ],
    exercise: [
      "Choose resistances giving V₂ = ¼V. Test your prediction at two nonzero supply voltages.",
      "选择一组电阻使 V₂ = ¼V，在两个非零电源电压下验证预测。",
    ],
    assumptions,
    safety,
    reference,
  },
  parallel: {
    objective: [
      "Test how a second conducting branch affects the supply current and the current in the original branch.",
      "研究接通第二条支路时总电流及原支路电流如何变化。",
    ],
    apparatus: [
      "Ideal DC supply, two parallel branches each containing a switch and adjustable resistor, and current and voltage readouts.",
      "理想直流电源、两条并联（parallel）支路，每条各有一个开关和一个可变电阻，配电流和电压读数装置。",
    ],
    theory: [
      "Parallel branches join the same two nodes and share the same voltage V. At a junction, current entering equals current leaving. Conductance G measures current per volt and adds across conducting branches. An open switch takes the full branch voltage, leaving zero drop on its resistor.",
      "并联支路连接相同的两个节点，两端电压均为 V。流入节点（junction）的电流之和等于流出之和。电导（conductance）G 表示单位电压下的电流，导通支路的电导可以相加。断开开关后，支路电压全部加在开关两端，该支路电阻两端的电压为零。",
    ],
    formula: "G = 1/R₁ + 1/R₂     •     R = 1/G     •     I = I₁ + I₂ = VG",
    variables: [
      "Vary supply voltage V with both switches closed. Measure the total current I and hold both resistances fixed. Test switch changes separately.",
      "闭合两个开关，保持电阻不变，改变电源电压 V，测量总电流 I。另行探究开关状态的影响。",
    ],
    steps: [
      [
        "Set R₁ to 2 Ω and R₂ to 3 Ω. Close S₁ and S₂. Predict which branch carries more current.",
        "设置 R₁ = 2 Ω、R₂ = 3 Ω。闭合 S₁ 与 S₂。预测哪条支路的电流较大。",
      ],
      [
        "Set V to 1, 2, 3 and 6 V. Record a manual reading for each. Compare I₁ + I₂ with I.",
        "把电源电压依次设为 1、2、3、6 V，每次手动记录。比较 I₁ + I₂ 与总电流 I。",
      ],
      [
        "Plot I against V for these readings only. Find the slope and invert it to obtain the equivalent resistance.",
        "仅用以上读数，以 V 为横轴、I 为纵轴作图。求斜率并取倒数，得到等效电阻。",
      ],
      [
        "Keep V at 6 V. Open S₁ and observe I₂, then open S₂. Compare the supply and load voltages.",
        "保持 V = 6 V。断开 S₁，观察 I₂，再断开 S₂。比较电源与各负载的电压。",
      ],
    ],
    analysis: [
      "Compare the equivalent resistance with the smaller resistor. Why can the source supply more current without changing I₁ when S₂ closes?",
      "把等效电阻和较小的电阻比较。解释闭合 S₂ 时，电源为何能增加总电流而不改变已接通支路中的 I₁。",
    ],
    check: [
      "Both switches closed at 6 V give 6/2 = 3 A and 6/3 = 2 A. The total is 5 A, so R = 6/5 = 1.2 Ω and 18 W + 12 W = 30 W. Opening S₁ leaves 2 A through R₂.",
      "6 V 下两个开关均闭合，支路电流为 6/2 = 3 A 和 6/3 = 2 A。总电流为 5 A，R = 6/5 = 1.2 Ω，功率之和为 18 W + 12 W = 30 W。断开 S₁ 后 R₂ 中仍有 2 A。",
    ],
    error: [
      "The algebraic solution has only floating-point and display rounding limits. A real supply can sag under load. Measure its terminal voltage each time and keep resistor temperatures stable.",
      "代数解只受浮点精度和显示舍入限制。实际电源带载时端电压可能下降，应每次测量端电压并保持电阻温度稳定。",
    ],
    advanced: [
      "At nonzero V with both switches closed, derive I₁/I₂ = R₂/R₁. When both are open, G = 0 and no finite resistance exists. At V = 0, topology still determines G even though the ratio I/V cannot be measured.",
      "两个开关都闭合时，推导 I₁/I₂ = R₂/R₁（电源电压非零）。都断开时，G = 0，等效电阻无穷大。即使 V = 0 时无法用 I/V 测量电导，电路连接方式仍决定 G。",
    ],
    exercise: [
      "At 3 V choose two different resistors that together draw 1 A. Verify both the current split and the sum of powers.",
      "电源为 3 V，选择两个不同的电阻，使总电流为 1 A。验证电流分配及各功率之和。",
    ],
    assumptions,
    safety,
    reference,
  },
} satisfies Record<string, Lesson>;

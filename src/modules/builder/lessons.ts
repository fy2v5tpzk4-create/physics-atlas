import type { Lesson } from "../../education";
export const lessons = {
  builder: {
    objective: [
      "Construct a DC network, predict how a new branch affects current and use Kirchhoff’s laws to check the solution.",
      "搭建直流网络，预测增加支路对电流的影响，并用基尔霍夫定律（Kirchhoff’s laws）检验读数。",
    ],
    apparatus: [
      "12 nodes, 17 slots, DC supplies, 1.5 V cells, wires, switches, resistors, rheostats, lamps, ammeters, voltmeters, capacitors and diodes.",
      "12 个节点、17 个插槽、直流电源、1.5 V 电池、导线、开关、电阻、变阻器、灯泡、电流表、电压表、电容器及二极管。",
    ],
    theory: [
      "A node is a junction at one potential. Currents entering it sum to the currents leaving it. Voltage drops sum to zero round a loop. Modified nodal analysis solves both constraints. Each node shows volts relative to the negative terminal of the first DC supply, or the first cell if there is no DC supply.",
      "节点（node）是电势相同的连接点。流入与流出一个节点的电流之和相等，绕闭合回路的电压降代数和为零。改进节点分析法联立求解这些约束。节点显示相对首个直流电源负极的电压，没有直流电源时则取首节电池负极。",
    ],
    formula: "ΣI = 0   ·   ΣΔV = 0   ·   V = IR   ·   P = VI   ·   Q = CV",
    assumptions: [
      "Steady DC. Ideal wires, switches and sources. An ammeter is a short, a voltmeter and a 100 µF capacitor are open paths. The lamp has constant hot resistance 12 Ω. Diode current in A is V/10⁶ + max(0, V − 0.65)/5 with V in volts. No transient, thermal or breakdown effects.",
      "直流稳态。导线、开关及电源理想化。电流表为零电阻，电压表和 100 µF 电容在稳态视为开路。灯泡热态电阻恒为 12 Ω。二极管电流为 V/10⁶ + max(0, V − 0.65)/5，电压用 V，电流用 A。忽略瞬态、温度变化及击穿。",
    ],
    variables: [
      "Vary the DC voltage and measure the first supply’s outward current. Hold topology and resistance fixed for each plot. Parts with the same label share one setting. Slots are numbered across the horizontal rows first, then across each row of vertical links.",
      "改变直流电压并测首个直流电源的输出电流。每一幅图固定接线及电阻。同名元件共用一个设置。插槽按行从左至右编号，先水平后竖直。",
    ],
    steps: [
      [
        "At defaults use the probe on R₂. The blue terminal is first. Positive probe current runs from first to second. Probe S to open and close it.",
        "默认电路中用探针选中 R₂。蓝色端为首端，探针电流从首端流向另一端为正。用探针点 S 可断开和闭合开关。",
      ],
      [
        "At 2, 4 and 6 V record the current. Compare its slope against supply voltage with your prediction.",
        "在 2、4、6 V 下分别记录电流。用电流对电压图线的斜率检验预测。",
      ],
      [
        "Select R↗, then place it over the voltmeter to add a parallel load. Record another series separately. Select a part and a slot by tapping or pressing Enter. You can also drag parts onto slots.",
        "选择 R↗，放在电压表位置，新增一条并联负载支路。另行记录一组数据。可点按或按回车选择元件及插槽，也可拖放元件。",
      ],
      [
        "Use Erase to free a slot, Flip to swap terminals, or drag a mounted part in Probe mode to swap positions. Check the current split at node 1.",
        "用擦除工具清空插槽，用换向工具交换端子。探针模式可拖动已接元件互换位置。检验节点 1 的分流。",
      ],
    ],
    check: [
      "At defaults, 6 V across 2 Ω and 3 Ω in series gives 1.2 A. The probe reads 3.6 V across R₂ and 4.32 W absorbed. Replace V with the 10 Ω rheostat. The load is now 2 + 30/13 Ω and the supply current is 39/28 ≈ 1.393 A.",
      "默认 6 V 接 2 Ω 与 3 Ω 串联，电流为 1.2 A。探针测得 R₂ 电压 3.6 V，吸收功率 4.32 W。用 10 Ω 变阻器替换电压表，总电阻变为 2 + 30/13 Ω，电源输出电流为 39/28 ≈ 1.393 A。",
    ],
    analysis: [
      "Arrows show conventional current. Positive probe power means absorption. Check that total power delivered by all supplies equals total load power. A dash denotes a missing or invalid reading. Choose the probe axes for individual components.",
      "箭头表示常规电流。探针功率为正表示吸收电能。比较所有电源净输出功率与各负载功率之和。破折号表示缺失或无效读数。可选择探针坐标轴研究单个元件。",
    ],
    error: [
      "Display rounding and numerical residuals differ from real wire resistance. The solver adds no random noise. A floating node, redundant ideal loop, conflicting voltages or failed diode iteration prevents a unique reported solution. Remove extra ideal paths. Meter limits are ±5 A and ±12 V.",
      "显示舍入和求解残差有别于实际导线电阻的影响。求解器本身不加随机噪声。悬空节点、冗余理想回路、电压约束冲突或二极管迭代失败时，不报告唯一解。可先去除多余的理想路径。仪表量程为 ±5 A 和 ±12 V。",
    ],
    safety: [
      "Do not reproduce shorts or high currents. Disconnect power before rewiring physical apparatus and check meter ranges with a teacher.",
      "不要在实物上复现短路或大电流。实际接线前切断电源，和教师一起检查仪表量程。",
    ],
    exercise: [
      "Design a bridge with zero ammeter reading but nonzero supply current. How could you distinguish this from an open supply path?",
      "设计一个电流表示数为零、但电源电流不为零的电桥。如何将这种情况与电源开路区分开？",
    ],
    advanced: [
      "Reverse a diode and compare current at equal supply magnitudes. How would changing the reverse leakage assumption alter your graph?",
      "交换二极管端子，在相同电源电压下比较电流。改变反向漏电流假设会怎样影响图像？",
    ],
    reference:
      "https://openstax.org/books/university-physics-volume-2/pages/10-3-kirchhoffs-rules",
  },
} satisfies Record<string, Lesson>;

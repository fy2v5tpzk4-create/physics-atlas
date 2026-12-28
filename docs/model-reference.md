# 物理模型复核手册 · Model reference

本手册面向希望从公式复算读数的教师和开发者。35 个工作台中，B03a 与 B03b 对应同一个教学编号。B03 的入门接线任务调用 B02 的电路求解器。各台的英文术语、输入范围、显示单位、手算例题及逐项参考链接见[双语索引](content.md)。英文数值方法摘要见[模型说明](models.md)。

Use this companion to check the physics behind a reading. The [bilingual catalogue](content.md) gives inputs, units, worked predictions and section links for all 35 workbenches. The short B03 lesson uses B02 to solve the circuits learners build. The references identify physical principles. Material constants, dimensions and stopping rules are teaching choices. Validation against real instruments and review by a physics teacher remain open.

## 复核方法 · Reproduction

1. 在工作台记录参数和模拟时刻。先比较模型列，随后单独检查仪器列。用导出文件中的原始行号对齐参数，避免把重置前后的两次试验串成一条运动轨迹。
2. 下表中的公式通常用 SI 单位。引擎在部分接口接受 °、cm、L、kΩ 等显示单位，再转换后计算。温差用 K 或 °C 的数值相同。绝对温度和绝对压强须使用各自的绝对零点。
3. 时间步长为 1/240 s，采样频率可另选。静态模型保持参数不变时，推进时钟只会重复同一物理状态。触地、离轨等事件可缩短最后一步。终点附近比较请使用记录的时刻。
4. 在源码目录安装锁定依赖后，运行 `npm test`。表中模块名对应 `src/modules/<模块>/models.ts` 和 `tests/<模块>.test.ts`。基础五台使用 `src/engine/index.ts` 与 `tests/physics.test.ts`。另见 `tests/model-review.test.ts`、`tests/circuit-review.test.ts` 的独立计算和容差。个别手算值只能近似到显示位数。
5. 遇到无定义的量，保留缺测状态，例如透镜焦点的有限像距、全反射时的折射角以及完全开路时的有限等效电阻。切勿用零补空值。

以下各行的符号仅在该行或小节内有效。末列按 OpenStax *University Physics* 的卷和节定位。卷 I、II、III 的入口及补充文献见文末。

## A · 力学 Mechanics

|编号与实现|计算关系和适用范围|核查点与来源|
|---|---|---|
|A01 基础|向下为正。高度变化率为 −v，a = g − ρCᴅAv abs(v)/(2m)。空气静止，参数恒定。RK4 积分，落地前截止。|关阻力才可直接套用 s = v₀t + gt²/2。速度反号时阻力反向。I §§3.5、6.4|
|A02 dynamics|向上为正。线性阻力率 k，令 A = (1 − exp(−kt))/k、B = (t − A)/k，则 x = uₓA，y = h + uᵧA − gB。k = 0 时取 A = t、B = t²/2。|求最高点之后的落地根。对照角固定使用真空解。阻力规律与 A01 不同。I §§4.3、6.4|
|A03 dynamics|从静止出发，f = −sgn(F) min(abs(F), fₘₐₓ)，a = (F + f)/m。最大静摩擦力等于滑动摩擦力大小。|恒力下检验 (F + f)x = mv²/2。中心距起点 2 m 时停止。I §§5.3、6.2|
|A04 基础|从自然长度静止释放。平衡伸长 xₑ = mg/k，实际伸长 x = xₑ[1 − cos(t√(k/m))]。理想无阻尼。|峰值为 2xₑ。超过 0.4 m 线性范围时停在边界，不能外推塑性变形。I §15.1|
|A05 基础|θ″ = −(g/L) sin θ − dθ′。RK4 解非线性运动。无阻尼参考周期 T = 2π√(L/g) / AGM(1, cos(θ₀/2))。|d 为速率，单位 s⁻¹。零摆角时周期取小振幅极限，摆球静止。I §15.4、DLMF §19.8|
|A06 mechanics|碰撞瞬时总动量守恒。分离速度为接近速度的 e 倍。动能损失为 μ(1 − e²)(u₁ − u₂)²/2，μ = m₁m₂/(m₁ + m₂)。|仅限一维接触。先检查是否在到达轨道端点或 12 s 观察上限前碰撞。I §9.4|
|A07 基础|支点 b，向下点载荷位于 xᵢ。τ = Σ(b − xᵢ)mᵢg，逆时针为正。杆无质量。|杆被保持水平。显示载荷合力矩，未计保持力偶。I §§10.6、12.1|
|A08 mechanics|下坡驱动力 D = mg sin θ + F，支持力 N = mg cos θ。abs(D) ≤ μₛN 时摩擦力抵消 D，滑动后 f = −sgn(D)μₖN。|从静止开始，μₖ 由 μₛ 乘滑动比得到。耗散热为 abs(fx)，位移达 4 m 停止。I §6.2|
|A09 energy|等效能高 H 决定环底速度 √(2gH)。从环底计角，h = R(1 − cos θ)，N = m(v²/R + g cos θ)。|无摩擦内环点质体。H/R ≤ 1 时转向，1 至 2.5 之间离轨，达到 2.5 可绕行一周。终点后不再模拟。I §§6.3、8.3|

## B · 电学与磁学 Electricity and magnetism

|编号与实现|计算关系和适用范围|核查点与来源|
|---|---|---|
|B01 基础|闭合后 I = U/R，P = UI，E = Pt。电源无内阻，R 恒定。|断开时电压降落在开关上，电阻两端为零。II §§9.4–5|
|B02 builder|12 节点、17 插槽的稳态直流网络。各节点 ΣI = 0，理想电压约束 Vₐ − Vᵦ = U。改进节点分析详见下文。|核对所有元件吸收功率的带符号和。电容稳态开路，充放电另见 B05。II §10.3|
|B03a circuits|闭合时 I = U/(R₁ + R₂)，V₂ = IR₂。|两恒阻分压，断开时等效电导为零。II §10.2|
|B03b circuits|令 sᵢ 为支路闭合标志 0 或 1。Iᵢ = sᵢU/Rᵢ，总电流为两支路之和。|一支路断开后，另一闭合支路的电压仍为 U，此结论依赖理想电源。II §10.2|
|B04 electromagnetism|电动势 ℰ、内阻 r、负载 R。I = ℰ/(r + R)，P负载 = I²R，η = R/(r + R)。|ℰI = I²(R + r)。R = r 时负载功率最大，此时效率只有 50%。II §§9.5、10.1|
|B05 electromagnetism|τ = RC。恒压 U 从零充电时 V = U(1 − exp(−t/τ))。预充 U 放电时 V = U exp(−t/τ)。|两次独立初值问题。正极板流入为正。电容能量为 CV²/2，放电时电阻吸热等于储能减少量。II §10.5|
|B06 electromagnetism|直导线外 B = μ₀I/(2πr)。磁棒外场用相距 0.08 m 的等效磁极近似，磁矩除以极距给出等效极强度。|忽略端部、环境场与探针对场的影响。磁棒近似仅用于外部区域，场线疏密不作定量标尺。II §12.2|
|B07 electromagnetism|规定平均场 B = B₀[1 + (x/w)²]⁻³ᐟ²，w = 0.10 m。单匝磁通 Φ = BA，开路电动势 ℰ = −NA v dB/dx。|A = 0.001 m²。中心磁通最大时变化率为零。假设恒速，忽略感应电流和反作用力。II §§13.1–2|

### 电路求解与第一课 · Circuit solver and first lesson

`src/modules/builder/network.ts` 以一个电源端为零电势，联立节点电势与理想电压支路电流。二极管电流用教学近似 I = V/(1 MΩ) + max(0, (V − 0.65 V)/(5 Ω))。每次选择导通区后用部分选主元消元，最多迭代 32 次。检查短路、理想电源冲突、电流不唯一、悬空端子及求解残差。节点电流残差上限 10⁻⁸ A，理想支路电压残差上限 10⁻⁸ V，功率失衡上限 10⁻⁷ W。超量程的仪表读数留空。详细边界案例见[电学复核](../tests/circuit-review.test.ts)。

首次体验路径 `#lesson/series/first` 使用同一求解器和两个恒定 12 Ω 灯泡。三条可选导线对应 e3、e4、e11，灯泡对应 e10 与 e16。拔灯将 e10 开路。e5 电流表理想压降为零，因此 e15 跨接读数等于灯 2 电压。接线条件与节点电势同时检查，错误接法不能记录。灯光仅定性显示功率，未加入测量噪声。灯丝升温会改变真实灯泡电阻。

For a 6 V ideal source, a 12 Ω lamp alone across the source draws 0.5 A. Two such lamps in series draw 0.25 A. The following values are hand checks for the readings produced by the solver. Use `tests/intro.test.ts` to repeat the checks at three supply voltages.

|6 V 参考情形|灯 2 电流 / A|灯 2 电压 / V|灯 2 功率 / W|电源电流 / A|
|---|---:|---:|---:|---:|
|并联，均接入|0.5|6|3|1|
|并联，拔灯 1|0.5|6|3|0.5|
|串联，均接入|0.25|3|0.75|0.25|
|串联，拔灯 1|0|0|0|0|

## C · 热学 Thermal physics

五台均在 `thermal`。温度与材料常数是理想化教学值。C01 与 C02 假定内部均温，C05 允许空间梯度。

|编号|计算关系和适用范围|核查点与来源|
|---|---|---|
|C01|环境与初温均为 20 °C。mc dΔT/dt = P − KΔT。K > 0 时 ΔT = P[1 − exp(−Kt/(mc))]/K，否则 ΔT = Pt/(mc)。|铝与铜的 c 分别取 900、385 J/(kg·K)。若散热系数 K > 0 且 P/K ≤ 75 K，不能在有限时间升到 95 °C。II §1.4|
|C02|ΔT = (T₀ − T环境) exp(−t/τ)，τ = C/K。热容固定为 200 J/K，保温层使热导降为裸杯的四分之一。|对数温差比斜率 −1/τ。恒定环境与热导，忽略蒸发。II §1.6|
|C03|纯水、1 atm、无质量流失，恒压有 ΔH = ±Pt。相变阶段能量大小 mL，液态阶段 mcΔT。|比焓以 0 °C 冰为零，熔化与汽化潜热分别取 334、2256 kJ/kg，液态 c 取 4180 J/(kg·K)。无过冷过热。II §1.5|
|C04|定量理想气体，pV = nRT。100 kPa、1 L、300 K 给出 nR = 1/3 J/K。|固定 T、V 或 p 比较平衡状态，1 kPa·L = 1 J。指定体积时压强是输出，指定压强时体积是输出。II §2.1|
|C05|令 z = x/L，ΔT = T热 − T冷。温度 T = T冷 + ΔT[1 − z − sin(πz)exp(−t/τ)/π]，τ = L²/(π²α)，α 为热扩散率。|稳态去掉衰减项。两端恒温，侧壁绝热，截面 10⁻⁴ m²。热流率 −kA ∂T/∂x。瞬态只含一个空间模态，初始温度已有梯度。II §1.6|

## D · 光学 Optics

|编号与实现|计算关系和适用范围|核查点与来源|
|---|---|---|
|D01 optics|镜面反射 r = i，角从法线量起。|两条几何光线夹角 2i，传播方向改变角 180° − 2i。III §1.2|
|D02 optics|均匀透明介质，n₁ sin i = n₂ sin t。仅 n₁ > n₂ 时有 c = asin(n₂/n₁)。|i = c 时 t = 90°，i > c 时无传播折射光。未考虑色散。III §§1.3–4|
|D03 lightguide|每次界面反射率 R = [(a − b)/(a + b)]²。s 偏振取 a = n₁ cos i、b = n₂ cos t，p 偏振对调两处折射率。临界与超临界取 R = 1。|末端功率 P₀Rᴺ。由几何路径求 N。若首次反射率为零，光线在此离开。忽略吸收、端面损耗及相干效应。III §1.4、Hecht 第 4 章|
|D04 optics|近轴薄透镜 1/v = 1/f − 1/u，放大率 −v/u。发散透镜 f < 0，虚像 v < 0。|u = f 时输出平行，1/v 为零。光屏距 d，几何光斑直径为 12 mm × abs(1 − d/v)。无衍射与像差。III §2.4|

## E · 波动 Waves

五台均在 `waves`。E01 的频率和波长共同决定传播速度。E02 和 E03 则规定波速为 2 m/s。

|编号|计算关系和适用范围|核查点与来源|
|---|---|---|
|E01|简谐行波 ξ = A cos[2π(ft − x/λ)]。横波与纵波采用同一标量位移律，位移方向不同。|波速 fλ 与质点速度 ∂ξ/∂t 含义不同。I §16.1|
|E02|同向、同频、相位差恒定。合振幅 R² = A² + B² + 2AB cos Δφ。|反相时 R = abs(A − B)。相干平面波模型不含点源几何扩散。I §16.5|
|E03|q 为半波数，双固定端取 m，右端自由取 m − 1/2。λ = 2L/q。r = f驱动/f₀，波腹振幅 D/√[(1 − r²)² + (2ζr)²]。|单模态稳态驱动，D 为静态形变幅值，ζ = 0.1。响应峰值频率 f₀√(1 − 2ζ²) 略低于固有频率。I §§15.6、16.6|
|E04|均匀单缝远场标量近似，β = πa sin θ/λ，I/I₀ = (sin β/β)²，中心取 1。|一级暗纹满足 a sin θ = λ。用屏距乘 tan θ 求偏移。忽略近场效应。III §§4.1–2|
|E05|一维静止介质声速 c = 340 m/s，n = sgn(x观察者 − x声源)。f接收 = f发射(c − nv观察者)/(c − nv声源)。|双方匀速且亚声速，已持续发波。重合瞬间方向未定义，接收频率、波长缺测。I §17.7|

## F · 流体与压强 Fluids and pressure

|编号与实现|计算关系和适用范围|核查点与来源|
|---|---|---|
|F01 fluids|静止均匀液体，表压 ρgh，绝对压强 p₀ + ρgh。|h 自液面向下量起。液面气压只改变绝对读数。I §14.1|
|F02 fluids|平衡时排液体积 min(V, m/ρ)，浮力 B = ρgV排，网架支持力 mg − B。|漂浮、悬浮及沉底后的平衡模型。网架允许底面接触液体。未模拟下沉过程。I §14.4|
|F03 fluids|完全浸没。先将质量读数扣除已知零偏，再除以两次量筒读数差 ΔV。1 g/mL = 1000 kg/m³。|质量最坏舍入界为半格，体积差为一格。密度区间上界用最大质量与最小体积之比。忽略气泡和附着。I §14.1|
|F04 dynamics|理想液压装置 p = F₁/A₁ = F₂/A₂，A₁s₁ = A₂s₂。|等高无漏损、液体不可压缩。增力同时减少行程，F₁s₁ = F₂s₂。I §14.3|

## 误差与来源 · Uncertainty and sources

- **模型近似**　A01 的恒定阻力系数、B02 的恒阻灯泡和 C05 的特定初态都会限制适用范围。缩短时间步长不会移除这些假设。
- **数值与读图**　浮点舍入、事件定位与数值积分会改变计算值。采样太慢可能漏掉峰值。屏幕显示精度另行舍入。
- **仪器模拟**　F03 的零偏与量化在模型内部。另选手动探头时，`src/measurement/noise.ts` 使用有种子的均匀噪声 ±a、已知零偏和分度 q，舍入后另列读数。按独立均匀分布假设，标准不确定度 u ≈ √(a²/3 + q²/12)。已知偏差另列。重复同一输入时量化误差可能高度相关，不能由此假定统计独立。详见[活动与测量](activities.md)。
- **验证范围**　手算用于交叉检验特定参数。更多极限、守恒和误差容限见[非电学模型核对](../tests/model-review.test.ts)及[电学模型核对](../tests/circuit-review.test.ts)。测试不能替代实物校准和独立教师复核。

### 参考书目 · Reading list

- OpenStax, *University Physics*, [Volume I](https://openstax.org/details/books/university-physics-volume-1)、[Volume II](https://openstax.org/details/books/university-physics-volume-2)、[Volume III](https://openstax.org/details/books/university-physics-volume-3)。教材提供基本定律，具体近似和算法见源码。逐台章节入口在[双语索引](content.md)。
- NIST, [Digital Library of Mathematical Functions §19.8](https://dlmf.nist.gov/19.8)，算术几何平均与完全椭圆积分。
- Eugene Hecht, *Optics*, 5th ed., ch. 4，界面反射与偏振。
- C. W. Ho, A. E. Ruehli, P. A. Brennan, “The modified nodal approach to network analysis”, *IEEE Transactions on Circuits and Systems* 22(6), 504–509 (1975), DOI 10.1109/TCS.1975.1084079。
- JCGM 100:2008, *Evaluation of measurement data — Guide to the expression of uncertainty in measurement*, §§4.3.7、5.1.2。均匀分布的标准不确定度与独立量的合成。

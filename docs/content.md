# Physics Atlas · 1.1.0-rc.1 · 实验索引 / Investigation index

原清单列出 33 个编号。新增 A09 机械能守恒与竖直圆环后共有 34 个编号。B03a 与 B03b 在路线图中合计一项，实验库共 35 个工作台。下表列出全部已实现的教学模型。原清单没有遗漏的编号。实现状态与正式验收分开记录。

The original list specifies 33 codes. A09 is the additional energy investigation. Series and parallel use separate workbenches under B03. These 35 workbenches implement 34 numbered topics. Formal release acceptance remains open.

在首页搜索编号即可打开实验。也可在已启动的应用网址末尾添加表中路径。各项数据来自模拟，核对值为理论预测。页面只需加载本地资源。外部参考需联网阅读。

Search by code or append the fragment below to the running app URL. Record before changing a setting. Use the manual plot to compare settings. The predictions below refer to simulated data. External reading requires a connection.

|编号与实验 / Investigation|路径 / Route|来源 / Scope|手动图表横轴 → 纵轴 / Manual axes|
|---|---|---|---|
|A01 · 自由落体 / Free Fall|`#fall`|沿用 / Existing|时间 / Time (s) → 速度 ↓ / Velocity ↓ (m/s)|
|A02 · 抛体运动 / Projectile Motion|`#projectile`|新增 / New|抛出角度 / Release angle (°) → 预计水平射程 / Predicted range (m)|
|A03 · 牛顿第二定律 / Newton’s Second Law|`#newton`|新增 / New|合力 → / Net force → (N) → 加速度 → / Acceleration → (m/s²)|
|A04 · 胡克定律 / Hooke’s Law|`#spring`|沿用 / Existing|理想平衡伸长 / Ideal equilibrium (m) → 重力 / Weight (N)|
|A05 · 单摆实验 / Simple Pendulum|`#pendulum`|沿用 / Existing|时间 / Time (s) → 摆角 / Angle (°)|
|A06 · 动量与碰撞 / Momentum & Collisions|`#collision`|沿用 / Existing|恢复系数 e / Restitution e → 动能损失 / Kinetic energy lost (J)|
|A07 · 力矩与平衡 / Moments & Equilibrium|`#lever`|沿用 / Existing|位置 A / Position A (m) → 合力矩 ↺ / Net moment ↺ (N·m)|
|A08 · 摩擦力与斜面 / Friction & Inclined Plane|`#incline`|沿用 / Existing|斜面倾角 / Slope angle (°) → 加速度 ↘ / Acceleration ↘ (m/s²)|
|A09 · 机械能守恒与竖直圆环 / Mechanical Energy in a Loop|`#energy`|补充 / Additional|距底端高度 / Height above bottom (m) → 动能 / Kinetic energy (J)|
|B01 · 欧姆定律 / Ohm’s Law|`#ohm`|沿用 / Existing|电阻两端电压 / Resistor voltage (V) → 电流 / Current (A)|
|B02 · 自由电路搭建 / Circuit Builder|`#builder`|新增 / New|直流电源 / DC supply (V) → 首电源输出电流 / First supply out (A)|
|B03a · 串联电路 / Series Circuits|`#series`|沿用 / Existing|电源电压 / Source voltage (V) → R₂ 两端电压 / Voltage on R₂ (V)|
|B03b · 并联电路 / Parallel Circuits|`#parallel`|沿用 / Existing|电源电压 / Source voltage (V) → 电源电流 / Source current (A)|
|B04 · 电功率 / Electrical Power|`#power`|新增 / New|负载电阻 R / Load R (Ω) → 负载功率 / Load power (W)|
|B05 · RC 电路 / RC Circuit|`#rc`|新增 / New|时间 / Time (s) → 电容器电压 / Capacitor voltage (V)|
|B06 · 磁场 / Magnetic Fields|`#magnet`|新增 / New|探针横坐标 / Probe x (cm) → 磁感应强度大小 / Field magnitude (µT)|
|B07 · 电磁感应 / Electromagnetic Induction|`#induction`|新增 / New|磁铁位置 / Magnet position (m) → 感应电动势 / Induced emf (V)|
|C01 · 比热容 / Specific Heat Capacity|`#heat`|新增 / New|输入热量 / Heat supplied (J) → 温度 / Temperature (°C)|
|C02 · 冷却曲线 / Cooling Curve|`#cooling`|新增 / New|时间 / Time (s) → 对数温差比 / ln(ΔT / ΔT₀)|
|C03 · 物态变化 / Change of State|`#phase`|新增 / New|输入热量 / Heat supplied (J) → 温度 / Temperature (°C)|
|C04 · 气体定律 / Gas Laws|`#gas`|新增 / New|体积倒数 / 1 / volume (L⁻¹) → 绝对压强 / Absolute pressure (kPa)|
|C05 · 热传导 / Thermal Conduction|`#conduction`|新增 / New|距热端 / From hot end (m) → 温度 / Temperature (°C)|
|D01 · 光的反射 / Reflection|`#reflection`|沿用 / Existing|入射角 / Incidence angle (°) → 反射角 / Reflection angle (°)|
|D02 · 光的折射 / Refraction|`#refraction`|沿用 / Existing|sin i / sin i → sin t / sin t|
|D03 · 全反射与导光 / Total Internal Reflection|`#tir`|新增 / New|内部入射角 / Internal incidence (°) → 功率保留率 / Power retained (%)|
|D04 · 透镜成像 / Lens & Image Formation|`#lens`|沿用 / Existing|1/u / 1/u (m⁻¹) → 1/v / 1/v (m⁻¹)|
|E01 · 波的基本性质 / Wave Properties|`#wave`|新增 / New|频率 / Frequency (Hz) → 波速 / Wave speed (m/s)|
|E02 · 波的干涉 / Wave Interference|`#interference`|新增 / New|B 超前相位 / B phase lead (°) → 合振幅 / Resultant amplitude (m)|
|E03 · 驻波 / Standing Waves|`#standing`|新增 / New|驱动频率 / Drive frequency (Hz) → 波腹振幅 / Antinode amplitude (m)|
|E04 · 单缝衍射 / Single-slit Diffraction|`#diffraction`|新增 / New|探测器偏移 / Detector offset (mm) → 相对光强 / Relative intensity|
|E05 · 多普勒效应 / Doppler Effect|`#doppler`|新增 / New|声源速度 → / Source velocity → (m/s) → 接收频率 / Received frequency (Hz)|
|F01 · 液体压强 / Liquid Pressure|`#pressure`|沿用 / Existing|探头深度 / Probe depth (m) → 表压 / Gauge pressure (Pa)|
|F02 · 浮力 / Buoyancy|`#buoyancy`|沿用 / Existing|排液体积 / Displaced volume (L) → 浮力 ↑ / Buoyant force ↑ (N)|
|F03 · 密度测量 / Density Measurement|`#density`|沿用 / Existing|排水体积 / Displaced volume (mL) → 天平读数 / Balance reading (g)|
|F04 · 液压系统 / Hydraulic Systems|`#hydraulic`|新增 / New|输入位移 ↓ / Input travel ↓ (cm) → 输出位移 ↑ / Output travel ↑ (cm)|

## 模型与手算 / Models and worked checks

图中数值可能有显示舍入。有限采样会遗漏峰值，数值积分可能漂移。F03 的零偏和量化来自模拟仪器。自动采样为模型数据，手动记录可另加带种子的模拟测量列。参数列出最小值、最大值、步长和单位，开关值为 0 或 1。

Display rounding, sampling, numerical drift and instrument effects have different causes. F03 includes intentional zero offset and quantization. Automatic samples are model data. Manual records can include a separate simulated probe column with seeded noise. Settings give bounds, increments and units. Switches use 0 or 1.

### A01 · 自由落体 / Free Fall

**s = v₀t + ½gt²     •     v = v₀ + gt**

重力场均匀，空气静止，阻力系数固定。末次采样位于地面，记录接触力作用前的运动状态。

真空中从 30 m 高处静止释放，2 s 后向下位移为 ½ × 9.81 × 2² = 19.62 m。

暂停偏晚会改变位移。用记录的模拟时间计算，排除触地后的数据。实物实验可用释放装置避免手推产生初速度。

Uniform g, still air and a constant drag coefficient. The final sample is at ground level, just before any contact force acts.

From rest at 30 m in a vacuum, after 2 s the downward displacement is ½ × 9.81 × 2² = 19.62 m.

A late pause changes the distance. Use the recorded simulation time and exclude ground contact. In a real drop, use a release device to avoid a push.

**参数 / Settings**

|参数 / Parameter|Key|Min|Max|Step|Unit|
|---|---|---:|---:|---:|---|
|Release height / 初始高度|height|1|100|0.5|m|
|Initial velocity ↓ / 初速度 ↓|velocity|-10|20|0.5|m/s|
|Mass / 质量|mass|0.1|5|0.05|kg|
|Gravity / 重力加速度|gravity|1|20|0.01|m/s²|
|Air drag / 空气阻力|air|0|1|1|1|
|Air density / 空气密度|density|0|2|0.005|kg/m³|
|Drag coefficient / 阻力系数|cd|0|2|0.01|1|
|Frontal area / 迎风面积|area|0.001|0.1|0.001|m²|

**读数 / Readings** · t (s) · Displacement ↓ / 位移 ↓ (m) · Velocity ↓ / 速度 ↓ (m/s) · Acceleration ↓ / 加速度 ↓ (m/s²) · Drag force ↓ / 空气阻力 ↓ (N) · Kinetic energy / 动能 (J) · Potential energy / 重力势能 (J)

[参考 / Further reading](https://openstax.org/books/university-physics-volume-1/pages/3-5-free-fall)

### A02 · 抛体运动 / Projectile Motion

**aₓ = −kvₓ     aᵧ = −g − kvᵧ     k = 0 ⇒ x = u cos θ · t, y = h + u sin θ · t − gt²/2**

小球视为质点，向上为正，地面 y = 0，g 恒定。k 的单位为 s⁻¹，代表静止空气中的线性阻力率。忽略自旋与反弹。虚线是真空对照，初速率、高度与重力相同，可单独调节角度。

45° 时取 u = 10 m/s、h = 0 m、k = 0、g = 10 m/s²。两个初速度分量均为 5√2 m/s，飞行时间为 √2 s，水平射程为 10 m，最高点为 2.5 m。

在下降段二分求落地时刻。采样过疏可能错过最高点。默认不加传感器噪声。实际球的阻力不一定与速度成正比。

Point ball, upward positive, flat ground at y = 0 and constant g. The optional k in s⁻¹ describes linear drag in still air. Spin and bounce are omitted. The dashed vacuum path shares speed, height and gravity but has its own angle.

At 45° with u = 10 m/s, h = 0 m, k = 0 and g = 10 m/s², uₓ = uᵧ = 5√2 m/s. Flight lasts √2 s. The horizontal range is 10 m and the peak is 2.5 m.

Landing is found by bisection on the descending path. A sparse sample can miss the apex. Sensor noise is off by default. Real ball drag need not be linear.

**参数 / Settings**

|参数 / Parameter|Key|Min|Max|Step|Unit|
|---|---|---:|---:|---:|---|
|Release speed / 初速率|speed|1|25|0.5|m/s|
|Release angle / 抛出角度|angle|0|90|1|°|
|Release height / 抛出高度|height|0|5|0.1|m|
|Gravity / 重力加速度|gravity|1|20|0.01|m/s²|
|Linear drag rate / 线性阻力率|drag|0|1|0.05|s⁻¹|
|Comparison angle / 对照角度|reference|0|90|1|°|

**读数 / Readings** · t (s) · Height / 高度 (m) · Horizontal travel / 水平位移 (m) · Velocity → / 水平速度 → (m/s) · Velocity ↑ / 竖直速度 ↑ (m/s) · Predicted peak / 预计最大高度 (m) · Predicted flight time / 预计飞行时间 (s) · Predicted range / 预计水平射程 (m) · Vacuum reference range / 真空对照射程 (m)

[参考 / Further reading](https://openstax.org/books/university-physics-volume-1/pages/4-3-projectile-motion)

### A03 · 牛顿第二定律 / Newton’s Second Law

**ΣF = F + f = ma     v = at     x = at²/2**

向右为正。小车从静止开始，在 ±2 m 处结束观测。静摩擦在设定上限内平衡外力，滑动摩擦大小取同一上限。忽略车轮转动惯量、空气阻力和轨道倾斜。

外力 5 N、反向摩擦力 1 N、总质量 1 kg 时，a = (5 − 1)/1 = 4 m/s²。0.5 s 后速度为 2 m/s，位移为 0.5 m。

运动用解析式计算，存在浮点舍入，默认不加传感器噪声。实际轨道倾斜和力传感器偏置会改变截距。应先调平、调零。

Right is positive. The cart starts at rest and stops being observed at ±2 m. Static friction balances the pull up to the set limit. Sliding friction has that same magnitude. Ignore wheel inertia, air drag and track tilt.

At 5 N applied force and 1 N opposing friction on 1 kg, a = (5 − 1)/1 = 4 m/s². After 0.5 s the velocity is 2 m/s and displacement 0.5 m.

Motion is evaluated analytically with floating point rounding and no sensor noise by default. Real track tilt and force sensor bias can shift the intercept. Level and zero the apparatus.

**参数 / Settings**

|参数 / Parameter|Key|Min|Max|Step|Unit|
|---|---|---:|---:|---:|---|
|Loaded mass / 小车总质量|mass|0.5|3|0.25|kg|
|Sensor force → / 传感器示数 →|pull|-10|10|0.1|N|
|Friction limit / 摩擦力上限|resistance|0|5|0.1|N|

**读数 / Readings** · t (s) · Velocity → / 速度 → (m/s) · Acceleration → / 加速度 → (m/s²) · Net force → / 合力 → (N) · Friction → / 摩擦力 → (N) · Displacement → / 位移 → (m) · Inverse mass / 质量倒数 (kg⁻¹) · Net work / 合力做功 (J)

[参考 / Further reading](https://openstax.org/books/university-physics-volume-1/pages/5-3-newtons-second-law)

### A04 · 胡克定律 / Hooke’s Law

**|F| = kx     •     mg = kxₑ     •     E = ½kx²**

忽略弹簧质量和阻尼。模型不外推至 0.4 m 弹性限度之外。

取 g = 10 m/s²，质量 0.2 kg，k = 100 N/m，平衡伸长为 2/100 = 0.02 m。

采样太稀会漏掉转折点。用 60 Hz 采样，检查多个波峰。实物静态实验应等振动停止后平视读数。

Massless spring, no damping. The linear model stops at the 0.4 m limit.

With g = 10 m/s², 0.2 kg and k = 100 N/m, equilibrium extension is 2/100 = 0.02 m.

Sparse samples can miss the turning point. Inspect multiple peaks on the 60 Hz trace. In a real static test, wait for motion to settle and read at eye level.

**参数 / Settings**

|参数 / Parameter|Key|Min|Max|Step|Unit|
|---|---|---:|---:|---:|---|
|Spring constant / 弹簧劲度系数|k|20|200|1|N/m|
|Load mass / 悬挂质量|mass|0.05|1|0.01|kg|
|Gravity / 重力加速度|gravity|1|20|0.01|m/s²|

**读数 / Readings** · t (s) · Extension / 伸长量 (m) · Ideal equilibrium / 理想平衡伸长 (m) · Weight / 重力 (N) · Spring tension / 弹簧拉力 (N) · Elastic energy / 弹性势能 (J) · Velocity ↓ / 速度 ↓ (m/s) · Ideal period / 理想周期 (s)

[参考 / Further reading](https://openstax.org/books/university-physics-volume-1/pages/15-1-simple-harmonic-motion)

### A05 · 单摆实验 / Simple Pendulum

**T ≈ 2π√(L/g)     •     T² ≈ (4π²/g)L**

轻绳不可伸长，支点固定，摆球视为质点。无阻尼周期按释放角计算，开启阻尼后仅供比较。

摆长 1 m，g = 9.81 m/s²，初始摆角 1°，小角度周期约 2π√(1/9.81) ≈ 2.006 s。

漏数过零点会改变周期计数。经过最低点时放慢播放速度，测量多个周期以减小计时分辨率的影响。

Massless taut string, fixed support, point bob. The displayed undamped period uses the release angle, even when damping is on.

At 1° with L = 1 m and g = 9.81 m/s², 2π√(1/9.81) ≈ 2.006 s.

A missed crossing changes the cycle count. Use slow playback near the centre and time several cycles to reduce the effect of timing resolution.

**参数 / Settings**

|参数 / Parameter|Key|Min|Max|Step|Unit|
|---|---|---:|---:|---:|---|
|String length / 摆长|length|0.25|2|0.01|m|
|Release angle / 初始角度|angle|-85|85|1|°|
|Gravity / 重力加速度|gravity|1|20|0.01|m/s²|
|Damping rate / 阻尼系数|damping|0|2|0.01|s⁻¹|
|Bob mass / 摆球质量|mass|0.1|2|0.05|kg|

**读数 / Readings** · t (s) · Angle / 摆角 (°) · Angular velocity / 角速度 (rad/s) · Speed / 速率 (m/s) · Kinetic energy / 动能 (J) · Potential energy / 重力势能 (J) · Undamped period / 无阻尼周期 (s)

[参考 / Further reading](https://openstax.org/books/university-physics-volume-1/pages/15-4-pendulums)

### A06 · 动量与碰撞 / Momentum & Collisions

**Σp = m₁v₁ + m₂v₂     •     Eₖ = ½mv²     •     v₂ − v₁ = e(u₁ − u₂)**

无摩擦的一维运动，碰撞在瞬间完成。两车中心从 ±1.5 m 出发。车头到达轨道端点或经过 12 s 后停止观察。修改参数将重新开始。

两辆 1 kg 小车以 +1 和 −1 m/s 相向运动，2/2 = 1 s 后相碰。若 e = 0，两车都停止。模型中原有的 ½ + ½ = 1 J 动能转化为内能。

模型按浮点精度求接触时刻，默认不加测量噪声。采样点可能跨过速度突变。提高采样率，比较突变两侧读数。实际小车还受滚动阻力影响。

Frictionless motion in one dimension and instantaneous impact. Cart centres start at ±1.5 m. Observation ends at a rail end or 12 s. Each edit resets the run.

For equal 1 kg masses at +1 and −1 m/s, contact occurs after 2/2 = 1 s. At e = 0 both stop. Initial kinetic energy ½ + ½ = 1 J becomes internal energy in this model.

The model uses the exact contact time to floating point precision, without sensor noise by default. Samples can straddle the jump in velocity. Choose a higher sample rate and compare points on each side. Real carts experience rolling resistance.

**参数 / Settings**

|参数 / Parameter|Key|Min|Max|Step|Unit|
|---|---|---:|---:|---:|---|
|Mass A / 小车 A 质量|mass1|0.5|5|0.1|kg|
|Mass B / 小车 B 质量|mass2|0.5|5|0.1|kg|
|Initial velocity A / 小车 A 初速度|velocity1|-3|3|0.1|m/s|
|Initial velocity B / 小车 B 初速度|velocity2|-3|3|0.1|m/s|
|Restitution e / 恢复系数 e|restitution|0|1|0.01|1|

**读数 / Readings** · t (s) · Velocity A / 小车 A 速度 (m/s) · Velocity B / 小车 B 速度 (m/s) · Total momentum / 总动量 (kg·m/s) · Total kinetic energy / 总动能 (J) · Kinetic energy lost / 动能损失 (J) · Initial momentum / 初始总动量 (kg·m/s) · Initial kinetic energy / 初始总动能 (J) · Impulse on A / 小车 A 所受冲量 (N·s) · Contact occurred (1 = yes) / 已碰撞（1 = 是） (1) · Position A / 小车 A 位置 (m) · Position B / 小车 B 位置 (m)

[参考 / Further reading](https://openstax.org/books/university-physics-volume-1/pages/9-4-types-of-collisions)

### A07 · 力矩与平衡 / Moments & Equilibrium

**|τ| = Fd     •     Στ = 0     •     ΣF = 0**

无质量杆被约束于水平位置，所示合力矩不计阻止旋转的约束力偶。

支点两侧各距 0.6 m 放 1 kg，取 g = 9.81 m/s²，两侧力矩均为 5.886 N·m，方向相反。

把刻度零点当作支点会导致力臂测量偏差。先减去支点读数再取绝对值。实物实验应先调平空杆，再加砝码。

A massless beam is held horizontal. Reported torque excludes the couple that prevents rotation.

Two 1 kg loads, each 0.6 m from the pivot on opposite sides, give opposing moments of 5.886 N·m at g = 9.81 m/s².

Using the scale origin as the pivot biases both distances. Subtract the pivot reading first. In a real test, balance the bare beam before adding masses.

**参数 / Settings**

|参数 / Parameter|Key|Min|Max|Step|Unit|
|---|---|---:|---:|---:|---|
|Position A / 位置 A|left|0|2|0.01|m|
|Mass A / 质量 A|mass1|0.1|5|0.1|kg|
|Pivot / 支点|pivot|0|2|0.01|m|
|Position B / 位置 B|right|0|2|0.01|m|
|Mass B / 质量 B|mass2|0.1|5|0.1|kg|
|Gravity / 重力加速度|gravity|1|20|0.01|m/s²|

**读数 / Readings** · t (s) · Net moment ↺ / 合力矩 ↺ (N·m) · Clockwise / 顺时针力矩 (N·m) · Anticlockwise / 逆时针力矩 (N·m) · Support force / 支撑力 (N) · Balanced (1 = yes) / 平衡（1 = 是） (1)

[参考 / Further reading](https://openstax.org/books/university-physics-volume-1/pages/12-1-conditions-for-static-equilibrium)

### A08 · 摩擦力与斜面 / Friction & Inclined Plane

**N = mg cos θ     •     D = mg sin θ + F     •     ma = D + f**

从静止释放，表面均匀，所受各力恒定。忽略倾翻和空气阻力。通过比例设置 μₖ，保证 μₖ ≤ μₛ。向任一方向移动 4 m 后停止观察。

水平放置，g = 10 m/s²，m = 1 kg，μₛ = 0.4，最大静摩擦力为 4 N。若 F = 5 N、μₖ = 0.3，则 a = (5 − 3)/1 = 2 m/s²。

采用恒加速度解析式，超过静摩擦上限不多于 10⁻¹² N 时按平衡处理。默认不加测量噪声。角度步长限制估计精度。实际斜面可在不同位置重复测量。

Released from rest on a uniform surface. Constant forces, no tipping or air drag. Set μₖ as a fraction of μₛ to keep μₖ ≤ μₛ. Observation ends 4 m either side of release.

On a horizontal surface at g = 10 m/s² with m = 1 kg and μₛ = 0.4, up to 4 N can be balanced. At F = 5 N and μₖ = 0.3, a = (5 − 3)/1 = 2 m/s².

The calculation uses constant acceleration and treats differences within 10⁻¹² N of the static limit as balanced. Sensor noise is off by default. Angle increments limit your estimate. On a real plane, repeat at different surface positions.

**参数 / Settings**

|参数 / Parameter|Key|Min|Max|Step|Unit|
|---|---|---:|---:|---:|---|
|Slope angle / 斜面倾角|angle|0|45|0.5|°|
|Mass / 质量|mass|0.5|5|0.1|kg|
|Static μₛ / 静摩擦系数 μₛ|mu|0|1|0.01|1|
|Kinetic ratio μₖ/μₛ / 动静摩擦系数比 μₖ/μₛ|ratio|0|1|0.01|1|
|Applied force ↘ / 外力（下坡为正）|force|-30|30|0.1|N|
|Gravity / 重力加速度|gravity|1|20|0.01|m/s²|

**读数 / Readings** · t (s) · Velocity ↘ / 速度 ↘ (m/s) · Acceleration ↘ / 加速度 ↘ (m/s²) · Displacement ↘ / 位移 ↘ (m) · Friction ↘ / 摩擦力 ↘ (N) · Normal force / 支持力 (N) · Kinetic μₖ / 动摩擦系数 μₖ (1) · Static limit / 最大静摩擦力 (N) · Dissipated energy / 耗散能量 (J) · Sliding (1 = yes) / 滑动趋势（1 = 是） (1) · Kinetic energy / 动能 (J)

[参考 / Further reading](https://openstax.org/books/university-physics-volume-1/pages/6-2-friction)

### A09 · 机械能守恒与竖直圆环 / Mechanical Energy in a Loop

**K + U = ½mv² + mgh = mgH     •     N = m(v²/R + g cos θ)**

将小球视为质点，圆轨道固定光滑，无滚动、无空气阻力，重力加速度恒定。θ 从最低点计。模型在首次折返、脱轨或完成一圈时停止。圆环按半径归一化绘制。

R = 1 m、g = 10 m/s²、m = 0.5 kg 且 H/R = 2.5 时总能量为 12.5 J。最高点势能 10 J，动能 2.5 J，支持力 0 N。

四阶龙格–库塔积分产生微小数值漂移。采样点可能错过最高点。真实滚动小球还具有转动动能。

Point mass, fixed smooth circular track, no rolling, no drag, constant gravity. θ starts at the bottom. Follow the first upward motion up to reversal, loss of contact or one complete lap. The diagram scales with R.

With R = 1 m, g = 10 m/s², m = 0.5 kg and H/R = 2.5, total energy is 12.5 J. At the top U = 10 J, K = 2.5 J and N = 0 N.

RK4 time stepping introduces small numerical drift. A sampled minimum may miss the exact top. A rolling ball in a real loop also stores rotational energy.

**参数 / Settings**

|参数 / Parameter|Key|Min|Max|Step|Unit|
|---|---|---:|---:|---:|---|
|Energy height H/R / 等效高度 H/R|head|0.1|4|0.05|1|
|Loop radius / 圆环半径|radius|0.5|2|0.05|m|
|Bead mass / 小球质量|mass|0.1|2|0.05|kg|
|Gravity / 重力加速度|gravity|1|20|0.01|m/s²|

**读数 / Readings** · t (s) · Kinetic energy / 动能 (J) · Gravitational energy / 重力势能 (J) · Mechanical energy / 机械能 (J) · Normal force / 支持力 (N) · Speed / 速率 (m/s) · Height above bottom / 距底端高度 (m) · Travel angle / 转过角度 (°) · Minimum loop speed at base / 绕环所需最小初速 (m/s)

[参考 / Further reading](https://openstax.org/books/university-physics-volume-1/pages/8-3-conservation-of-energy)

### B01 · 欧姆定律 / Ohm’s Law

**V = IR     •     P = VI**

理想仪表和电源，电阻不随温度变化。

闭合开关，取 6 V 和 3 Ω，I = 6/3 = 2 A，P = 12 W。

小读数受舍入影响时相对误差较大，应多取几个数据点。实际电阻器可能发热，读数间隔应断开开关以减小温度变化。

Ideal meters and voltage source. The resistance is independent of temperature.

At 6 V and 3 Ω with a closed switch, I = 6/3 = 2 A and P = 12 W.

Rounding affects small readings most in relative terms. Use several points. Real resistors can heat up, so open the switch between readings to reduce temperature changes.

**参数 / Settings**

|参数 / Parameter|Key|Min|Max|Step|Unit|
|---|---|---:|---:|---:|---|
|Source voltage / 电源电压|voltage|0|12|0.1|V|
|Resistance / 电阻|resistance|1|100|1|Ω|
|Closed switch / 开关闭合|closed|0|1|1|1|

**读数 / Readings** · t (s) · Current / 电流 (A) · Resistor voltage / 电阻两端电压 (V) · Resistance / 电阻 (Ω) · Power / 电功率 (W) · Energy / 消耗电能 (J)

[参考 / Further reading](https://openstax.org/books/university-physics-volume-2/pages/9-4-ohms-law)

### B02 · 自由电路搭建 / Circuit Builder

**ΣI = 0   ·   ΣΔV = 0   ·   V = IR   ·   P = VI   ·   Q = CV**

直流稳态。导线、开关及电源理想化。电流表为零电阻，电压表和 100 µF 电容在稳态视为开路。灯泡热态电阻恒为 12 Ω。二极管电流为 V/10⁶ + max(0, V − 0.65)/5，电压用 V，电流用 A。忽略瞬态、温度变化及击穿。

默认 6 V 接 2 Ω 与 3 Ω 串联，电流为 1.2 A。探针测得 R₂ 电压 3.6 V，吸收功率 4.32 W。用 10 Ω 变阻器替换电压表，总电阻变为 2 + 30/13 Ω，电源输出电流为 39/28 ≈ 1.393 A。

显示舍入和求解残差有别于实际导线电阻的影响。求解器本身不加随机噪声。悬空节点、冗余理想回路、电压约束冲突或二极管迭代失败时，不报告唯一解。可先去除多余的理想路径。仪表量程为 ±5 A 和 ±12 V。

Steady DC. Ideal wires, switches and sources. An ammeter is a short, a voltmeter and a 100 µF capacitor are open paths. The lamp has constant hot resistance 12 Ω. Diode current in A is V/10⁶ + max(0, V − 0.65)/5 with V in volts. No transient, thermal or breakdown effects.

At defaults, 6 V across 2 Ω and 3 Ω in series gives 1.2 A. The probe reads 3.6 V across R₂ and 4.32 W absorbed. Replace V with the 10 Ω rheostat. The load is now 2 + 30/13 Ω and the supply current is 39/28 ≈ 1.393 A.

Display rounding and numerical residuals differ from real wire resistance. The solver adds no random noise. A floating node, redundant ideal loop, conflicting voltages or failed diode iteration prevents a unique reported solution. Remove extra ideal paths. Meter limits are ±5 A and ±12 V.

**参数 / Settings**

|参数 / Parameter|Key|Min|Max|Step|Unit|
|---|---|---:|---:|---:|---|
|DC supply / 直流电源|voltage|0|12|0.1|V|
|R₁ / 电阻 R₁|r1|1|100|1|Ω|
|R₂ / 电阻 R₂|r2|1|100|1|Ω|
|Rheostat / 滑动变阻器|variable|1|100|1|Ω|
|Probe slot / 探测插槽|probe|0|16|1|1|
|Slot 0–1 / 插槽 0–1|e0|-13|13|1|1|
|Slot 1–2 / 插槽 1–2|e1|-13|13|1|1|
|Slot 2–3 / 插槽 2–3|e2|-13|13|1|1|
|Slot 4–5 / 插槽 4–5|e3|-13|13|1|1|
|Slot 5–6 / 插槽 5–6|e4|-13|13|1|1|
|Slot 6–7 / 插槽 6–7|e5|-13|13|1|1|
|Slot 8–9 / 插槽 8–9|e6|-13|13|1|1|
|Slot 9–10 / 插槽 9–10|e7|-13|13|1|1|
|Slot 10–11 / 插槽 10–11|e8|-13|13|1|1|
|Slot 0–4 / 插槽 0–4|e9|-13|13|1|1|
|Slot 1–5 / 插槽 1–5|e10|-13|13|1|1|
|Slot 2–6 / 插槽 2–6|e11|-13|13|1|1|
|Slot 3–7 / 插槽 3–7|e12|-13|13|1|1|
|Slot 4–8 / 插槽 4–8|e13|-13|13|1|1|
|Slot 5–9 / 插槽 5–9|e14|-13|13|1|1|
|Slot 6–10 / 插槽 6–10|e15|-13|13|1|1|
|Slot 7–11 / 插槽 7–11|e16|-13|13|1|1|

**读数 / Readings** · t (s) · First supply out / 首电源输出电流 (A) · Net supply power / 电源净输出功率 (W) · Probe voltage / 所选元件电压 (V) · Probe current / 所选元件电流 (A) · Probe power / 所选元件吸收功率 (W) · Capacitor charge / 所选电容电荷量 (µC)

[参考 / Further reading](https://openstax.org/books/university-physics-volume-2/pages/10-3-kirchhoffs-rules)

### B03a · 串联电路 / Series Circuits

**R = R₁ + R₂     •     I = V/R     •     V₂ = VR₂/(R₁ + R₂)**

上式假定所有开关闭合。稳恒直流（DC），理想电压源，导线电阻忽略，开关理想，电阻恒定且服从欧姆定律。读数即时更新，默认未模拟温升对电阻的影响、仪表的负载效应或读数噪声。

闭合 S，电源为 6 V。总电阻 2 Ω + 3 Ω = 5 Ω，回路电流 1.2 A。电压降分别为 2.4 V 和 3.6 V，功率之和 2.88 W + 4.32 W 等于电源输出的 7.2 W。

代数解没有时间步长误差。显示舍入与浮点运算可影响末位，拟合应直接使用记录值。实物电压表会分流，应选择输入电阻较大的仪表。

The displayed formulas assume closed switches. Steady DC, ideal voltage source, negligible wire resistance, perfect switches and constant ohmic loads. Readings are instantaneous. No heating feedback, meter loading or simulated noise by default.

At 6 V with S closed, 2 Ω + 3 Ω gives 5 Ω. The loop current is 1.2 A. The drops are 2.4 V and 3.6 V, and 2.88 W + 4.32 W equals the 7.2 W supplied.

The algebraic solution has no time-step error. Rounding and floating-point arithmetic can shift the last digits. Fit recorded values instead of copying the screen. A real voltmeter draws current, so use one with high input resistance.

**参数 / Settings**

|参数 / Parameter|Key|Min|Max|Step|Unit|
|---|---|---:|---:|---:|---|
|Source voltage / 电源电压|voltage|0|12|0.1|V|
|Resistance R₁ / 电阻 R₁|r1|1|100|1|Ω|
|Resistance R₂ / 电阻 R₂|r2|1|100|1|Ω|
|Closed switch / 开关闭合|closed|0|1|1|1|

**读数 / Readings** · t (s) · Source current / 电源电流 (A) · Equivalent R / 等效电阻 (Ω) · Voltage on R₁ / R₁ 两端电压 (V) · Voltage on R₂ / R₂ 两端电压 (V) · Current in R₁ / R₁ 中电流 (A) · Current in R₂ / R₂ 中电流 (A) · Power supplied / 电源输出功率 (W) · Power in R₁ / R₁ 消耗功率 (W) · Power in R₂ / R₂ 消耗功率 (W) · Conductance / 等效电导 (S)

[参考 / Further reading](https://openstax.org/books/university-physics-volume-2/pages/10-2-resistors-in-series-and-parallel)

### B03b · 并联电路 / Parallel Circuits

**G = 1/R₁ + 1/R₂     •     R = 1/G     •     I = I₁ + I₂ = VG**

上式假定所有开关闭合。稳恒直流（DC），理想电压源，导线电阻忽略，开关理想，电阻恒定且服从欧姆定律。读数即时更新，默认未模拟温升对电阻的影响、仪表的负载效应或读数噪声。

6 V 下两个开关均闭合，支路电流为 6/2 = 3 A 和 6/3 = 2 A。总电流为 5 A，R = 6/5 = 1.2 Ω，功率之和为 18 W + 12 W = 30 W。断开 S₁ 后 R₂ 中仍有 2 A。

代数解只受浮点精度和显示舍入限制。实际电源带载时端电压可能下降，应每次测量端电压并保持电阻温度稳定。

The displayed formulas assume closed switches. Steady DC, ideal voltage source, negligible wire resistance, perfect switches and constant ohmic loads. Readings are instantaneous. No heating feedback, meter loading or simulated noise by default.

Both switches closed at 6 V give 6/2 = 3 A and 6/3 = 2 A. The total is 5 A, so R = 6/5 = 1.2 Ω and 18 W + 12 W = 30 W. Opening S₁ leaves 2 A through R₂.

The algebraic solution has only floating-point and display rounding limits. A real supply can sag under load. Measure its terminal voltage each time and keep resistor temperatures stable.

**参数 / Settings**

|参数 / Parameter|Key|Min|Max|Step|Unit|
|---|---|---:|---:|---:|---|
|Source voltage / 电源电压|voltage|0|12|0.1|V|
|Resistance R₁ / 电阻 R₁|r1|1|100|1|Ω|
|Resistance R₂ / 电阻 R₂|r2|1|100|1|Ω|
|S₁ closed / S₁ 闭合|closed1|0|1|1|1|
|S₂ closed / S₂ 闭合|closed2|0|1|1|1|

**读数 / Readings** · t (s) · Source current / 电源电流 (A) · Equivalent R / 等效电阻 (Ω) · Voltage on R₁ / R₁ 两端电压 (V) · Voltage on R₂ / R₂ 两端电压 (V) · Current in R₁ / R₁ 中电流 (A) · Current in R₂ / R₂ 中电流 (A) · Power supplied / 电源输出功率 (W) · Power in R₁ / R₁ 消耗功率 (W) · Power in R₂ / R₂ 消耗功率 (W) · Conductance / 等效电导 (S)

[参考 / Further reading](https://openstax.org/books/university-physics-volume-2/pages/10-2-resistors-in-series-and-parallel)

### B04 · 电功率 / Electrical Power

**I = ℰ/(R + r)   •   V = IR   •   P = VI = I²R = V²/R   •   E = Pt**

电源电动势恒定，负载和内阻为恒定欧姆电阻，不考虑温升反馈与仪表分流。修改参数重新累计电能。

设 ℰ = 6 V，R = r = 3 Ω，则 I = 1 A，V = 3 V。负载功率 3 W，10 s 消耗 30 J，效率 50%。

恒功率解析模型只存在数值及显示舍入，默认未添加噪声。真实电池会升温，可缩短测量时间并监测电压。

Fixed DC emf and ohmic resistances. No temperature feedback or meter loading. An edit begins a fresh energy count.

At ℰ = 6 V and R = r = 3 Ω, I = 1 A and V = 3 V. The load receives 3 W, or 30 J in 10 s. Efficiency is 50%.

Exact constant-power model with display rounding and no added noise by default. Real batteries warm up. Use short runs and monitor their voltage.

**参数 / Settings**

|参数 / Parameter|Key|Min|Max|Step|Unit|
|---|---|---:|---:|---:|---|
|Load R / 负载电阻 R|load|0.5|20|0.1|Ω|
|Internal r / 内阻 r|internal|0.5|10|0.1|Ω|
|Source emf / 电源电动势|emf|1|12|0.1|V|

**读数 / Readings** · t (s) · Load energy / 负载消耗电能 (J) · Load power / 负载功率 (W) · Terminal voltage / 端电压 (V) · Current / 电流 (A) · Internal heating / 内阻热功率 (W) · Source power / 电源总功率 (W) · Efficiency / 效率 (%)

[参考 / Further reading](https://openstax.org/books/university-physics-volume-2/pages/9-5-electrical-energy-and-power)

### B05 · RC 电路 / RC Circuit

**τ = RC   •   Vcharge = U(1 − exp(−t/τ))   •   Vdischarge = U exp(−t/τ)**

理想直流元件，无漏电。切换模式重新计时，充电从零开始；放电从已预充至 U 并断开电源的状态开始。

取 1 kΩ 和 1 mF，τ = 1 s。取 U = 6 V，在 t = τ 时放电电压为 6/e ≈ 2.207 V，充电电压为 3.793 V。

指数解析式按采样时刻计算，默认无人工噪声。提高采样频率可缩小阈值所在区间。真实电压表会给电容器增加放电通路。

Ideal DC components without leakage. Switching resets time. Charging starts at zero. Discharge starts with a separate precharge to U, then the source is disconnected.

For 1 kΩ and 1 mF, τ = 1 s. At t = τ with U = 6 V, discharge gives 6/e ≈ 2.207 V and charging gives 3.793 V.

No synthetic noise by default. The exponential solution is evaluated at sample times. Faster sampling narrows the interval containing a crossing. A real meter can discharge the capacitor.

**参数 / Settings**

|参数 / Parameter|Key|Min|Max|Step|Unit|
|---|---|---:|---:|---:|---|
|Resistance / 电阻|resistance|1|5|0.1|kΩ|
|Capacitance / 电容|capacitance|0.5|3|0.1|mF|
|Supply / precharge / 电源或预充电压|voltage|1|12|0.1|V|
|Discharge / 放电|discharge|0|1|1|1|

**读数 / Readings** · t (s) · Capacitor voltage / 电容器电压 (V) · Current into + plate / 流入正极板的电流 (A) · Time constant / 时间常数 (s) · Plate charge / 正极板电荷量 (C) · Stored energy / 储存电能 (J) · Resistor heat / 电阻放热 (J) · Source work / 电源做功 (J)

[参考 / Further reading](https://openstax.org/books/university-physics-volume-2/pages/10-5-rc-circuits)

### B06 · 磁场 / Magnetic Fields

**Bwire = μ₀I/(2πρ)    •    Bbar = μ₀q/(4π) [rN/|rN|³ − rS/|rS|³]**

每次只选一种场源，忽略地磁。导线无限长。磁棒采用相距 8 cm 的等效磁极模型，q = 磁矩除以 0.08 m。向量 rN、rS 从各磁极指向外部探针。线条间距仅作示意。

3 A 电流垂直纸面向外，x = 0、y = 3 cm 时，B = 2 × 10⁻⁷ × 3/0.03 T = 20 µT，方向向左。

探针读数由场公式直接算出，默认未添加噪声。有限步长只影响磁棒场线绘制。实物实验要移开附近钢铁并测量背景磁场。

One source at a time. Ignore Earth’s field. Wire is infinitely long. Bar uses equivalent poles 8 cm apart with q = moment / 0.08 m. The vectors rN and rS point from each pole to the exterior probe. Line spacing is schematic.

At 3 A out of the page and x = 0, y = 3 cm, B = 2 × 10⁻⁷ × 3/0.03 T = 20 µT to the left.

Probe values use the field formula directly without noise by default. Finite steps affect only the drawn bar field lines. In practice remove nearby steel and measure the background field.

**参数 / Settings**

|参数 / Parameter|Key|Min|Max|Step|Unit|
|---|---|---:|---:|---:|---|
|Probe x / 探针横坐标|x|-12|12|0.5|cm|
|Probe y ↑ / 探针纵坐标 ↑|y|2|8|0.5|cm|
|Use straight wire / 切换为直导线|wire|0|1|1|1|
|Reverse polarity / 反向|reverse|0|1|1|1|
|Bar dipole moment / 磁棒磁矩|moment|0.02|0.2|0.01|A·m²|
|Wire current / 导线电流|current|0.5|10|0.5|A|

**读数 / Readings** · t (s) · Field magnitude / 磁感应强度大小 (µT) · Field x / 磁场水平分量 (µT) · Field y / 磁场竖直分量 (µT) · Bearing from +x ↺ / 从 +x 轴逆时针量角 (°)

[参考 / Further reading](https://openstax.org/books/university-physics-volume-2/pages/12-2-magnetic-field-due-to-a-thin-straight-wire)

### B07 · 电磁感应 / Electromagnetic Induction

**Φ = AB₀[1 + (x/a)²]⁻³ᐟ²   •   ℰ = −N dΦ/dt   •   x = x₀ + vt**

线圈法线为 +x，A = 0.001 m²，a = 0.10 m。以给定的平滑轴向场分布近似磁铁通过线圈的过程。各匝等效，高阻电表，速度恒定且忽略反作用。图中绕组为示意，终点读数取停止前瞬间。

第一组设置在 2 s 到达中心。Φ = 0.001 × 0.020 = 20 µWb，NΦ = 0.004 Wb·turn，此刻电动势为零。

电压由解析导数给出，默认不加噪声。采样过疏可能漏掉峰值。真实电表可能响应较慢，应比较多种扫过速度。

Coil normal is +x. A = 0.001 m² and a = 0.10 m. A smooth prescribed axial field profile approximates a passing magnet. Identical turns, high-impedance meter, constant speed, no back reaction. The winding drawing is symbolic. End readings are just before stopping.

With the first settings the centre is reached at 2 s. Φ = 0.001 × 0.020 = 20 µWb, NΦ = 0.004 Wb·turn, but the emf is zero.

An analytical derivative sets the voltage without noise by default. Coarse sampling misses peaks. A real meter may respond slowly, so compare sweeps at several speeds.

**参数 / Settings**

|参数 / Parameter|Key|Min|Max|Step|Unit|
|---|---|---:|---:|---:|---|
|Release x / 起始位置 x|initial|-0.2|0.2|0.01|m|
|Velocity → / 速度 →|speed|-0.15|0.15|0.01|m/s|
|Peak field / 峰值磁感应强度|field|5|40|1|mT|
|Turns N / 线圈匝数 N|turns|50|500|10|1|
|Reverse poles / 反转磁极|reverse|0|1|1|1|

**读数 / Readings** · t (s) · Induced emf / 感应电动势 (V) · Magnet position / 磁铁位置 (m) · Mean axial field / 平均轴向磁场 (T) · Flux per turn / 每匝磁通量 (Wb) · Flux linkage / 磁通链 (Wb·turn)

[参考 / Further reading](https://openstax.org/books/university-physics-volume-2/pages/13-1-faradays-law)

### C01 · 比热容 / Specific Heat Capacity

**mc ΔT = Pt − Qₗₒₛₜ     •     mc dT/dt = P − K ΔT**

金属块温度均匀，初温及室温均为 20 °C。铝和铜的比热容分别取 900 和 385 J/(kg·K)，忽略探头热容。只有加热功率大于 95 °C 时的散热功率才会触发停机。两者相等时温度逐渐接近 95 °C，读数可能因舍入而显示为 95 °C。

0.10 kg 铝块以 90 W 加热 10 s，K = 0，吸热 900 J。温升 900/(0.10 × 900) = 10 K，末温 30 °C。

默认不加传感器噪声，解析解显示时舍入。实际导线会带走热量，应为金属块隔热。

Uniform block starting at room temperature, 20 °C. Constant c of 900 for Al or 385 for Cu in J/(kg·K). No probe heat capacity. The 95 °C stop is reached only if power exceeds the loss at that temperature. At equality the display may round to 95 °C as heating slows.

Al, 0.10 kg, 90 W for 10 s with K = 0 gives 900 J. ΔT = 900/(0.10 × 900) = 10 K, so T = 30 °C.

Sensor noise is off by default. The analytic solution rounds on display. Real heater leads can carry away energy. Insulate the block.

**参数 / Settings**

|参数 / Parameter|Key|Min|Max|Step|Unit|
|---|---|---:|---:|---:|---|
|Block mass / 金属块质量|mass|0.05|0.5|0.01|kg|
|Heater / 加热功率|heater|10|150|1|W|
|Copper instead of Al / 换用铜块（默认铝）|copper|0|1|1|1|
|Loss coefficient / 散热系数|loss|0|2|0.01|W/K|

**读数 / Readings** · t (s) · Temperature / 温度 (°C) · Heat supplied / 输入热量 (J) · Energy stored / 内能增加 (J) · Heat lost / 散失热量 (J) · Net heating rate / 净吸热功率 (W) · Specific heat / 比热容 (J/(kg·K))

[参考 / Further reading](https://openstax.org/books/university-physics-volume-2/pages/1-4-heat-transfer-specific-heat-and-calorimetry)

### C02 · 冷却曲线 / Cooling Curve

**ΔT = (T₀ − Tₐ) exp(−t/τ)     •     τ = C/K**

两杯水均混合均匀，每杯含容器的等效热容为 200 J/K。式中 K 为被测杯的有效热导。加保温套后 K 降至裸杯热导的四分之一。室温固定，忽略蒸发。

裸杯 τ = 200/4 = 50 s。经过 50 s 后，T = 20 + 60/e ≈ 42.07 °C。保温杯 τ = 200 s。

默认不加噪声。对数温差比直接用 −t/τ 计算，不使用舍入后的读数。实际探头可能有延迟，读数前轻轻搅拌。

Each well-mixed sample and cup has effective heat capacity C = 200 J/K. K is the effective thermal conductance of the measured cup. A sleeve reduces K to a quarter of the bare value. Ambient temperature is fixed. No evaporation.

For the bare cup τ = 200/4 = 50 s. After 50 s, T = 20 + 60/e ≈ 42.07 °C. The jacket gives τ = 200 s.

Noise is off by default. The log ratio uses −t/τ before rounding. A real temperature probe may lag. Stir gently before reading.

**参数 / Settings**

|参数 / Parameter|Key|Min|Max|Step|Unit|
|---|---|---:|---:|---:|---|
|Initial temperature / 初温|start|45|95|1|°C|
|Ambient / 室温|room|5|40|1|°C|
|Bare conductance / 裸杯热导|transfer|0.5|10|0.1|W/K|
|Foam jacket / 加泡沫保温层|jacket|0|1|1|1|

**读数 / Readings** · t (s) · Temperature / 温度 (°C) · Comparison cup / 对照杯温度 (°C) · Above ambient / 高于室温 (K) · Heat loss rate / 散热功率 (W) · Heat lost / 散失热量 (J) · Time constant / 时间常数 (s) · ln(ΔT / ΔT₀) / 对数温差比 (1)

[参考 / Further reading](https://openstax.org/books/university-physics-volume-2/pages/1-6-mechanisms-of-heat-transfer)

### C03 · 物态变化 / Change of State

**|Q| = Pt     •     |Qₚₕₐₛₑ| = m L     •     Qₗᵢq = m c ΔT**

1 个标准大气压下的纯水，处于相平衡。从 0 °C 冰到 100 °C 蒸汽，或反向变化。熔化潜热 334 kJ/kg，汽化潜热 2256 kJ/kg，液态比热容 4180 J/(kg·K)。质量守恒，柱高表示质量分数。

熔化需 0.010 × 334000 = 3340 J。500 W 下需要 6.68 s。仅汽化过程需要 45.12 s。

默认不加测量噪声。采样可能错过平台边界，可提高采样频率。实际杂质及压强变化会改变相变温度。

Pure water at 1 atm in equilibrium. Ice at 0 °C to steam at 100 °C or the reverse. Lf = 334 kJ/kg, Lv = 2256 kJ/kg, c = 4180 J/(kg·K). No mass escapes. The bars show mass fractions.

Melting requires 0.010 × 334000 = 3340 J. At 500 W it takes 6.68 s. Vaporization alone takes 45.12 s.

Measurement noise is off by default. Sampling may miss a plateau boundary. Increase the sampling rate. Real impurities and pressure changes shift these temperatures.

**参数 / Settings**

|参数 / Parameter|Key|Min|Max|Step|Unit|
|---|---|---:|---:|---:|---|
|Water mass / 水的总质量|mass|0.005|0.05|0.001|kg|
|Heat transfer rate / 传热功率|rate|100|1000|10|W|
|Cool from steam / 从蒸汽开始冷却|reverse|0|1|1|1|

**读数 / Readings** · t (s) · Temperature / 温度 (°C) · Heat supplied / 输入热量 (J) · Solid mass fraction / 固体质量分数 (%) · Liquid mass fraction / 液体质量分数 (%) · Vapour mass fraction / 气体质量分数 (%) · Specific enthalpy / 比焓 (kJ/kg)

[参考 / Further reading](https://openstax.org/books/university-physics-volume-2/pages/1-5-phase-changes)

### C04 · 气体定律 / Gas Laws

**pV = nRT     •     1 kPa·L = 1 J**

理想气体处于平衡态，以 300 K、100 kPa、1 L 确定 nR = 1/3 J/K。无活塞摩擦、无泄漏，忽略状态转换时间。

300 K 下 pV = 100 J。体积从 1 L 增至 2 L 时，压强从 100 kPa 降至 50 kPa。

默认对读数进行显示舍入，不加合成噪声。实际实验须用绝对压强，压缩后等待热平衡。

Equilibrium states of an ideal gas with nR = 1/3 J/K, set by 100 kPa and 1 L at 300 K. No piston friction or leaks. No transition time is modeled.

At 300 K, pV = 100 J. Changing from 1 L to 2 L lowers pressure from 100 kPa to 50 kPa.

By default the display rounds the result without adding noise. In practice use absolute pressure and wait for thermal equilibrium after compression.

**参数 / Settings**

|参数 / Parameter|Key|Min|Max|Step|Unit|
|---|---|---:|---:|---:|---|
|Absolute temperature / 绝对温度|temperature|225|450|1|K|
|Volume setting / 设定体积|volume|0.5|2|0.01|L|
|Pressure setting / 设定压强|pressure|75|150|1|kPa|
|Use pressure setting / 改为指定压强|loaded|0|1|1|1|

**读数 / Readings** · t (s) · Absolute pressure / 绝对压强 (kPa) · Gas volume / 气体体积 (L) · 1 / volume / 体积倒数 (L⁻¹) · Pressure × volume / 压强 × 体积 (J) · pV / T / pV / T (J/K)

[参考 / Further reading](https://openstax.org/books/university-physics-volume-2/pages/2-1-molecular-model-of-an-ideal-gas)

### C05 · 热传导 / Thermal Conduction

**Φ = −kA ∂T/∂x     •     Φₛₜₑₐdy = kA(Tₕ − T𝚌)/L**

一维导热，侧面绝热，截面积 1 cm²，两端恒温。铝、铜的热导率分别取 205、400 W/(m·K)，体积热容分别取 2.43、3.45 MJ/(m³·K)。瞬态初温比稳态低一个正弦形温差。

0.10 m 铝杆两端温差 60 K，稳态 Φ = 205 × 0.0001 × 60/0.10 = 12.3 W，中点温度 50 °C。

默认不加探头噪声。探头步长限制定位分辨率。实际侧面散热会使稳态曲线弯曲，应给杆隔热。

One-dimensional insulated sides, A = 1 cm². Fixed ends. Al and Cu have k = 205 and 400 W/(m·K) and volumetric heat capacities 2.43 and 3.45 MJ/(m³·K). Transient mode starts below the steady profile with a sinusoidal deficit.

Steady Al at 0.10 m and a 60 K difference gives Φ = 205 × 0.0001 × 60/0.10 = 12.3 W. The midpoint is at 50 °C.

Probe noise is off by default. Probe steps limit position resolution. Real side losses bend the steady profile, so insulate the rod.

**参数 / Settings**

|参数 / Parameter|Key|Min|Max|Step|Unit|
|---|---|---:|---:|---:|---|
|Probe position / 探头位置|probe|0|100|1|%|
|Rod length / 杆长|length|0.05|0.3|0.01|m|
|Hot end / 热端温度|hot|50|100|1|°C|
|Cold end / 冷端温度|cold|0|40|1|°C|
|Copper instead of Al / 换用铜杆（默认铝）|copper|0|1|1|1|
|Transient heating / 瞬态升温|transient|0|1|1|1|

**读数 / Readings** · t (s) · Temperature / 温度 (°C) · From hot end / 距热端 (m) · Local gradient / 局部温度梯度 (K/m) · Local heat rate → / 局部热流率 → (W) · Conductivity / 热导率 (W/(m·K)) · Mode time constant / 模态时间常数 (s)

[参考 / Further reading](https://openstax.org/books/university-physics-volume-2/pages/1-6-mechanisms-of-heat-transfer)

### D01 · 光的反射 / Reflection

**r = i   •   ∠(rays) = 2i   •   Δ direction = 180° − 2i**

镜面平直、静止，只发生理想镜面反射（specular reflection）。图示同一平面内的光线方向，线宽和亮度仅作示意。

当 i = 30° 时，r = 30°。两光线夹角为 60°，传播方向改变 120°。

刻度间隔为 5°，按光束中心估读。实物量角器若有偏转会引入系统误差。模型直接计算，无时间步长误差，默认不加人为噪声。

Ideal specular reflection from a stationary flat surface. The diagram shows ray directions in a single plane. Beam width and brightness are illustrative.

At i = 30°, r = 30°. The arms enclose 60° and the beam turns through 120°.

Scale ticks are 5° apart. Estimate between ticks and use the beam centre. A rotated protractor can bias real readings. Direct calculation avoids time stepping error. Simulated noise is off by default.

**参数 / Settings**

|参数 / Parameter|Key|Min|Max|Step|Unit|
|---|---|---:|---:|---:|---|
|Incidence angle / 入射角|angle|0|89.9|0.1|°|

**读数 / Readings** · t (s) · Reflection angle / 反射角 (°) · Ray separation / 两光线夹角 (°) · Change in direction / 传播方向改变角 (°)

[参考 / Further reading](https://openstax.org/books/university-physics-volume-3/pages/1-2-the-law-of-reflection)

### D02 · 光的折射 / Refraction

**n₁ sin i = n₂ sin t   •   sin c = n₂/n₁  (n₁ > n₂)**

单色光、均匀各向同性介质和平面界面。空气、水和玻璃的预设折射率是示例值。未绘出临界角以下的部分反射，也不模拟倏逝场和光强。

取 n₁ = 1、n₂ = 1.5、i = 30°，则 sin t = 1/3，t ≈ 19.47°。交换介质后 c = arcsin(2/3) ≈ 41.81°。

接近临界角时，入射角的小误差会显著改变 t。拟合应使用未舍入的正弦值。直接计算仅有浮点舍入误差，默认不加读数噪声。实际折射率还取决于光的颜色与温度。

Monochromatic rays, homogeneous isotropic media and a plane interface. Air, water and glass presets are examples. Partial reflection below c, evanescent fields and intensities are omitted.

With n₁ = 1, n₂ = 1.5 and i = 30°, sin t = 1/3 and t ≈ 19.47°. Reverse the media to find c = arcsin(2/3) ≈ 41.81°.

Near c, a small error in incidence can produce a large change in t. Use unrounded sines for fits. Direct evaluation only incurs floating-point rounding, with no synthetic reading noise by default. Real indices depend on colour and temperature.

**参数 / Settings**

|参数 / Parameter|Key|Min|Max|Step|Unit|
|---|---|---:|---:|---:|---|
|Incidence angle / 入射角|angle|0|89.9|0.1|°|
|Incident index n₁ / 入射介质折射率 n₁|n1|1|2.5|0.001|1|
|Exit index n₂ / 第二介质折射率 n₂|n2|1|2.5|0.001|1|

**读数 / Readings** · t (s) · Refraction angle / 折射角 (°) · Critical angle / 临界角 (°) · Total reflection (1 = yes) / 全反射（1 = 是） (1) · sin i / sin i (1) · sin t / sin t (1)

[参考 / Further reading](https://openstax.org/books/university-physics-volume-3/pages/1-3-refraction)

### D03 · 全反射与导光 / Total Internal Reflection

**sin c = n₂/n₁ (n₁ > n₂)     •     Pₙ = P₀ Rᴺ**

单光线、平直无损界面和均匀各向同性介质。侧漏光不返回，忽略干涉和吸收。理想探测器在末端内侧截获光线，角点也算到达末端。

芯层 1.5、包层 1 时 c ≈ 41.81°。45° 时光线在距入口 20、60、100、140 mm 处反射。R = 1，末端得到全部 10 mW。

角度步长为 0.1°，只能夹逼临界角。实际粗糙表面和光束发散会降低传输效率。图中弱光束已增强显示。

One ray, flat lossless walls, uniform isotropic media and no returning side leakage. An ideal detector intercepts the ray just inside the end, including at a corner. Ignore interference and absorption.

For n₁ = 1.5 and n₂ = 1, c ≈ 41.81°. At 45° the ray strikes at 20, 60, 100 and 140 mm. R = 1, so all 10 mW reach the end.

A 0.1° control step brackets the onset. Real surface roughness and a finite beam spread reduce transmission. The schematic exaggerates weak rays.

**参数 / Settings**

|参数 / Parameter|Key|Min|Max|Step|Unit|
|---|---|---:|---:|---:|---|
|Internal incidence / 内部入射角|angle|10|82|0.1|°|
|Core index / 芯层折射率|core|1.2|2|0.001|1|
|Cladding index / 包层折射率|outside|1|1.8|0.001|1|
|p polarization (off = s) / p 偏振（关为 s）|parallel|0|1|1|1|
|Input power / 入射功率|input|1|20|0.1|mW|

**读数 / Readings** · t (s) · End power / 末端功率 (mW) · Escaped power / 侧漏功率 (mW) · Wall hits / 界面接触次数 (1) · Reflectance per hit / 单次反射率 (%) · Power retained / 功率保留率 (%) · Critical angle / 临界角 (°) · Refraction angle / 折射角 (°) · TIR (1 = yes) / 全反射（1 = 是） (1)

[参考 / Further reading](https://openstax.org/books/university-physics-volume-3/pages/1-4-total-internal-reflection)

### D04 · 透镜成像 / Lens & Image Formation

**1/f = 1/u + 1/v   •   m = −v/u   •   h′ = mh**

空气中的薄透镜，采用近轴近似。凸透镜焦距 f 为正，凹透镜为负。光屏后方的光线表示移走光屏后光的预期传播路径。忽略衍射、透镜厚度和像差。

当 f = 0.100 m、u = 0.300 m 时，1/v = (10 − 10/3) m⁻¹，故 v = 0.150 m，m = −0.5。像倒立，高 2.5 mm。

光屏步长为 5 mm，应夹逼最佳成像位置，未必能将光斑调为零。物距接近焦距时，像距对物距极敏感。模型直接计算，默认不加测量噪声。实物成像清晰度还受光轴对准情况和像差限制。

Thin lens in air with paraxial rays. The sign of f is positive for a converging lens and negative for a diverging lens. The ray paths beyond the screen predict where light would travel if the screen were removed. No diffraction, lens thickness or aberrations.

With f = 0.100 m and u = 0.300 m, 1/v = (10 − 10/3) m⁻¹. Hence v = 0.150 m and m = −0.5. The image is inverted and 2.5 mm tall.

Screen settings are 5 mm apart. Bracket the best focus instead of assuming a zero spot is reachable. Near u = f, v is very sensitive to u. The model uses direct arithmetic with no measurement noise by default. Real alignments and aberrations limit sharpness.

**参数 / Settings**

|参数 / Parameter|Key|Min|Max|Step|Unit|
|---|---|---:|---:|---:|---|
|Focal length \|f\| / 焦距绝对值 \|f\||focal|0.1|0.25|0.005|m|
|Object distance u / 物距 u|object|0.08|0.6|0.005|m|
|Screen distance d / 光屏距离 d|screen|0.02|0.6|0.005|m|
|Diverging lens / 凹透镜|diverging|0|1|1|1|

**读数 / Readings** · t (s) · Image distance v / 像距 v (m) · Magnification / 放大率 (1) · Signed image height / 带符号像高 (m) · Spot diameter on screen / 光屏上光斑直径 (m) · 1/u / 1/u (m⁻¹) · 1/v / 1/v (m⁻¹) · Signed focal length / 带符号焦距 (m)

[参考 / Further reading](https://openstax.org/books/university-physics-volume-3/pages/2-4-thin-lenses)

### E01 · 波的基本性质 / Wave Properties

**v = fλ    T = 1/f    ξ(x,t) = A cos[2π(ft − x/λ)]**

假定匀质无损介质中的行波。选择 f 与 λ 即设定介质波速。探头跟踪平衡位置为 x 的质点。两种视图中的蓝线均放大表示位移。

λ = 1 m 且 f = 2 Hz 时，波速为 2 m/s，周期为 0.5 s。

默认不加测量噪声。稀疏采样会使峰值时刻看似移动。用 60 Hz 采样并对多个周期取平均。

Uniform, lossless travelling wave. Selecting f and λ sets the wave speed in the medium. The probe follows the particle whose equilibrium position is x. The blue curve magnifies displacement in both views.

With λ = 1 m and f = 2 Hz, v = 2 m/s and T = 0.5 s.

Sensor noise is off by default. Sparse sampling shifts apparent peaks. Use 60 Hz and average over several periods.

**参数 / Settings**

|参数 / Parameter|Key|Min|Max|Step|Unit|
|---|---|---:|---:|---:|---|
|Frequency / 频率|frequency|0.5|3|0.1|Hz|
|Wavelength / 波长|wavelength|0.5|2|0.05|m|
|Amplitude / 振幅|amplitude|0.005|0.05|0.005|m|
|Probe position / 探头位置|probe|0|4|0.02|m|
|Longitudinal / 纵波|longitudinal|0|1|1|1|

**读数 / Readings** · t (s) · Probe displacement / 探头处位移 (m) · Wave speed / 波速 (m/s) · Period / 周期 (s) · Particle velocity / 质点速度 (m/s)

[参考 / Further reading](https://openstax.org/books/university-physics-volume-1/pages/16-1-traveling-waves)

### E02 · 波的干涉 / Wave Interference

**ξ = ξ₁ + ξ₂    R² = A² + B² + 2AB cos Δφ**

同向传播的相干平面波，振动方向及频率相同，波速 2 m/s。三条轨迹对应相同位置的两列分波及合波。忽略扩散、损耗及波源间的耦合。

A = B = 0.03 m 时，同相合振幅为 0.06 m，反相为零。相差 90° 时约为 0.04243 m。

默认不加随机噪声。相位调节步长为 5°。在极小值附近，将计算振幅与整个周期的采样对照。

Co-propagating coherent plane waves with the same polarization, frequency and speed 2 m/s. The three strips show contributions and sum at matching positions. No spreading, loss or source coupling.

A = B = 0.03 m gives R = 0.06 m at 0°, and zero at 180°. At 90°, R ≈ 0.04243 m.

Random noise is off by default. Phase settings have 5° increments. Near a minimum compare the calculated amplitude with a full cycle of samples.

**参数 / Settings**

|参数 / Parameter|Key|Min|Max|Step|Unit|
|---|---|---:|---:|---:|---|
|B phase lead / B 超前相位|phase|0|360|5|°|
|Amplitude A / A 振幅|a|0|0.04|0.001|m|
|Amplitude B / B 振幅|b|0|0.04|0.001|m|
|Frequency / 频率|frequency|0.5|3|0.1|Hz|
|Probe position / 探头位置|probe|0|4|0.02|m|

**读数 / Readings** · t (s) · Probe displacement / 探头处位移 (m) · A displacement / A 位移 (m) · B displacement / B 位移 (m) · Resultant amplitude / 合振幅 (m) · Wavelength / 波长 (m)

[参考 / Further reading](https://openstax.org/books/university-physics-volume-1/pages/16-5-interference-of-waves)

### E03 · 驻波 / Standing Waves

**λ = 2L/q    f₀ = v/λ    R = D/√[(1 − r²)² + (2ζr)²]    r = f/f₀**

线性弦上波速为 2 m/s。正弦分布驱动力只激发所选模态，仅显示稳态响应。D 是同样峰值力产生的静态形变幅值，阻尼比 ζ = 0.10。虚线为放大的包络。

两端固定、m = 2、L = 1 m 时，λ = 1 m，f₀ = 2 Hz。驱动频率为 f₀ 且 D = 3 mm 时，波腹振幅为 15 mm。

模型忽略暂态衰减，默认不加测量噪声。高频时宜用 60 Hz 采样，在峰值附近细调频率。

Linear string, v = 2 m/s. Distributed sinusoidal forcing matches one mode. Only the steady response is shown. D is the static deflection amplitude for the same peak force, ζ = 0.10. Dashed curves magnify the envelope.

With both ends fixed, m = 2 and L = 1 m, λ = 1 m and f₀ = 2 Hz. At f = f₀, D = 3 mm gives R = 15 mm.

The model omits transient decay. Noise is off by default. Use 60 Hz sampling for faster modes and small frequency steps near the peak.

**参数 / Settings**

|参数 / Parameter|Key|Min|Max|Step|Unit|
|---|---|---:|---:|---:|---|
|Drive frequency / 驱动频率|drive|0.1|6|0.01|Hz|
|Mode number / 模态序号|mode|1|5|1|1|
|String length / 弦长|length|1|2|0.05|m|
|Static deflection / 静态形变幅值|forceScale|0.5|4|0.1|mm|
|Free right end / 右端自由|free|0|1|1|1|
|Probe position / 探头相对位置|position|0|100|1|%|

**读数 / Readings** · t (s) · Probe displacement / 探头处位移 (m) · Natural frequency / 固有频率 (Hz) · Response peak / 响应峰值频率 (Hz) · Mode wavelength / 模态波长 (m) · Antinode amplitude / 波腹振幅 (m) · Node spacing λ/2 / 相邻波节间距 λ/2 (m) · First antinode / 第一波腹位移 (m)

[参考 / Further reading](https://openstax.org/books/university-physics-volume-1/pages/16-6-standing-waves-and-resonance)

### E04 · 单缝衍射 / Single-slit Diffraction

**β = πa sin θ/λ    I/I₀ = (sin β/β)²    W = 2L tan[asin(λ/a)]**

标量远场模型，均匀光垂直照射长狭缝。每次实验以各自中央光强归一化。屏幕示意色与亮度便于观察，蓝线表示定量强度比。

当 λ = 500 nm、a = 0.1 mm、L = 1 m，sin θ₁ = 0.005。第一级暗纹约在 ±5 mm，中央亮纹宽度约为 10 mm。

默认不加探测器噪声。0.1 mm 的步长可能错过光强零点。远场近似忽略近场结构。

Scalar far-field model, uniform illumination at normal incidence and a long slit. Intensity is normalized to the central value in each trial. Illustrative screen colour and brightness are for visibility. The blue curve gives the ratio.

At λ = 500 nm, a = 0.1 mm and L = 1 m, sin θ₁ = 0.005. The first minima are near ±5 mm and W ≈ 10 mm.

Detector noise is off by default. A 0.1 mm step can miss a true zero. The far-field approximation omits near-field structure.

**参数 / Settings**

|参数 / Parameter|Key|Min|Max|Step|Unit|
|---|---|---:|---:|---:|---|
|Detector offset / 探测器偏移|offset|-50|50|0.1|mm|
|Wavelength / 波长|light|450|700|5|nm|
|Slit width / 缝宽|width|0.05|0.15|0.005|mm|
|Screen distance / 屏距|distance|1|2|0.05|m|

**读数 / Readings** · t (s) · Relative intensity / 相对光强 (1) · Detector angle / 探测角 (°) · First dark fringe / 第一级暗纹位置 (mm) · Central width / 中央亮纹宽度 (mm)

[参考 / Further reading](https://openstax.org/books/university-physics-volume-3/pages/4-2-intensity-in-single-slit-diffraction)

### E05 · 多普勒效应 / Doppler Effect

**λ = (c − n vₛ)/f    f′ = (c − n vₒ)/λ**

空气静止，声速 340 m/s，两者沿同一直线亚声速运动。计时前已发声。视图跟随声源，边缘箭头表示观察者已移出视野。重合瞬间不定义接收侧频率与波长。

声源以 +40 m/s 接近静止观察者时，f′ = 1.5 × 340/300 = 1.7 Hz。经过后 f′ = 1.5 × 340/380 ≈ 1.342 Hz。

模型忽略衰减和风，默认不加测量噪声。采样可能错过波峰或重合时刻。用 60 Hz 采样减小计时误差。

Still air, c = 340 m/s, collinear subsonic motion. Emission began before t = 0. The view follows the source. Arrows at the edge indicate an off-screen observer. At coincidence the side-dependent frequency and wavelength are undefined.

At +40 m/s toward a stationary listener, f′ = 1.5 × 340/300 = 1.7 Hz. After passing, f′ = 1.5 × 340/380 ≈ 1.342 Hz.

The model omits attenuation and wind. Noise is off by default. Sampling can miss a crest or exact coincidence. Use 60 Hz to reduce timing error.

**参数 / Settings**

|参数 / Parameter|Key|Min|Max|Step|Unit|
|---|---|---:|---:|---:|---|
|Source velocity → / 声源速度 →|source|-60|60|1|m/s|
|Observer velocity → / 观察者速度 →|observer|-60|60|1|m/s|
|Emission frequency / 发射频率|tone|0.5|3|0.1|Hz|
|Initial separation / 初始间距|gap|100|500|5|m|

**读数 / Readings** · t (s) · Received signal / 接收信号 (1) · Received frequency / 接收频率 (Hz) · Local wavelength / 接收侧波长 (m) · Observer minus source / 观察者相对声源位置 (m) · Source position / 声源位置 (m) · Observer position / 观察者位置 (m)

[参考 / Further reading](https://openstax.org/books/university-physics-volume-1/pages/17-7-the-doppler-effect)

### F01 · 液体压强 / Liquid Pressure

**p − p₀ = ρgh     •     p = p₀ + ρgh**

液体静止、密度均匀，重力加速度恒定。理想探头测量中心点的压强，无流动和黏滞效应。

水下 1 m 的表压为 1000 × 9.81 × 1 = 9810 Pa。加上 101325 Pa，绝对压强为 111135 Pa。

默认不加噪声，解析结果显示时会舍入。真实实验应在液面处校准表压零点，平视刻度读深度。

Static, uniform liquid in constant gravity. The ideal probe senses pressure at its centre. Viscosity and flow play no role.

In water at 1 m, 1000 × 9.81 × 1 = 9810 Pa. Adding 101325 Pa gives 111135 Pa.

Noise is off by default. The display rounds the analytic result. For a real probe, zero at the surface and read the depth scale at eye level.

**参数 / Settings**

|参数 / Parameter|Key|Min|Max|Step|Unit|
|---|---|---:|---:|---:|---|
|Probe depth / 探头深度|depth|0|3|0.01|m|
|Liquid density / 液体密度|density|600|1500|5|kg/m³|
|Gravity / 重力加速度|gravity|1|20|0.01|m/s²|
|Surface pressure / 液面大气压|surface|70000|110000|25|Pa|

**读数 / Readings** · t (s) · Gauge pressure / 表压 (Pa) · Absolute pressure / 绝对压强 (Pa)

[参考 / Further reading](https://openstax.org/books/university-physics-volume-1/pages/14-1-fluids-density-and-pressure)

### F02 · 浮力 / Buoyancy

**B = ρgV_displaced     •     B + N = mg**

仅显示最终平衡状态，溢流保持液面高度不变。悬浮的物块可停在任意完全浸没的深度。下沉物块落在网架上，底面仍能接触液体。

1 kg 的物块排开 1 L 水，浮力为 1000 × 9.81 × 0.001 = 9.81 N，等于物重。

力的条形图以每次实验的物重为基准。跨组比较应使用数值，显示时有舍入。实际入水时应除去附着气泡，以免额外增加浮力。

Only final equilibrium is shown. The liquid level is fixed by overflow. A neutral block can stay at any submerged depth. A sunk block rests on a mesh that lets water underneath.

A 1 kg block displacing 1 L of water receives 1000 × 9.81 × 0.001 = 9.81 N of buoyancy, equal to its weight.

Force bars scale to each trial’s weight. Compare numeric readings across trials. Rounding affects displayed values. In water remove trapped bubbles to reduce extra lift.

**参数 / Settings**

|参数 / Parameter|Key|Min|Max|Step|Unit|
|---|---|---:|---:|---:|---|
|Block mass / 物块质量|mass|0.1|3|0.01|kg|
|Block volume / 物块体积|volume|0.25|2|0.01|L|
|Liquid density / 液体密度|density|600|1500|5|kg/m³|
|Gravity / 重力加速度|gravity|1|20|0.01|m/s²|

**读数 / Readings** · t (s) · Block density / 物块密度 (kg/m³) · Displaced volume / 排液体积 (L) · Buoyant force ↑ / 浮力 ↑ (N) · Weight ↓ / 重力 ↓ (N) · Mesh reaction ↑ / 网架支持力 ↑ (N) · Submerged / 浸入比例 (%)

[参考 / Further reading](https://openstax.org/books/university-physics-volume-1/pages/14-4-archimedes-principle-and-buoyancy)

### F03 · 密度测量 / Density Measurement

**ΔV = V₂ − V₁     •     ρ = (M − z) / ΔV**

细夹具使轻质样品也完全浸没，夹具体积忽略不计。样品不吸水、不溶解。读数舍入到最近分度，默认不加随机噪声。

54 g 除以 (70 − 50) mL 得到 2.7 g/mL，即 2700 kg/m³。

单次读数的舍入误差至多半个分度，两次体积读数之差的误差至多一个分度。可选用更细的刻度，在真实实验中平视凹液面最低处。

The holder keeps even light samples fully submerged and its volume is negligible. The sample neither absorbs water nor dissolves. Readings round to the nearest division without added noise by default.

54 g divided by (70 − 50) mL gives 2.7 g/mL, equivalent to 2700 kg/m³.

Each reading has a rounding bound of half a division. Two volume readings give a worst-case difference error of one division. Use a finer scale and read a real meniscus at eye level.

**参数 / Settings**

|参数 / Parameter|Key|Min|Max|Step|Unit|
|---|---|---:|---:|---:|---|
|Sample mass / 样品质量|mass|20|200|0.1|g|
|Sample volume / 样品体积|volume|10|45|0.1|mL|
|Water volume / 初始水量|initial|30|50|0.1|mL|
|Balance offset / 天平零点偏移|zero|-2|2|0.1|g|
|Balance division / 天平分度值|balanceStep|0.1|1|0.1|g|
|Cylinder division / 量筒分度值|cylinderStep|0.5|2|0.5|mL|

**读数 / Readings** · t (s) · Balance reading / 天平读数 (g) · Before immersion / 浸入前 (mL) · After immersion / 浸入后 (mL) · Displaced volume / 排水体积 (mL) · Raw density / 未校正密度 (kg/m³) · Corrected density / 校正后密度 (kg/m³) · Lower bound / 密度下限 (kg/m³) · Upper bound / 密度上限 (kg/m³)

[参考 / Further reading](https://openstax.org/books/university-physics-volume-1/pages/14-1-fluids-density-and-pressure)

### F04 · 液压系统 / Hydraulic Systems

**p = F₁/A₁ = F₂/A₂     A₁s₁ = A₂s₂     F₁s₁ = F₂s₂**

恒定外力与匹配负载下的准静态行程。忽略液面高度差产生的压强、液体压缩、泄漏与密封摩擦。两活塞外侧大气压相同。箭头仅表示方向。

当 A₁ = 5 cm²、A₂ = 20 cm²、F₁ = 20 N、s₁ = 8 cm 时，p = 40 kPa，F₂ = 80 N，s₂ = 2 cm。两端传递的功均为 1.6 J。

模型显示读数时舍入，默认不添加测量噪声。实际气泡与泄漏会减小行程，读数前应检查是否有残留空气。

Quasistatic strokes under constant applied force and a matching load. Neglect hydrostatic head, liquid compression, leakage and seal friction. Both pistons see the same atmospheric pressure. Arrow lengths indicate direction only.

At A₁ = 5 cm², A₂ = 20 cm², F₁ = 20 N and s₁ = 8 cm, p = 40 kPa, F₂ = 80 N and s₂ = 2 cm. Each end transfers 1.6 J.

The model rounds for display without adding measurement noise by default. Real air bubbles and leaks can reduce travel. Check for trapped air before taking readings.

**参数 / Settings**

|参数 / Parameter|Key|Min|Max|Step|Unit|
|---|---|---:|---:|---:|---|
|Input area A₁ / 输入活塞面积 A₁|small|1|10|0.5|cm²|
|Output area A₂ / 输出活塞面积 A₂|large|10|40|1|cm²|
|Input force / 输入力|force|0|100|1|N|
|Input travel ↓ / 输入位移 ↓|stroke|0|10|0.1|cm|

**读数 / Readings** · t (s) · Output force ↑ / 输出力 ↑ (N) · Gauge pressure / 表压 (Pa) · Output travel ↑ / 输出位移 ↑ (cm) · Area ratio A₂/A₁ / 面积比 A₂/A₁ (1) · Transferred volume / 转移液体体积 (mL) · Input work / 输入功 (J) · Output work / 输出功 (J)

[参考 / Further reading](https://openstax.org/books/university-physics-volume-1/pages/14-3-pascals-principle-and-hydraulics)

# Physics Atlas · 工作台核对表

1.1.0-rc.1 公开源码候选快照。B03a 与 B03b 共享 B03，A09 为补充。代码路径相对 src，模块目录中的 models、scenes、lessons 分别对应计算、显示和教学。基础组使用 engine/index.ts、instruments/Scene.tsx 与 education/index.ts。模型、单位、假设、步骤和来源见 [双语索引](content.md) 的对应编号。

1 表示有相应功能和测试用例，破折号表示未提供独立互动课。此表描述功能范围。公开源码快照的验证范围见[构建说明](release.md)。

|路线图|工作台 ID|模块|模型 / 手动观测轴|自由 / 引导卡 / 互动课|测验变量 X → Y|默认模拟探头|测量 / 存档 / 导出|风险与验收动作|
|---|---|---|---|---|---|---|---|---|
|A01|`fall`|基础组|s = v₀t + ½gt²     •     v = v₀ + gt · t → velocity|1 / 1 / —|p.mass → acceleration|velocity|1 / 1 / 1|阻力换向与极端步长|
|A02|`projectile`|modules/dynamics|aₓ = −kvₓ     aᵧ = −g − kvᵧ     k = 0 ⇒ x = u cos θ · t, y = h + u sin θ · t − gt²/2 · p.angle → range|1 / 1 / —|p.angle → range|range|1 / 1 / 1|地面零时长|
|A03|`newton`|modules/dynamics|ΣF = F + f = ma     v = at     x = at²/2 · net → acceleration|1 / 1 / —|net → acceleration|acceleration|1 / 1 / 1|净力与摩擦转折|
|A04|`spring`|基础组|\|F\| = kx     •     mg = kxₑ     •     E = ½kx² · equilibrium → weight|1 / 1 / —|weight → equilibrium|weight|1 / 1 / 1|弹性上限与平衡伸长|
|A05|`pendulum`|基础组|T ≈ 2π√(L/g)     •     T² ≈ (4π²/g)L · t → angle|1 / 1 / —|p.length → period|angle|1 / 1 / 1|大角周期与步长收敛|
|A06|`collision`|modules/mechanics|Σp = m₁v₁ + m₂v₂     •     Eₖ = ½mv²     •     v₂ − v₁ = e(u₁ − u₂) · p.restitution → loss|1 / 1 / 1|p.restitution → loss|v1|1 / 1 / 1|动量及动能损失|
|A07|`lever`|基础组|\|τ\| = Fd     •     Στ = 0     •     ΣF = 0 · p.left → net|1 / 1 / —|p.right → net|net|1 / 1 / 1|支点两侧符号|
|A08|`incline`|modules/mechanics|N = mg cos θ     •     D = mg sin θ + F     •     ma = D + f · p.angle → acceleration|1 / 1 / —|p.angle → acceleration|acceleration|1 / 1 / 1|静滑边界|
|A09|`energy`|modules/energy|K + U = ½mv² + mgh = mgH     •     N = m(v²/R + g cos θ) · height → kinetic|1 / 1 / —|height → kinetic|speed|1 / 1 / 1|离轨与回转临界|
|B01|`ohm`|基础组|V = IR     •     P = VI · voltage → current|1 / 1 / —|voltage → current|current|1 / 1 / 1|开路与短路边界|
|B02|`builder`|modules/builder|ΣI = 0   ·   ΣΔV = 0   ·   V = IR   ·   P = VI   ·   Q = CV · p.voltage → current|1 / 1 / —|p.voltage → current|current|1 / 1 / 1|KCL、过量程与开路诊断|
|B03a|`series`|modules/circuits|R = R₁ + R₂     •     I = V/R     •     V₂ = VR₂/(R₁ + R₂) · p.voltage → v2|1 / 1 / 1|p.voltage → v2|v2|1 / 1 / 1|串联分压与并联撤回|
|B03b|`parallel`|modules/circuits|G = 1/R₁ + 1/R₂     •     R = 1/G     •     I = I₁ + I₂ = VG · p.voltage → current|1 / 1 / —|p.voltage → current|current|1 / 1 / 1|单支路断开|
|B04|`power`|modules/electromagnetism|I = ℰ/(R + r)   •   V = IR   •   P = VI = I²R = V²/R   •   E = Pt · p.load → power|1 / 1 / —|p.load → power|power|1 / 1 / 1|电源与负载功率|
|B05|`rc`|modules/electromagnetism|τ = RC   •   Vcharge = U(1 − exp(−t/τ))   •   Vdischarge = U exp(−t/τ) · t → vc|1 / 1 / —|t → vc|vc|1 / 1 / 1|一倍时间常数充放电|
|B06|`magnet`|modules/electromagnetism|Bwire = μ₀I/(2πρ)    •    Bbar = μ₀q/(4π) [rN/\|rN\|³ − rS/\|rS\|³] · p.x → strength|1 / 1 / —|p.x → strength|strength|1 / 1 / 1|极性和场衰减|
|B07|`induction`|modules/electromagnetism|Φ = AB₀[1 + (x/a)²]⁻³ᐟ²   •   ℰ = −N dΦ/dt   •   x = x₀ + vt · x → emf|1 / 1 / —|x → emf|emf|1 / 1 / 1|反向移动电动势|
|C01|`heat`|modules/thermal|mc ΔT = Pt − Qₗₒₛₜ     •     mc dT/dt = P − K ΔT · energy → temperature|1 / 1 / —|energy → temperature|temperature|1 / 1 / 1|极限温升与停止时间|
|C02|`cooling`|modules/thermal|ΔT = (T₀ − Tₐ) exp(−t/τ)     •     τ = C/K · t → logRatio|1 / 1 / —|t → temperature|temperature|1 / 1 / 1|散热时间常数|
|C03|`phase`|modules/thermal|\|Q\| = Pt     •     \|Qₚₕₐₛₑ\| = m L     •     Qₗᵢq = m c ΔT · energy → temperature|1 / 1 / —|energy → temperature|temperature|1 / 1 / 1|潜热平台与相分数|
|C04|`gas`|modules/thermal|pV = nRT     •     1 kPa·L = 1 J · inverse → pressure|1 / 1 / —|volume → pressure|pressure|1 / 1 / 1|绝对温度与压力|
|C05|`conduction`|modules/thermal|Φ = −kA ∂T/∂x     •     Φₛₜₑₐdy = kA(Tₕ − T𝚌)/L · distance → temperature|1 / 1 / —|distance → temperature|temperature|1 / 1 / 1|热流符号和稳态|
|D01|`reflection`|modules/optics|r = i   •   ∠(rays) = 2i   •   Δ direction = 180° − 2i · p.angle → reflected|1 / 1 / —|p.angle → reflected|reflected|1 / 1 / 1|法线角|
|D02|`refraction`|modules/optics|n₁ sin i = n₂ sin t   •   sin c = n₂/n₁  (n₁ > n₂) · sinI → sinT|1 / 1 / —|p.angle → transmitted|transmitted|1 / 1 / 1|斯涅尔关系与临界角|
|D03|`tir`|modules/lightguide|sin c = n₂/n₁ (n₁ > n₂)     •     Pₙ = P₀ Rᴺ · p.angle → efficiency|1 / 1 / —|p.angle → efficiency|output|1 / 1 / 1|全反射与匹配介质|
|D04|`lens`|modules/optics|1/f = 1/u + 1/v   •   m = −v/u   •   h′ = mh · inverseObject → inverseImage|1 / 1 / 1|p.object → image|image|1 / 1 / 1|无穷像距和虚像|
|E01|`wave`|modules/waves|v = fλ    T = 1/f    ξ(x,t) = A cos[2π(ft − x/λ)] · p.frequency → speed|1 / 1 / —|p.frequency → speed|displacement|1 / 1 / 1|频率波速联动|
|E02|`interference`|modules/waves|ξ = ξ₁ + ξ₂    R² = A² + B² + 2AB cos Δφ · p.phase → resultant|1 / 1 / —|p.phase → resultant|resultant|1 / 1 / 1|相消条件|
|E03|`standing`|modules/waves|λ = 2L/q    f₀ = v/λ    R = D/√[(1 − r²)² + (2ζr)²]    r = f/f₀ · p.drive → amplitude|1 / 1 / —|p.drive → amplitude|amplitude|1 / 1 / 1|边界与谐振|
|E04|`diffraction`|modules/waves|β = πa sin θ/λ    I/I₀ = (sin β/β)²    W = 2L tan[asin(λ/a)] · p.offset → intensity|1 / 1 / —|p.offset → intensity|intensity|1 / 1 / 1|一级极小|
|E05|`doppler`|modules/waves|λ = (c − n vₛ)/f    f′ = (c − n vₒ)/λ · p.source → received|1 / 1 / —|p.source → received|received|1 / 1 / 1|静止频率与速度约束|
|F01|`pressure`|modules/fluids|p − p₀ = ρgh     •     p = p₀ + ρgh · p.depth → gauge|1 / 1 / —|p.depth → gauge|gauge|1 / 1 / 1|表压和绝对压强|
|F02|`buoyancy`|modules/fluids|B = ρgV_displaced     •     B + N = mg · displaced → buoyancy|1 / 1 / —|p.mass → buoyancy|buoyancy|1 / 1 / 1|浸没上限和反力|
|F03|`density`|modules/fluids|ΔV = V₂ − V₁     •     ρ = (M − z) / ΔV · displaced → reading|1 / 1 / —|p.zero → apparent|p.mass|1 / 1 / 1|零偏量化和分辨率|
|F04|`hydraulic`|modules/dynamics|p = F₁/A₁ = F₂/A₂     A₁s₁ = A₂s₂     F₁s₁ = F₂s₂ · p.stroke → lift|1 / 1 / —|p.stroke → lift|lift|1 / 1 / 1|力程乘积相等|

## 1.1.0-rc.1 · 保留入门体验

B03 首轮接线使用 B02 既有求解器。见 [候选版验证记录](release.md)。


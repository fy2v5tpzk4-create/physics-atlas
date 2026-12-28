import type { Lesson } from "../../education";
export const lessons = {
  projectile: {
    objective: [
      "Compare a thrown ball’s horizontal and vertical motion with an ideal throw.",
      "比较抛出小球与理想对照球在水平、竖直方向的运动。",
    ],
    apparatus: [
      "Virtual sports ball, trajectory overlay, angle handle and timer.",
      "虚拟运动球、轨迹叠加图、角度手柄和计时器。",
    ],
    theory: [
      "Velocity splits into independent horizontal and vertical components. Gravity acts downwards. Optional linear resistance gives an acceleration opposite to velocity. The peak occurs when vertical velocity vanishes.",
      "抛体运动（projectile motion）可分解为独立的水平与竖直运动。重力竖直向下，线性阻力产生与速度相反的加速度。最高点的竖直速度为零。",
    ],
    formula:
      "aₓ = −kvₓ     aᵧ = −g − kvᵧ     k = 0 ⇒ x = u cos θ · t, y = h + u sin θ · t − gt²/2",
    assumptions: [
      "Point ball, upward positive, flat ground at y = 0 and constant g. The optional k in s⁻¹ describes linear drag in still air. Spin and bounce are omitted. The dashed vacuum path shares speed, height and gravity but has its own angle.",
      "小球视为质点，向上为正，地面 y = 0，g 恒定。k 的单位为 s⁻¹，代表静止空气中的线性阻力率。忽略自旋与反弹。虚线是真空对照，初速率、高度与重力相同，可单独调节角度。",
    ],
    variables: [
      "Vary release angle θ. Measure horizontal range at constant speed u, release height h, gravity and drag rate.",
      "改变抛出角度 θ，测量水平射程。保持初速率 u、抛出高度 h、重力与阻力率不变。",
    ],
    steps: [
      [
        "Set h = 0 m, u = 10 m/s, g = 10 m/s² and k = 0. Set the reference to 30°.",
        "设 h = 0 m、u = 10 m/s、g = 10 m/s²、k = 0，对照角度设为 30°。",
      ],
      [
        "Run at 60°. Pause near the highest point and read both velocities.",
        "以 60° 抛出，接近最高点时暂停，读出两个速度分量。",
      ],
      [
        "Resume to landing. Record the final reading. Repeat at 30° and 45°.",
        "继续至落地并记录最终读数，再分别以 30° 和 45° 重复。",
      ],
      [
        "Plot range against angle. Make a separate comparison at k = 0.3 s⁻¹ with matching trial and reference angles.",
        "绘制射程随角度的变化图。另设 k = 0.3 s⁻¹，将本次和对照角度设为相同再比较。",
      ],
    ],
    check: [
      "At 45° with u = 10 m/s, h = 0 m, k = 0 and g = 10 m/s², uₓ = uᵧ = 5√2 m/s. Flight lasts √2 s. The horizontal range is 10 m and the peak is 2.5 m.",
      "45° 时取 u = 10 m/s、h = 0 m、k = 0、g = 10 m/s²。两个初速度分量均为 5√2 m/s，飞行时间为 √2 s，水平射程为 10 m，最高点为 2.5 m。",
    ],
    analysis: [
      "Compare predicted range with horizontal travel at landing. Do complementary angles still give equal ranges when drag is enabled?",
      "比较预计射程与落地时水平位移。开启阻力后，互余角的射程还相等吗？",
    ],
    error: [
      "Landing is found by bisection on the descending path. A sparse sample can miss the apex. Sensor noise is off by default. Real ball drag need not be linear.",
      "在下降段二分求落地时刻。采样过疏可能错过最高点。默认不加传感器噪声。实际球的阻力不一定与速度成正比。",
    ],
    safety: [
      "Use a soft ball and keep the play area clear during supervised demonstrations.",
      "在教师监督下使用软球并清空运动区域。",
    ],
    exercise: [
      "Explain why a ball moving at the top of its path can have zero vertical velocity.",
      "解释为什么球到达最高点时竖直速度为零但仍能运动。",
    ],
    advanced: [
      "For k > 0 test vₓ(t) = u cos θ exp(−kt) using the recorded velocity trace.",
      "k > 0 时用速度记录核对 vₓ(t) = u cos θ exp(−kt)。",
    ],
    reference:
      "https://openstax.org/books/university-physics-volume-1/pages/4-3-projectile-motion",
  },
  newton: {
    objective: [
      "Measure how a cart’s acceleration depends on net force and loaded mass.",
      "测量小车的加速度与合力、总质量之间的关系。",
    ],
    apparatus: [
      "Level track, cart with 0.25 kg loading blocks, force control, force sensor and velocity probe.",
      "水平轨道、小车、每块 0.25 kg 的砝码、力调节器、力传感器和速度探头。",
    ],
    theory: [
      "The sensor gives applied force. Include opposing friction to find net force. Newton’s second law links acceleration to the net external force and the total moving mass.",
      "力传感器测的是外加力。将反向的摩擦力计入才得到合力（net force）。牛顿第二定律给出加速度与合外力、运动总质量的关系。",
    ],
    formula: "ΣF = F + f = ma     v = at     x = at²/2",
    assumptions: [
      "Right is positive. The cart starts at rest and stops being observed at ±2 m. Static friction balances the pull up to the set limit. Sliding friction has that same magnitude. Ignore wheel inertia, air drag and track tilt.",
      "向右为正。小车从静止开始，在 ±2 m 处结束观测。静摩擦在设定上限内平衡外力，滑动摩擦大小取同一上限。忽略车轮转动惯量、空气阻力和轨道倾斜。",
    ],
    variables: [
      "First vary the pull at fixed friction and mass. Then vary total mass at fixed net force. Observe acceleration.",
      "先固定摩擦上限及质量，改变外力。再保持合力不变，改变小车总质量。观察加速度。",
    ],
    steps: [
      [
        "Choose 1 kg total mass and a 1 N friction limit. Set the sensor to 0.5 N.",
        "设置总质量 1 kg、摩擦力上限 1 N，传感器示数调至 0.5 N。",
      ],
      [
        "Run and record the force balance. Increase the pull to 3 N, then 5 N and record each run.",
        "运行，记录受力平衡情况。将外力依次调到 3 N、5 N，逐次运行并记录。",
      ],
      [
        "Compare the velocity–time gradient with the acceleration reading.",
        "比较速度时间图的斜率与加速度读数。",
      ],
      [
        "Save this series. In a fresh trial hold the pull at 5 N and repeat for 1, 2 and 3 kg.",
        "保存这组记录。新开一次实验，保持外力 5 N，总质量分别设为 1、2 和 3 kg，重复测量。",
      ],
    ],
    check: [
      "At 5 N applied force and 1 N opposing friction on 1 kg, a = (5 − 1)/1 = 4 m/s². After 0.5 s the velocity is 2 m/s and displacement 0.5 m.",
      "外力 5 N、反向摩擦力 1 N、总质量 1 kg 时，a = (5 − 1)/1 = 4 m/s²。0.5 s 后速度为 2 m/s，位移为 0.5 m。",
    ],
    analysis: [
      "Plot acceleration against net force for one mass. For the second series select inverse mass on the horizontal axis. What do the two gradients represent?",
      "对同一质量作加速度与合力关系图。第二组用质量倒数作横轴。两条直线的斜率分别代表什么？",
    ],
    error: [
      "Motion is evaluated analytically with floating point rounding and no sensor noise by default. Real track tilt and force sensor bias can shift the intercept. Level and zero the apparatus.",
      "运动用解析式计算，存在浮点舍入，默认不加传感器噪声。实际轨道倾斜和力传感器偏置会改变截距。应先调平、调零。",
    ],
    safety: [
      "Secure added masses and fit stops to a real track.",
      "固定砝码，在实物轨道两端安装挡块。",
    ],
    exercise: [
      "Find the smallest positive pull on the slider that starts the cart at a 2 N friction limit.",
      "摩擦上限为 2 N 时，在滑块上找到能让小车起动的最小正向外力。",
    ],
    advanced: [
      "Test whether net work ΣF · x equals ½mv² for negative pulls as well.",
      "验证负向外力作用时合力的功 ΣF · x 是否仍等于 ½mv²。",
    ],
    reference:
      "https://openstax.org/books/university-physics-volume-1/pages/5-3-newtons-second-law",
  },
  hydraulic: {
    objective: [
      "Explain why a hydraulic press multiplies force without increasing work.",
      "解释液压系统为何能放大力却不能增加功。",
    ],
    apparatus: [
      "Connected cylinders, two pistons, pressure gauge and travel scale.",
      "连通液缸、两个活塞、压力计和行程标尺。",
    ],
    theory: [
      "Pascal’s principle transmits a pressure change through a confined liquid. Equal displaced volumes mean that the larger piston travels less. Work is force times distance along the force.",
      "帕斯卡原理（Pascal’s principle）说明密闭液体会传递压强变化。两端排开液体的体积相等，因此较大的活塞移动较短。功等于力与沿力方向位移的乘积。",
    ],
    formula: "p = F₁/A₁ = F₂/A₂     A₁s₁ = A₂s₂     F₁s₁ = F₂s₂",
    assumptions: [
      "Quasistatic strokes under constant applied force and a matching load. Neglect hydrostatic head, liquid compression, leakage and seal friction. Both pistons see the same atmospheric pressure. Arrow lengths indicate direction only.",
      "恒定外力与匹配负载下的准静态行程。忽略液面高度差产生的压强、液体压缩、泄漏与密封摩擦。两活塞外侧大气压相同。箭头仅表示方向。",
    ],
    variables: [
      "Vary input stroke s₁. Measure output travel s₂ at fixed piston areas and input force.",
      "改变输入位移 s₁，测量输出位移 s₂。保持两个活塞面积和输入力不变。",
    ],
    steps: [
      [
        "Choose 5 cm² and 20 cm² piston areas and a 20 N input force.",
        "选 5 cm² 和 20 cm² 的活塞，输入力设为 20 N。",
      ],
      [
        "Return the input piston to 0 cm. Identify both starting positions.",
        "将输入活塞调至 0 cm，找出两端起始位置。",
      ],
      [
        "Drag the left piston to 2, 4, 6 and 8 cm. Record the input and output displacements and the work done at each piston.",
        "将左活塞依次下压至 2、4、6 和 8 cm，记录每对位移与两端的功。",
      ],
      [
        "Plot output travel against input travel. Repeat separately after doubling the output area.",
        "绘制输出位移与输入位移关系图。将输出面积加倍，另起一组重复。",
      ],
    ],
    check: [
      "At A₁ = 5 cm², A₂ = 20 cm², F₁ = 20 N and s₁ = 8 cm, p = 40 kPa, F₂ = 80 N and s₂ = 2 cm. Each end transfers 1.6 J.",
      "当 A₁ = 5 cm²、A₂ = 20 cm²、F₁ = 20 N、s₁ = 8 cm 时，p = 40 kPa，F₂ = 80 N，s₂ = 2 cm。两端传递的功均为 1.6 J。",
    ],
    analysis: [
      "Compare the travel gradient with the reciprocal of force gain. Convert cm to m before calculating work.",
      "比较位移图线斜率与力放大倍数的倒数。计算功前将 cm 换为 m。",
    ],
    error: [
      "The model rounds for display without adding measurement noise by default. Real air bubbles and leaks can reduce travel. Check for trapped air before taking readings.",
      "模型显示读数时舍入，默认不添加测量噪声。实际气泡与泄漏会减小行程，读数前应检查是否有残留空气。",
    ],
    safety: [
      "Use only supervised low-pressure demonstration kits. Keep hands clear of moving pistons.",
      "仅在教师监督下使用低压演示器材。手远离运动中的活塞。",
    ],
    exercise: [
      "For the default areas, predict how far the small piston moves to raise the large one by 1 cm.",
      "按默认面积，预测大活塞升高 1 cm 时小活塞下降多少。",
    ],
    advanced: [
      "Derive the pressure correction ρgΔh when the two piston faces are at different heights.",
      "推导两个活塞面高度不同所需的压强修正量 ρgΔh。",
    ],
    reference:
      "https://openstax.org/books/university-physics-volume-1/pages/14-3-pascals-principle-and-hydraulics",
  },
} satisfies Record<string, Lesson>;

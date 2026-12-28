import type { Lesson } from "../../education";

const source = "https://openstax.org/books/university-physics-volume-3/pages/";
const beamSafety: Lesson["safety"] = [
  "On a real bench use a supervised low-power ray box. Keep beams below eye level, block the outgoing beams and never look into the source or a reflection.",
  "实物实验须由教师指导，使用低功率光线盒。让光束低于眼睛并在末端遮挡，切勿直视光源或反射光。",
];

export const lessons = {
  reflection: {
    objective: [
      "Test how the reflection angle depends on incidence at a plane mirror.",
      "探究平面镜反射角与入射角的关系。",
    ],
    apparatus: [
      "Rotating light source, plane mirror and a protractor centred on the point of incidence.",
      "可转动光源、平面镜和中心对准入射点的量角器。",
    ],
    theory: [
      "The normal is perpendicular to the mirror at the point of incidence. Measure i from the incoming ray to this line and r from the line to the reflected ray. At normal incidence the beam retraces its path.",
      "法线（normal）是过入射点且垂直于镜面的直线。入射光线与法线夹角为入射角 i，反射光线与法线夹角为反射角 r。垂直入射时，光沿原路返回。",
    ],
    formula: "r = i   •   ∠(rays) = 2i   •   Δ direction = 180° − 2i",
    assumptions: [
      "Ideal specular reflection from a stationary flat surface. The diagram shows ray directions in a single plane. Beam width and brightness are illustrative.",
      "镜面平直、静止，只发生理想镜面反射（specular reflection）。图示同一平面内的光线方向，线宽和亮度仅作示意。",
    ],
    variables: [
      "Change i and measure r. Keep the point of incidence and the mirror orientation fixed.",
      "改变 i，测量 r。保持入射点和镜面方位不变。",
    ],
    steps: [
      [
        "Identify the dashed normal and the zero on the scale. Drag the laser to normal incidence.",
        "找到虚线法线和零刻度，拖动激光器使光垂直入射。",
      ],
      [
        "Set i to 20°. Follow the arrows and read the outgoing angle from the scale before checking the readout.",
        "将 i 设为 20°。沿箭头追踪光线，先用量角器读出反射角，再核对读数。",
      ],
      [
        "Record a reading. Repeat at 35°, 50°, 65° and 80°, recording before each change.",
        "记录数据。依次设置 35°、50°、65° 和 80°，每次改变条件前先记录。",
      ],
      [
        "Plot r against i. Compare the change in travel direction with the angle between the two arms at the mirror.",
        "以 i 为横轴、r 为纵轴作图。比较传播方向改变角与镜面上两条光线的夹角。",
      ],
    ],
    analysis: [
      "Estimate the slope and intercept. What would happen to the slope if you measured only the outgoing angle from the surface?",
      "估计斜率和截距。若只将出射角改为相对镜面读取，图线斜率会怎样变化？",
    ],
    check: [
      "At i = 30°, r = 30°. The arms enclose 60° and the beam turns through 120°.",
      "当 i = 30° 时，r = 30°。两光线夹角为 60°，传播方向改变 120°。",
    ],
    error: [
      "Scale ticks are 5° apart. Estimate between ticks and use the beam centre. A rotated protractor can bias real readings. Direct calculation avoids time stepping error. Simulated noise is off by default.",
      "刻度间隔为 5°，按光束中心估读。实物量角器若有偏转会引入系统误差。模型直接计算，无时间步长误差，默认不加人为噪声。",
    ],
    safety: beamSafety,
    exercise: [
      "Choose an incidence that turns the beam through 90°. Explain your construction.",
      "要使光的传播方向改变 90°，应选择多大的入射角？说明作图依据。",
    ],
    advanced: [
      "Resolve a unit direction vector along the mirror and its normal. Which component changes sign on reflection? Use the result to justify the turn angle.",
      "将单位方向矢量沿镜面和法线分解。反射时哪个分量改变符号？据此推导方向改变角。",
    ],
    reference: source + "1-2-the-law-of-reflection",
  },
  refraction: {
    objective: [
      "Infer a refractive index from ray directions, then locate the onset of total internal reflection.",
      "用光线方向推算折射率，再探究全反射发生的条件。",
    ],
    apparatus: [
      "Rotating source, circular protractor and two transparent media with independently adjustable refractive indices.",
      "可转动光源、圆形量角器和折射率可独立调节的两种透明介质。",
    ],
    theory: [
      "Refractive index n is the vacuum speed of light divided by its phase speed in a medium. Measure i and t from the normal on their respective sides. When n₁ exceeds n₂, t reaches 90° at the critical angle c. Above c there is no propagating transmitted ray.",
      "折射率（refractive index）n 是真空光速与光在介质中相速度的比值。入射角 i 与折射角 t 分别从两侧的法线量起。当 n₁ 大于 n₂ 时，入射角达到临界角（critical angle）c，t 达到 90°。超过 c 后没有传播的折射光线。",
    ],
    formula: "n₁ sin i = n₂ sin t   •   sin c = n₂/n₁  (n₁ > n₂)",
    assumptions: [
      "Monochromatic rays, homogeneous isotropic media and a plane interface. Air, water and glass presets are examples. Partial reflection below c, evanescent fields and intensities are omitted.",
      "单色光、均匀各向同性介质和平面界面。空气、水和玻璃的预设折射率是示例值。未绘出临界角以下的部分反射，也不模拟倏逝场和光强。",
    ],
    variables: [
      "Vary i and measure t. Keep n₁ and n₂ fixed within each series.",
      "改变 i，测量 t。每组实验保持 n₁、n₂ 不变。",
    ],
    steps: [
      [
        "Select air above and glass below. Predict which ray will be closer to the normal.",
        "上方选择空气，下方选择玻璃。预测哪一条光线更靠近法线。",
      ],
      [
        "Set i to 10°, 30°, 50° and 70°. Record each reading before changing the angle.",
        "依次设置 i 为 10°、30°、50° 和 70°，改变角度前记录每次读数。",
      ],
      [
        "Plot sin t against sin i. Use this series alone to infer n₂, then save your results.",
        "以 sin i 为横轴、sin t 为纵轴作图。仅使用这组数据推算 n₂，然后保存结果。",
      ],
      [
        "Swap the media. Find the last transmitted ray and the first total reflection in 0.1° steps near the transition.",
        "交换上下介质。在转变附近以 0.1° 为步长，找出最后出现折射光线和最先发生全反射的角度。",
      ],
    ],
    analysis: [
      "How is the slope related to n₁/n₂? Compare your bracket for c with the calculation. A missing t is undefined, so exclude it from any fit.",
      "图线斜率与 n₁/n₂ 有何关系？将测得的临界角区间与计算值比较。无折射角时 t 无定义，拟合时应排除该点。",
    ],
    check: [
      "With n₁ = 1, n₂ = 1.5 and i = 30°, sin t = 1/3 and t ≈ 19.47°. Reverse the media to find c = arcsin(2/3) ≈ 41.81°.",
      "取 n₁ = 1、n₂ = 1.5、i = 30°，则 sin t = 1/3，t ≈ 19.47°。交换介质后 c = arcsin(2/3) ≈ 41.81°。",
    ],
    error: [
      "Near c, a small error in incidence can produce a large change in t. Use unrounded sines for fits. Direct evaluation only incurs floating-point rounding, with no synthetic reading noise by default. Real indices depend on colour and temperature.",
      "接近临界角时，入射角的小误差会显著改变 t。拟合应使用未舍入的正弦值。直接计算仅有浮点舍入误差，默认不加读数噪声。实际折射率还取决于光的颜色与温度。",
    ],
    safety: beamSafety,
    exercise: [
      "Can a ray entering water from air undergo total internal reflection at that boundary? Test your prediction.",
      "光从空气射入水，在该界面能发生全反射吗？检验你的预测。",
    ],
    advanced: [
      "At n₁ = 2 and n₂ = 1, compare i = 29.9°, 30° and 30.1°. Explain why assigning t = 90° above c would violate Snell’s law.",
      "设 n₁ = 2、n₂ = 1，比较 i 为 29.9°、30° 和 30.1° 的情况。说明为何超过临界角后仍取 t = 90° 会违反斯涅尔定律（Snell’s law）。",
    ],
    reference: source + "1-3-refraction",
  },
  lens: {
    objective: [
      "Measure the focal length of a converging lens and distinguish real and virtual images.",
      "测定凸透镜焦距，辨别实像与虚像。",
    ],
    apparatus: [
      "A 5 mm arrow, thin lens with 12 mm clear aperture, optical bench and movable screen. Vertical distances are enlarged 16 times relative to horizontal distances.",
      "5 mm 高的箭头、通光孔径 12 mm 的薄透镜、光具座和可移动光屏。纵向尺寸相对水平方向放大 16 倍。",
    ],
    theory: [
      "Measure distances from the lens. A real image forms where outgoing rays meet (v > 0). For a virtual image their backward extensions meet on the object side (v < 0). Negative magnification indicates inversion. The green arrow marks the image, and the orange span shows the tip’s spot on the screen.",
      "各距离均从透镜量起。出射光线相交处形成实像（real image，v > 0），反向延长线在物侧相交处形成虚像（virtual image，v < 0）。负放大率表示倒立。绿色箭头表示像，橙色线段表示箭头顶端在光屏上的光斑。",
    ],
    formula: "1/f = 1/u + 1/v   •   m = −v/u   •   h′ = mh",
    assumptions: [
      "Thin lens in air with paraxial rays. The sign of f is positive for a converging lens and negative for a diverging lens. The ray paths beyond the screen predict where light would travel if the screen were removed. No diffraction, lens thickness or aberrations.",
      "空气中的薄透镜，采用近轴近似。凸透镜焦距 f 为正，凹透镜为负。光屏后方的光线表示移走光屏后光的预期传播路径。忽略衍射、透镜厚度和像差。",
    ],
    variables: [
      "Vary object distance u. Adjust screen distance d for the smallest spot. Hold f and the object height constant.",
      "改变物距 u，调整光屏距离 d 至光斑最小。保持焦距 f 和物高不变。",
    ],
    steps: [
      [
        "Set a converging lens to f = 0.100 m. Place the object at u = 0.200 m.",
        "选择凸透镜并设 f = 0.100 m，物距 u = 0.200 m。",
      ],
      [
        "Drag the screen to minimise the spot diameter. Record d and the calculated image distance v.",
        "拖动光屏使光斑直径最小，记录 d 和计算像距 v。",
      ],
      [
        "Repeat at u = 0.150, 0.300 and 0.500 m. Fit 1/v against 1/u. Save this set separately.",
        "依次将 u 设为 0.150、0.300 和 0.500 m。以 1/u 为横轴、1/v 为纵轴拟合，单独保存该组。",
      ],
      [
        "Move the object to u = f, then inside the focal point. Trace the dashed extensions. Finally switch to a diverging lens.",
        "将物体移至焦点，再移至焦点以内。观察虚线反向延长线，最后换用凹透镜。",
      ],
    ],
    analysis: [
      "Use the intercept to estimate f. Which images can be projected? Distinguish v from the nearest available screen position d.",
      "从截距估算焦距。哪些像能在屏上呈现？区分计算像距 v 和光屏可达到的最近似位置 d。",
    ],
    check: [
      "With f = 0.100 m and u = 0.300 m, 1/v = (10 − 10/3) m⁻¹. Hence v = 0.150 m and m = −0.5. The image is inverted and 2.5 mm tall.",
      "当 f = 0.100 m、u = 0.300 m 时，1/v = (10 − 10/3) m⁻¹，故 v = 0.150 m，m = −0.5。像倒立，高 2.5 mm。",
    ],
    error: [
      "Screen settings are 5 mm apart. Bracket the best focus instead of assuming a zero spot is reachable. Near u = f, v is very sensitive to u. The model uses direct arithmetic with no measurement noise by default. Real alignments and aberrations limit sharpness.",
      "光屏步长为 5 mm，应夹逼最佳成像位置，未必能将光斑调为零。物距接近焦距时，像距对物距极敏感。模型直接计算，默认不加测量噪声。实物成像清晰度还受光轴对准情况和像差限制。",
    ],
    safety: [
      "Never focus sunlight or view an intense source through a lens. Secure the optics on the bench.",
      "切勿用透镜会聚阳光或透过透镜观察强光源。将器材固定在光具座上。",
    ],
    exercise: [
      "Predict where a 0.100 m converging lens forms the image of an object 0.080 m away. Can the screen reach the image?",
      "焦距为 0.100 m 的凸透镜对距它 0.080 m 的物体成像在哪里？光屏能接收到该像吗？",
    ],
    advanced: [
      "For aperture diameter D, similar triangles give a spot diameter D|1 − d/v|. What does that become when the emergent rays from one point are parallel?",
      "设孔径为 D，由相似三角形可得光斑直径 D|1 − d/v|。同一物点发出的光经透镜后相互平行时，光斑直径是多少？",
    ],
    reference: source + "2-4-thin-lenses",
  },
} satisfies Record<string, Lesson>;

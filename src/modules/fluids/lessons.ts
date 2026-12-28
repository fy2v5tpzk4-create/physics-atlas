import type { Lesson } from "../../education";

export const lessons = {
  pressure: {
    objective: [
      "Measure how gauge pressure changes with depth and distinguish it from absolute pressure.",
      "测量表压随深度的变化，并区分表压和绝对压强。",
    ],
    apparatus: [
      "Open tank, depth scale in metres and movable pressure probe.",
      "敞口水槽、米制深度尺和可移动压力探头。",
    ],
    theory: [
      "Gauge pressure here is the pressure relative to the air above the open tank. Add the air pressure at the surface to obtain absolute pressure.",
      "敞口水槽中的表压（gauge pressure）是液体压强相对于液面上方气压的差值。将表压加上液面气压，即得绝对压强（absolute pressure）。",
    ],
    formula: "p − p₀ = ρgh     •     p = p₀ + ρgh",
    assumptions: [
      "Static, uniform liquid in constant gravity. The ideal probe senses pressure at its centre. Viscosity and flow play no role.",
      "液体静止、密度均匀，重力加速度恒定。理想探头测量中心点的压强，无流动和黏滞效应。",
    ],
    variables: [
      "Vary depth h. Record both pressures at fixed density ρ, gravity g and surface pressure p₀.",
      "改变深度 h，记录两种压强。保持密度 ρ、重力加速度 g 和液面气压 p₀ 不变。",
    ],
    steps: [
      [
        "Set density to 1000 kg/m³, g to 9.81 m/s² and surface pressure to 101325 Pa.",
        "设密度为 1000 kg/m³，g 为 9.81 m/s²，液面气压为 101325 Pa。",
      ],
      [
        "Place the probe centre on the surface. Record both readings.",
        "将探头中心移到液面，记录两种读数。",
      ],
      [
        "Lower the probe by 0.50 m at a time, recording each pair down to 3 m.",
        "每次下移探头 0.50 m，逐次记录，直到深度达到 3 m。",
      ],
      [
        "At 1 m, lower the surface pressure by 10000 Pa. Check which reading changes.",
        "在 1 m 深处将液面气压降低 10000 Pa，观察哪个读数发生变化。",
      ],
    ],
    analysis: [
      "Use the original series to plot gauge pressure against depth. Divide the gradient by g to estimate density.",
      "用原气压下的数据绘制表压随深度变化的图线，将斜率除以 g 来估算密度。",
    ],
    error: [
      "Noise is off by default. The display rounds the analytic result. For a real probe, zero at the surface and read the depth scale at eye level.",
      "默认不加噪声，解析结果显示时会舍入。真实实验应在液面处校准表压零点，平视刻度读深度。",
    ],
    safety: [
      "Keep electrical connectors dry. Use a stable tank on a level bench.",
      "保持电气接头干燥，在水平实验台上放稳水槽。",
    ],
    exercise: [
      "Predict the depth in oil of density 800 kg/m³ that gives the same gauge pressure as 1 m of water.",
      "密度为 800 kg/m³ 的油中，达到多深时表压与水下 1 m 处相同？",
    ],
    advanced: [
      "Take a vertical column of cross-sectional area A. Write the upward and downward forces and show why A cancels.",
      "选取横截面积为 A 的竖直液柱，列出上下方向的力，说明为何 A 可以约去。",
    ],
    check: [
      "In water at 1 m, 1000 × 9.81 × 1 = 9810 Pa. Adding 101325 Pa gives 111135 Pa.",
      "水下 1 m 的表压为 1000 × 9.81 × 1 = 9810 Pa。加上 101325 Pa，绝对压强为 111135 Pa。",
    ],
    reference:
      "https://openstax.org/books/university-physics-volume-1/pages/14-1-fluids-density-and-pressure",
  },
  buoyancy: {
    objective: [
      "Compare the conditions for floating, neutral buoyancy and sinking.",
      "探究漂浮、悬浮和下沉的条件。",
    ],
    apparatus: [
      "Open tank, rigid block with adjustable mass and volume, permeable support and force readouts.",
      "敞口水槽、质量与体积可调的刚性物块、透水网架和力的读数。",
    ],
    theory: [
      "Archimedes’ principle states that buoyancy equals the weight of the displaced liquid. A floating block displaces just enough liquid to balance its weight.",
      "阿基米德原理（Archimedes’ principle）指出，浮力等于排开液体所受的重力。漂浮物体排开液体的重力恰好等于物重。",
    ],
    formula: "B = ρgV_displaced     •     B + N = mg",
    assumptions: [
      "Only final equilibrium is shown. The liquid level is fixed by overflow. A neutral block can stay at any submerged depth. A sunk block rests on a mesh that lets water underneath.",
      "仅显示最终平衡状态，溢流保持液面高度不变。悬浮的物块可停在任意完全浸没的深度。下沉物块落在网架上，底面仍能接触液体。",
    ],
    variables: [
      "Vary mass m. Measure displaced volume and forces with block volume, liquid density and gravity fixed.",
      "改变质量 m，测量排液体积和各力。固定物块体积、液体密度及重力加速度。",
    ],
    steps: [
      [
        "Set the block volume to 1 L, liquid density to 1000 kg/m³ and g to 9.81 m/s².",
        "设物块体积为 1 L，液体密度为 1000 kg/m³，g 为 9.81 m/s²。",
      ],
      [
        "Slide the mass to 0.25 kg. Record the submerged percentage and all three forces.",
        "将质量调至 0.25 kg，记录浸入比例与三个力的大小。",
      ],
      [
        "Repeat at 0.50, 0.75 and 1.00 kg. Identify the neutral case.",
        "依次改为 0.50、0.75 和 1.00 kg 重复实验，找出悬浮状态。",
      ],
      [
        "Increase mass to 1.50 kg. Record the force supplied by the mesh.",
        "将质量增加至 1.50 kg，记录网架提供的支持力。",
      ],
    ],
    analysis: [
      "Graph buoyancy against displaced volume. Explain why the last two trials share a point although their weights differ.",
      "绘制浮力随排液体积变化的图线，解释为什么最后两次实验物重不同，数据点却重合。",
    ],
    error: [
      "Force bars scale to each trial’s weight. Compare numeric readings across trials. Rounding affects displayed values. In water remove trapped bubbles to reduce extra lift.",
      "力的条形图以每次实验的物重为基准。跨组比较应使用数值，显示时有舍入。实际入水时应除去附着气泡，以免额外增加浮力。",
    ],
    safety: [
      "Use small waterproof samples and keep fingers away from falling loads.",
      "使用小型防水样品，手指远离物块下落区域。",
    ],
    exercise: [
      "Will a block of density 1050 kg/m³ float in liquid of density 1100 kg/m³? Predict the submerged fraction.",
      "密度为 1050 kg/m³ 的物块在密度为 1100 kg/m³ 的液体中能漂浮吗？预测其浸入比例。",
    ],
    advanced: [
      "Convert litres to cubic metres before using ρgV. Given the force balance, derive the maximum mass that can float at fixed volume.",
      "代入 ρgV 前将升换算成立方米。由力的平衡推导给定体积下漂浮质量的上限。",
    ],
    check: [
      "A 1 kg block displacing 1 L of water receives 1000 × 9.81 × 0.001 = 9.81 N of buoyancy, equal to its weight.",
      "1 kg 的物块排开 1 L 水，浮力为 1000 × 9.81 × 0.001 = 9.81 N，等于物重。",
    ],
    reference:
      "https://openstax.org/books/university-physics-volume-1/pages/14-4-archimedes-principle-and-buoyancy",
  },
  density: {
    objective: [
      "Measure density by displacement and bound the effect of instrument resolution.",
      "通过排水法测量密度，估算仪器分辨率造成的误差范围。",
    ],
    apparatus: [
      "Digital balance, 100 mL cylinder, sample and thin holder. The three views show successive measurements.",
      "电子天平、100 mL 量筒、样品和细夹具。三个视图表示依次完成的测量。",
    ],
    theory: [
      "Density is mass per unit volume. The rise in the cylinder reading gives the fully immersed sample’s volume. Subtract the known balance offset z from the mass reading M.",
      "密度（density）是单位体积的质量。样品完全浸没时，量筒示数的增量即样品体积。质量读数 M 应减去已知零点偏移 z。",
    ],
    formula: "ΔV = V₂ − V₁     •     ρ = (M − z) / ΔV",
    assumptions: [
      "The holder keeps even light samples fully submerged and its volume is negligible. The sample neither absorbs water nor dissolves. Readings round to the nearest division without added noise by default.",
      "细夹具使轻质样品也完全浸没，夹具体积忽略不计。样品不吸水、不溶解。读数舍入到最近分度，默认不加随机噪声。",
    ],
    variables: [
      "Vary sample size at constant material density. Measure mass and displacement. Keep the water volume and both instrument divisions fixed.",
      "保持材料密度相同，改变样品大小，测量质量和排水体积。固定初始水量和两台仪器的分度值。",
    ],
    steps: [
      [
        "Zero the balance. Set divisions to 0.1 g and 1 mL, with 50 mL of water.",
        "天平调零，设天平和量筒分度值分别为 0.1 g 和 1 mL，初始水量为 50 mL。",
      ],
      [
        "Choose 54 g and 20 mL. Record the dry mass and both cylinder readings.",
        "设样品质量为 54 g，体积为 20 mL。记录干燥质量与两次量筒读数。",
      ],
      [
        "Repeat for 27 g with 10 mL and 108 g with 40 mL. Compare density bounds.",
        "再分别选用 27 g、10 mL 和 108 g、40 mL 的样品重复实验，比较密度上下限。",
      ],
      [
        "Set a +2 g offset. Compare raw and corrected densities, then zero the balance.",
        "设置 +2 g 的零点偏移，比较校正前后的密度，再将天平调零。",
      ],
    ],
    analysis: [
      "Plot zeroed mass in grams against displacement in mL. Multiply the gradient by 1000 to express density in kg/m³.",
      "以排水体积（mL）为横轴、调零后的质量（g）为纵轴作图。将斜率乘以 1000，换算为 kg/m³。",
    ],
    error: [
      "Each reading has a rounding bound of half a division. Two volume readings give a worst-case difference error of one division. Use a finer scale and read a real meniscus at eye level.",
      "单次读数的舍入误差至多半个分度，两次体积读数之差的误差至多一个分度。可选用更细的刻度，在真实实验中平视凹液面最低处。",
    ],
    safety: [
      "Lower samples gently. Keep the balance dry and avoid cracked glassware.",
      "缓慢放入样品，保持天平干燥，切勿使用破裂的玻璃器皿。",
    ],
    exercise: [
      "At the same cylinder resolution, which sample gives the narrowest relative density interval? Explain.",
      "量筒分辨率相同时，哪个样品的密度相对区间最窄？说明原因。",
    ],
    advanced: [
      "For the lower bound divide the minimum corrected mass by the maximum displacement. Reverse the extremes for the upper bound. These deterministic limits assume exactly known offset and have no confidence level.",
      "质量取校正后的最小值、排水体积取最大值，可求密度下限。反向取值可求上限。此范围假定偏移量准确已知，不代表统计置信区间。",
    ],
    check: [
      "54 g divided by (70 − 50) mL gives 2.7 g/mL, equivalent to 2700 kg/m³.",
      "54 g 除以 (70 − 50) mL 得到 2.7 g/mL，即 2700 kg/m³。",
    ],
    reference:
      "https://openstax.org/books/university-physics-volume-1/pages/14-1-fluids-density-and-pressure",
  },
} satisfies Record<string, Lesson>;

import { Part, links } from "../modules/builder/network";
import type { Id, Pair, Values } from "../core/types";

function investigation(
  x: string,
  y: string,
  question: Pair,
  method: Pair,
  vary: string | undefined = x.startsWith("p.") ? x.slice(2) : undefined,
  valid: (row: Values) => boolean = () => true,
  spans: (rows: Values[]) => boolean = () => true,
) {
  return { x, y, question, method, vary, valid, spans };
}

const closed = (r: Values) => r["p.closed"] === 1;
export const tasks: Record<Id, ReturnType<typeof investigation>> = {
  fall: investigation(
    "p.mass",
    "acceleration",
    [
      "In a vacuum, how does the falling mass affect its acceleration?",
      "真空中，落体质量如何影响下落加速度？",
    ],
    [
      "Record each mass and its downward acceleration before impact. Compare the forces as well.",
      "分别记录各质量对应的落地前向下加速度，同时比较受力。",
    ],
    "mass",
    (r) => r["p.air"] === 0,
  ),
  projectile: investigation(
    "p.angle",
    "range",
    [
      "How does the launch angle affect the predicted horizontal range?",
      "发射角如何影响预测的水平射程？",
    ],
    [
      "Note the calculated distance to landing for each angle. Compare angles on both sides of the peak.",
      "逐个记录不同角度的预测落地点水平距离，对比峰值两侧的角度。",
    ],
  ),
  newton: investigation(
    "net",
    "acceleration",
    [
      "How is the acceleration of the cart related to the net force?",
      "小车加速度与合力有什么关系？",
    ],
    [
      "Vary the pull. Record the signed net force and acceleration, including runs near the friction threshold.",
      "调节拉力，记录带方向符号的合力和加速度，包含接近摩擦阈值的情况。",
    ],
    "pull",
  ),
  spring: investigation(
    "weight",
    "equilibrium",
    [
      "How does the hanging weight affect the ideal equilibrium extension within the linear limit?",
      "在线性范围内，悬挂物的重力如何影响理想平衡伸长量？",
    ],
    [
      "Change the mass. Record weight and equilibrium extension, not the instantaneous oscillation. Keep the entire swing within 0.4 m.",
      "改变质量，记录重力和理论平衡伸长量，注意区分振动时的瞬时伸长。整个振动的伸长量都应在 0.4 m 内。",
    ],
    "mass",
    (r) =>
      (2 * r["p.mass"] * r["p.gravity"]) / r["p.k"] <=
      0.4 * (1 + 8 * Number.EPSILON),
  ),
  pendulum: investigation(
    "p.length",
    "period",
    [
      "How does the string length affect the period of an undamped swinging pendulum?",
      "无阻尼单摆振动时，摆长如何影响周期？",
    ],
    [
      "Release from the same nonzero angle. Compare the model period for each length with the time for several complete swings divided by their count.",
      "从同一非零角度释放。记录各摆长的模型周期，用多次完整摆动的总时间除以次数进行核对。",
    ],
    "length",
    (r) => r["p.damping"] === 0 && r["p.angle"] !== 0,
  ),
  collision: investigation(
    "p.restitution",
    "loss",
    [
      "How does the coefficient of restitution affect kinetic energy lost in a collision?",
      "恢复系数如何影响一次碰撞损失的动能？",
    ],
    [
      "After contact, record the coefficient and loss. Compare initial and final total momentum for each trial.",
      "在两车接触后记录恢复系数和损失的动能。逐次核对碰撞前后的总动量。",
    ],
    "restitution",
    (r) => r.hit === 1,
  ),
  lever: investigation(
    "p.right",
    "net",
    [
      "How does the position of the second mass affect the signed net moment?",
      "第二个砝码的位置如何影响带符号的合力矩？",
    ],
    [
      "Move the second mass. Record its scale position and the net moment about the same pivot, checking the sense of rotation.",
      "移动第二个砝码，记录刻度位置和相对同一支点的合力矩，辨别转动方向。",
    ],
  ),
  incline: investigation(
    "p.angle",
    "acceleration",
    [
      "How does ramp angle affect acceleration on release?",
      "斜面的倾角如何影响释放时的加速度？",
    ],
    [
      "Record the acceleration at release for each slope. Include angles near the onset of sliding.",
      "记录各倾角对应的释放时加速度，包含接近开始滑动的角度。",
    ],
    "angle",
    (r) => r.t === 0,
  ),
  energy: investigation(
    "height",
    "kinetic",
    [
      "How is the bead’s kinetic energy related to its height on the track?",
      "滑珠在轨道上的高度与动能有什么关系？",
    ],
    [
      "Pause at several heights along the same path. Record the height above the bottom and kinetic energy, and check the energy sum.",
      "沿同一路径在多个高度暂停，记录相对最低点的高度和动能，核对机械能总和。",
    ],
  ),
  ohm: investigation(
    "voltage",
    "current",
    [
      "How does the voltage across a connected resistor affect its current?",
      "闭合电路中，电阻两端的电压如何影响通过它的电流？",
    ],
    [
      "Adjust the supply. Read voltage across the resistor and current through it at each setting.",
      "调节电源，分别读取电阻两端的电压和通过它的电流。",
    ],
    "voltage",
    closed,
  ),
  builder: investigation(
    "p.voltage",
    "current",
    [
      "How does the adjustable DC supply setting affect the current delivered by the first DC source in a fixed circuit carrying current?",
      "在同一个有电流的固定电路中，可调直流电源的设定值如何影响第一个直流电源输出的电流？",
    ],
    [
      "Keep a DC supply connected to a load. Record its voltage setting and the signed first-source output, keeping topology and components fixed.",
      "让可调直流电源连接负载，记录电压设定值和第一电源的带符号输出电流。保持接线和元件不变。",
    ],
    "voltage",
    (r) => links.some((link) => Math.abs(r["p." + link.key]) === Part.DC),
    (rows) => rows.some((r) => r.current !== 0),
  ),
  series: investigation(
    "p.voltage",
    "v2",
    [
      "In a closed series circuit, how does supply voltage affect the drop across R₂?",
      "串联电路闭合时，电源电压如何影响 R₂ 上的电压降？",
    ],
    [
      "For each supply setting read the voltage across R₂. Check the sum of the two drops.",
      "逐次记录电源设定值和 R₂ 两端电压，核对两个电压降之和。",
    ],
    "voltage",
    closed,
  ),
  parallel: investigation(
    "p.voltage",
    "current",
    [
      "How does supply voltage affect total current with both parallel branches connected?",
      "并联两支路都接通时，电源电压如何影响总电流？",
    ],
    [
      "Take pairs of supply settings and main-line currents. Compare each total with the two branch readings.",
      "成对记录电源设定值和干路电流，与两支路电流的读数比较。",
    ],
    "voltage",
    (r) => r["p.closed1"] === 1 && r["p.closed2"] === 1,
  ),
  power: investigation(
    "p.load",
    "power",
    [
      "How does load resistance affect the power delivered to the load?",
      "负载电阻如何影响负载得到的功率？",
    ],
    [
      "Sweep load resistance and record load power. Check it with terminal voltage and current, keeping the source unchanged.",
      "逐步改变负载电阻，记录负载功率，并用端电压和电流核对，保持电源特性不变。",
    ],
  ),
  rc: investigation(
    "t",
    "vc",
    [
      "How does capacitor voltage develop with time during charging?",
      "充电时，电容器两端电压如何随时间变化？",
    ],
    [
      "Start charging. Pause and record time and capacitor voltage at intervals before and after one time constant.",
      "开始充电，在一个时间常数前后分次暂停，记录时间和电容器电压。",
    ],
    undefined,
    (r) => r["p.discharge"] === 0,
  ),
  magnet: investigation(
    "p.x",
    "strength",
    [
      "How does field magnitude vary along a horizontal scan?",
      "沿水平方向扫描时磁场大小如何变化？",
    ],
    [
      "Keep the probe at fixed vertical position and note the field magnitude at several horizontal coordinates.",
      "固定探头的纵坐标，记录多个横坐标处的磁场大小。",
    ],
  ),
  induction: investigation(
    "x",
    "emf",
    [
      "At constant nonzero speed, how is induced emf related to position?",
      "保持非零恒定速度时，感应电动势与位置有什么关系？",
    ],
    [
      "During one pass, pause at several positions and record position and signed emf. Also inspect flux linkage.",
      "在一次通过过程中分次暂停，记录位置和带符号的感应电动势，同时观察磁通链。",
    ],
    undefined,
    (r) => r["p.speed"] !== 0,
  ),
  heat: investigation(
    "energy",
    "temperature",
    [
      "How does energy supplied by the heater affect the sample temperature?",
      "加热器提供的能量如何影响样品温度？",
    ],
    [
      "During heating record cumulative input energy and temperature together. Compare the input with the sample energy gain.",
      "加热时同时记录累计输入能量和温度，对比输入能量和样品能量增量。",
    ],
  ),
  cooling: investigation(
    "t",
    "temperature",
    [
      "How does the main vessel’s temperature change with elapsed time?",
      "主容器中液体的温度如何随时间变化？",
    ],
    [
      "Take timed readings of the main vessel. Compare temperature changes over equal intervals early and late in the run.",
      "定时读取主容器的温度，比较早期和后期相同时间间隔内的温度变化。",
    ],
  ),
  phase: investigation(
    "energy",
    "temperature",
    [
      "How does supplied heat affect temperature during a phase change and during heating of liquid alone?",
      "在物态变化期间和只有液体的加热期间，输入热量分别如何影响温度？",
    ],
    [
      "Record heat supplied and temperature at different phase fractions. Include readings within and outside a mixed phase.",
      "在不同物态比例下记录输入热量和温度，同时选取两相共存和单一物态的读数。",
    ],
    undefined,
    (r) => r["p.reverse"] === 0,
    (rows) =>
      rows.some((r) => r.liquid > 0 && r.liquid < 100) &&
      rows.some(
        (r) => r.liquid === 100 && r.temperature > 0 && r.temperature < 100,
      ),
  ),
  gas: investigation(
    "volume",
    "pressure",
    [
      "Under volume control at fixed temperature, how does gas volume affect absolute pressure?",
      "恒温并控制体积时，气体体积如何影响绝对压强？",
    ],
    [
      "Adjust the piston volume. Pair actual volume with absolute pressure and compare the products.",
      "调节活塞体积，成对记录实际体积和绝对压强，比较二者乘积。",
    ],
    "volume",
    (r) => r["p.loaded"] === 0,
  ),
  conduction: investigation(
    "distance",
    "temperature",
    [
      "How does steady-state temperature vary with distance along the rod?",
      "稳态时，温度如何沿杆长方向变化？",
    ],
    [
      "Move the probe along the rod at steady state. Record physical distance and temperature, including the ends.",
      "稳态下沿杆移动探头，记录实际距离和温度，包含两端读数。",
    ],
    "probe",
    (r) => r["p.transient"] === 0,
  ),
  reflection: investigation(
    "p.angle",
    "reflected",
    [
      "How does incidence angle affect reflection angle?",
      "入射角如何影响反射角？",
    ],
    [
      "Use the same surface normal for both rays. Record angle pairs for several incident directions.",
      "以同一条界面法线为基准，对多个入射方向记录成对的角度。",
    ],
  ),
  refraction: investigation(
    "p.angle",
    "transmitted",
    [
      "How does incidence angle affect the angle of a transmitted ray?",
      "有折射光线时，入射角如何影响折射角？",
    ],
    [
      "Read both angles from the normal. Record only rays with defined transmission angles and compare their sines.",
      "相对法线读两角。只记录折射角有定义的数据，并比较两个角的正弦值。",
    ],
  ),
  tir: investigation(
    "p.angle",
    "efficiency",
    [
      "How does incidence angle at the wall affect the fraction of power reaching the end of the guide?",
      "壁面入射角如何影响到达导光管末端的功率比例？",
    ],
    [
      "Pair incidence angles with retained power percentages. Inspect the number of wall hits and reflectance per hit.",
      "成对记录入射角和功率保留百分比，同时查看撞壁次数和单次反射率。",
    ],
  ),
  lens: investigation(
    "p.object",
    "image",
    [
      "For a converging lens, how does object distance affect finite signed image distance?",
      "会聚透镜的物距如何影响有限的带符号像距？",
    ],
    [
      "Keep the converging lens and screen fixed. Move the object and record signed image distances from the rays. Skip the focus. The screen need not coincide with the image plane.",
      "固定会聚透镜和光屏，移动物体，根据光路记录带符号的像距。跳过物体恰在焦点处的情况。光屏位置不一定与像平面重合。",
    ],
    "object",
    (r) => r["p.diverging"] === 0 && r["p.object"] !== r["p.focal"],
  ),
  wave: investigation(
    "p.frequency",
    "speed",
    [
      "In the wave generator, how does frequency affect the required wave speed at fixed wavelength?",
      "波形发生器的波长固定时，频率如何影响所需的波速？",
    ],
    [
      "Change frequency and note the corresponding speed. This compares generator settings, not a single fixed-speed medium.",
      "改变频率，记录对应波速。这里比较发生器的设定，不能当作同一个恒定波速的介质。",
    ],
  ),
  interference: investigation(
    "p.phase",
    "resultant",
    [
      "How does phase difference between two nonzero waves affect the resultant amplitude?",
      "两列非零波的相位差如何影响合振幅？",
    ],
    [
      "Sweep relative phase and note the resultant amplitude rather than the instantaneous displacement.",
      "调节相位差，记录合振幅，注意区分瞬时位移。",
    ],
    "phase",
    (r) => r["p.a"] > 0 && r["p.b"] > 0,
  ),
  standing: investigation(
    "p.drive",
    "amplitude",
    [
      "How does driving frequency affect the steady antinode amplitude of one mode?",
      "驱动频率如何影响同一振动模式的稳态波腹振幅？",
    ],
    [
      "Scan around a resonance. Record driving frequency and antinode amplitude at each setting.",
      "在共振附近扫描，逐次记录驱动频率和波腹振幅。",
    ],
  ),
  diffraction: investigation(
    "p.offset",
    "intensity",
    [
      "How does position on the screen affect relative light intensity?",
      "屏幕上的位置如何影响相对光强？",
    ],
    [
      "Scan across the centre and record signed detector offset and normalized intensity. Look for minima.",
      "横向扫描经过中心，记录带符号的探测器偏移和归一化光强，寻找极小值。",
    ],
  ),
  doppler: investigation(
    "p.source",
    "received",
    [
      "With the receiver to the right of the source, how does signed source velocity affect received frequency?",
      "接收器在波源右侧时，带符号的波源速度如何影响接收频率？",
    ],
    [
      "For each source velocity read the received frequency before the two meet. Keep receiver velocity fixed.",
      "保持接收器速度固定，逐次记录各波源速度对应的相遇前接收频率。",
    ],
    "source",
    (r) => r.relative > 0,
  ),
  pressure: investigation(
    "p.depth",
    "gauge",
    ["How does depth affect gauge pressure?", "深度如何影响表压？"],
    [
      "Move the probe vertically and record depth below the surface and gauge pressure. Compare with absolute pressure.",
      "竖直移动探头，记录液面以下的深度和表压，并与绝对压强比较。",
    ],
  ),
  buoyancy: investigation(
    "p.mass",
    "buoyancy",
    [
      "At fixed object volume, how does mass affect the buoyant force at equilibrium?",
      "物体体积固定时，质量如何影响平衡时所受的浮力？",
    ],
    [
      "Record mass and buoyant force for lighter and heavier loads. Examine displaced volume and the support force.",
      "分别记录轻、重物体的质量与浮力，同时检查排开液体的体积和支持力。",
    ],
  ),
  density: investigation(
    "p.zero",
    "apparent",
    [
      "How does a balance zero offset affect density calculated from the uncorrected mass?",
      "天平零偏如何影响用未修正质量算出的密度？",
    ],
    [
      "Use one object and several signed offsets. Record the offset and apparent density. Check the two cylinder levels.",
      "使用同一个物体，设置不同的正负零偏，记录零偏和表观密度，检查量筒两次读数。",
    ],
  ),
  hydraulic: investigation(
    "p.stroke",
    "lift",
    [
      "How does the input stroke affect the lift of the output piston?",
      "输入活塞行程如何影响输出活塞的上升距离？",
    ],
    [
      "Record the two piston displacements for different input strokes. Compare swept volumes in consistent units.",
      "改变输入行程，记录两侧活塞位移，用统一的单位比较两侧扫过的体积。",
    ],
  ),
};

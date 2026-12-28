# Physics Atlas · model notes and validation

Start with the [bilingual model and calculation index](content.md) for the settings, equations, reading units, worked examples and references of all 35 workbenches. The [model reference](model-reference.md) connects each reading to its equations, scope, implementation and checks. It also covers the short B03 wiring lesson. The detailed notes below expand on the first five models.

[中文复核手册](model-reference.md)涵盖 35 个工作台及第一次做实验的接线任务。可对照[参数表和手算例题](content.md)，先检查模型值，再检查仪器读数。

Numerical outputs are simulated. Model values and automatic samples receive no injected noise. A [configurable manual probe](activities.md) can add a second measured column. [Scientific cross-checks](../tests/model-review.test.ts) and [electrical review](../tests/circuit-review.test.ts) contain computational checks against reference cases. These models omit real hazards and apparatus imperfections. They support predictions and comparison with practical work. No syllabus coverage is certified.

## Reproduction

Run `npm ci` then `npx vitest run tests/physics.test.ts`. Inspect `src/engine/index.ts` and the corresponding `src/modules/*/models.ts` for the authoritative field ranges, defaults, display increments and metric order. Use `models[id].init(p)` for every new parameter set, `step(state,p,1/240)` for each clock tick, and `read(state,p)` for derived quantities. Parameters stay constant over one trajectory. Never reuse a state after changing its parameters. The clock must stop at `done = 1`. Lengths, mass and time in mechanical equations use metres, kilograms and seconds. The measurement modules convert labelled g, L and mL into SI before applying the physical laws. Internal angular states are radians. Values are double precision, independent of displayed rounding.

F03 explicitly models balance bias and quantization of both mass and volume. The optional manual probe adds seeded measurement error separately from those sensor models. The step function checks parameter bounds and rejects nonpositive time increments and increments over 1/30 s. This guard is not a promise of convergence at 1/30 s. Reported simulation time can accumulate floating point rounding. The default-state regression compares the readings after two seconds at 120 and 480 Hz, or at an earlier stopping event. The absolute tolerance is 0.000005 in each reported unit. A missing optional value must remain missing. The one-second corner tests check all minimum/maximum combinations for models with at most ten fields. For B02 they check both global extremes and one slot at a time. Separate tests cover specific circuits. No test exhausts all circuit arrangements.

### Numerical methods by module

The names below refer to source files under `src/modules/` and to tests under `tests/`. For example, `dynamics` maps to `src/modules/dynamics/models.ts` and `tests/dynamics.test.ts`. Run `npm test` for the complete unit suite. The classroom examples in the bilingual index are theoretical predictions for specified settings.

|Module|IDs|Method and main limitation|
|---|---|---|
|dynamics|A02, A03, F04|Exact linear drag with a near-zero series for the ball and post-apex bisection for ground contact. Constant force and a friction threshold for the cart. Static ideal hydraulics with equal input and output work.|
|mechanics|A06, A08|Analytic contact and restitution in one dimension. A separate Coulomb friction calculation assumes a fixed incline and release from rest.|
|energy|A09|RK4 angular motion with substeps up to 1/480 s. Bisect to a turning point, loss of contact, or one lap. No post-detachment motion.|
|builder|B02|DC modified nodal analysis in `network.ts` with ideal constraints, piecewise-linear diodes and open capacitors at steady state. A singular or inconsistent network cannot supply unique readings.|
|circuits|B03a, B03b|Exact resistance and conductance networks with ideal switches. The distinct first-lesson wiring path is described below.|
|electromagnetism|B04–B07|Constant load and internal resistance, exponential RC transients, exterior field of an equivalent pole pair or long wire, and an analytic derivative of an assumed coil flux profile.|
|thermal|C01–C05|Lumped heat capacities, heating or cooling along a fixed-pressure enthalpy curve for pure water, ideal gas states and a single decaying spatial mode on a rod. Temperatures in the gas law are absolute.|
|optics, lightguide|D01–D04|Geometric optics with angles from the normal, power reflection by polarization and paraxial thin lenses. No interference between internal reflections.|
|waves|E01–E05|Sinusoidal waves, coherent addition, a single steady driven mode, scalar far-field diffraction and subsonic Doppler shifts. The signal assumes an already active source.|
|fluids|F01–F03|Hydrostatic gauge and absolute pressures, equilibrium buoyancy with a mesh support, and quantized displacement measurements. The density bounds cover rounding under a known balance offset.|

### B03 first experiment

The short lesson at `#lesson/series/first` places two fixed 12 Ω lamps, an ideal ammeter and an ideal voltmeter on the existing B02 grid. The first reading locks the supply. Removing lamp 1 opens its branch. Rewiring changes the network while retaining the same source voltage. The circuit is solved again for each capture and on recovery. The graph uses trial number on the horizontal axis. Joining these trials does not describe a continuous time signal. Lamp brightness indicates power qualitatively. Real lamp resistance varies with filament temperature.

See `src/intro/session.ts` and `tests/intro.test.ts` for the mapping and checks at 3, 6 and 9 V. The [reference table](model-reference.md) gives all four predicted states at 6 V. The original series and parallel workbenches use two configurable resistors.

## A01 · Free fall / 自由落体

Upward altitude y above ground, downward velocity v, mass m, gravitational acceleration g, air density ρ, drag coefficient C and projected area A. With still air the signed drag is D = −ρCAv|v|/2. Vacuum sets D = 0. The state obeys y′ = −v and v′ = g + D/m. Displacement = y₀ − y. Energy terms are mv²/2 and mgy. Drag power Dv is nonpositive.

Fourth-order Runge–Kutta (RK4) integrates position and velocity jointly. Both this model and A05 cap internal substeps at 1/240 s. The impact tick is shortened by locating the zero of altitude using 40 bisections on partial RK4 steps. A residual positive height no larger than 10⁻¹⁰ m at a tick boundary counts as contact for numerical purposes. This avoids an extra terminal sample. Final readings are immediately before impact. There is no rebound or collision force. Constant g, density, area and C ignore wind, buoyancy, rotation and speed dependence of C. Large initial speed and high drag demand short steps. The drag law has limited smoothness through v = 0.

Tests compare vacuum travel at 2 s (19.62 m at 9.81 m/s²), impact time with an upward launch, mass independence and energy conservation. For quadratic drag from rest, terminal speed u = √(2mg/(ρCA)) gives v = u tanh(gt/u). The selected high-drag test tolerates 5 × 10⁻⁸ m/s at 0.25 s.

## A04 · Hooke’s law / 胡克定律

A mass m attaches to a massless vertical spring of stiffness k and starts at rest at natural length. Positive extension x points downward. Restoring force is −kx, tension magnitude kx. From mx″ = mg − kx the exact solution is x = (mg/k)(1 − cos ωt), v = (mg/k)ω sin ωt, ω = √(k/m). Elastic energy is kx²/2. No damping, preload, plasticity or spring inertia. The instantaneous load force mg equals spring tension only at the equilibrium position mg/k.

The apparatus imposes a **modelled** elastic extension limit of 0.4 m. If the ideal maximum 2mg/k exceeds it, integration stops exactly at the first threshold crossing, t = acos(1 − 0.4k/(mg))/ω. A turning point exactly at the limit stays in the linear model. The comparison allows eight times machine epsilon relative to 0.4 m to avoid a spurious crossing from binary rounding. After a genuine crossing, equilibrium and period describe an extrapolation of the ideal linear law and may be unreachable. Tests include the 2 N, 100 N/m static extension, conversion of gravitational energy to elastic and kinetic energy, and crossing detection. Trigonometric evaluation incurs phase rounding at very long times.

## A05 · Simple pendulum / 单摆

A point bob of mass m moves on a taut massless string of length L. Signed angle θ is measured from downward vertical. Release is from rest, |θ₀| ≤ 85°. RK4 solves θ″ = −(g/L) sin θ − dθ′, where d is a linear damping rate in s⁻¹. Bob speed is L|θ′|, potential above the bottom is mgL(1 − cos θ). Linear damping removes energy at mdL²θ′² per second. No moving pivot, string stretch, quadratic air drag or support vibration.

The **undamped** period at the initial amplitude uses 2π√(L/g) / AGM(1, cos(θ₀/2)), evaluated with six arithmetic-geometric mean iterations. This equals 4√(L/g) K(sin(|θ₀|/2)) with K in modulus convention. At zero amplitude this reports the limiting period, although the bob does not move. With damping this is a comparison value, not a measured period. Small-angle theory alone would underestimate large-angle periods. Tests compare the 1° case to 2.006 s (±0.0005 s), the 85° formula to a numerically interpolated quarter swing, and energy over 100 s with and without damping. RK4 can drift over many cycles.

## A07 · Moments and equilibrium / 力矩与平衡

Massless horizontal 2 m beam held level, downward point loads mᵢg at xᵢ, pivot at b. Each moment τᵢ = (b − xᵢ)mᵢg is positive anticlockwise. Sum positive and negative magnitudes separately regardless of slider order. The support force is (m₁ + m₂)g. The reported net moment excludes the holding couple required to keep an unbalanced beam level. No angular motion is calculated. Co-located point loads are allowed. Balance uses |Στᵢ| < 10⁻¹⁰ N·m to absorb floating point roundoff. Tests check unequal balanced masses, coincident loads, one-sided loading and force balance.

## B01 · Ohm’s law / 欧姆定律

Ideal constant source U, switch, series ammeter of zero resistance, single ohmic resistor R ≥ 1 Ω and infinite-resistance voltmeter across R. Closed gives V = U, open gives V = 0 across the resistor, with U across the switch. I = V/R, P = VI, E = Pt. Time advances accumulated energy for a constant setting. No source impedance, heating, transients, instrument uncertainty or overload protection. Simulated settings may be unsafe in a real classroom. Tests cover 6 V and 3 Ω, open circuit and power balance.

## Additional lab notes

- [A06, A08 · horizontal impacts and inclined plane](mechanics.md)
- [F01–03 · hydrostatics, measurement intervals and Archimedes’ principle](fluids.md)
- [B03a and B03b · two fixed circuit topologies](circuits.md)
- [D01, D02 and D04 · ray optics and imaging](optics.md)

## Additional reference calculations

These reusable reference cases also support the new interactive investigations. Use classroom-scale inputs.

- Two positive resistors in series or parallel, R₁ + R₂ or 1/(1/R₁ + 1/R₂). Tests use 2 Ω and 3 Ω.
- Static uniform liquid gauge pressure ρgh at depth h and buoyancy ρgV for displaced volume V. Tests use water at 1000 kg/m³ with 1 m depth and 0.001 m³ displaced.
- Flat interface between homogeneous isotropic transparent media, angles from normal in degrees. Snell's law gives sin θ₂ = n₁ sin θ₁/n₂. No transmitted ray angle for total internal reflection. Critical angle asin(n₂/n₁) applies only for n₁ > n₂. Tests check 19.47° and 41.81° within 0.005°. Near critical incidence rounding can affect classification.

## Further reading

- [OpenStax University Physics Volume 1](https://openstax.org/details/books/university-physics-volume-1), §§3.5, 6.4, 8.1, 10.6, 12.1, 14.1, 14.4, 15.1, 15.4–5.
- [NIST DLMF §19.8](https://dlmf.nist.gov/19.8), arithmetic-geometric mean evaluation of complete elliptic integrals.
- [OpenStax University Physics Volume 2](https://openstax.org/details/books/university-physics-volume-2), §§9.4–5, 10.2.
- [OpenStax University Physics Volume 3](https://openstax.org/details/books/university-physics-volume-3), §§1.3–4.

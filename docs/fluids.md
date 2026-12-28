# F01–F03 · Fluids and measurement

Each trial is a static calculation repeated when a parameter changes. The common simulation clock timestamps a reading but never changes a force or pressure at fixed settings. Use manual records and group by controlled variables. Separate the ideal fluid calculations from the deterministic measurement effects in F03. The SVG views are schematics. Distances on screen are calibrated only where a scale is shown.

## F01 · Liquid pressure

For constant density ρ (600–1500 kg/m³), vertical depth h (0–3 m), gravity g (1–20 m/s²) and surface pressure p₀ (70,000–110,000 Pa), balance the forces on a column of horizontal area A. The extra force on its base is its weight ρAhg, giving gauge pressure ρgh and absolute pressure p₀ + ρgh. At 1 m in water with g = 9.81 m/s² the two readings are 9,810 and 111,135 Pa at standard atmosphere. The probe is ideal, the tank is open and the depth is measured at the probe centre. The apparatus readout rounds to 0.1 Pa. No flow, density gradient, capillary effect or sensor noise is modeled.

## F02 · Buoyancy

A rigid block of mass m (0.1–3 kg) and volume V (0.25–2 L, converted using 1 L = 0.001 m³) is placed in the same ideal fluid as F01. Its bulk density is m/V. Overflow maintains a constant water level. Archimedes’ principle gives an upward force B = ρgD for displaced volume D. Final equilibrium sets D = min(V, m/ρ) and mesh reaction N = mg − B. A permeable mesh allows water beneath the block, so the fully immersed formula still applies after sinking. A 2 kg, 1 L object in water at g = 9.81 m/s² therefore needs 9.81 N of support.

The model does not resolve the transient path, rotation, surface tension, viscous drag or stability. A neutrally buoyant block at rest can be at any submerged depth. The drawing chooses one such position. The three bar lengths are normalized by weight for the current trial. The displayed neutral threshold is a relative density difference below 10⁻¹². For masses within 10⁻¹⁴ kg of neutral or below it, the calculation uses B = mg to suppress floating-point artifacts in support force. These tolerances are far smaller than the available parameter increments.

## F03 · Density by displacement

Three simultaneous views show successive observations on one dry, nonporous sample. A thin holder of negligible displacement maintains full immersion. The sample mass range is 20–200 g, volume 10–45 mL and initial water volume 30–50 mL. All permitted combinations fit a 100 mL cylinder. The simulated balance has a known zero offset z from −2 to +2 g. The Zero control clears that offset. The balance resolution q is 0.1–1 g. The cylinder resolution d is 0.5–2 mL. Both instruments round each reading separately to the nearest division, with positive half divisions rounded up. Rounding the division count to 10 decimal places before the tie decision avoids binary representation errors on the configured decimal grids.

For mass reading M and cylinder readings V₁ and V₂, define D = V₂ − V₁. The raw estimate uses M/D and the corrected estimate uses (M − z)/D. Convert mass and resolution to kg and volume and resolution to m³ before dividing. The mass error from resolution is at most q/2. Two cylinder readings together contribute a worst-case volume error d, even without assuming independent rounding errors. The conservative bounds are

- Lower bound (M − z − q/2)/(D + d)
- Upper bound (M − z + q/2)/(D − d)

The smallest possible displacement is 10 mL before rounding, keeping both denominators positive. At 54 g and 20 mL the nominal result is 2700 kg/m³. The bounds cover only known-offset correction and rounding. They are deterministic limits without random noise, statistical confidence or allowances for bubbles, meniscus reading bias, adhesion or calibration drift.

## Evidence and references

Run `npx vitest run tests/fluids.test.ts`. Eight tests cover surface pressure, an oil-column balance, rejected inputs, force equilibrium, volume scaling, default measurements, zero bias and 1,616 interval checks. Absolute comparisons use decimal tolerances of 9–11 places for arithmetic on small finite numbers. Interval containment allows 10⁻⁹ kg/m³ for roundoff. These numerical tolerances describe the software checks only. Browser interaction, hardware and independent classroom review require separate validation.

- OpenStax, University Physics Volume 1, [14.1 Fluids, Density, and Pressure](https://openstax.org/books/university-physics-volume-1/pages/14-1-fluids-density-and-pressure).
- OpenStax, University Physics Volume 1, [14.4 Archimedes’ Principle and Buoyancy](https://openstax.org/books/university-physics-volume-1/pages/14-4-archimedes-principle-and-buoyancy).

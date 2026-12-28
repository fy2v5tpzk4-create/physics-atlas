# B03 · Series and parallel DC networks

These investigations use two distinct, fixed circuits. They share the same resistors, supply and ideal readouts. They do not model arbitrary connections. The two experiments form one item in the B03 syllabus-independent project plan. No curriculum coverage is implied.

## Parameters and conventions

The ideal source voltage V ranges from 0 to 12 V in 0.1 V increments. R₁ and R₂ range from 1 to 100 Ω in 1 Ω increments. Both sliders represent the resistance between their two external terminals. A closed switch has zero resistance and an open switch carries zero current. The fields `closed`, `closed1` and `closed2` use 1 for closed and 0 for open. Current arrows indicate the direction of conventional current in conducting paths when current is nonzero. Arrows have no magnitude scale.

All load voltages are drops measured along the supply-to-return path. The source power is positive when delivering energy. Readouts are ideal observations of circuit state. No additional meter branch, random noise or calibration error is applied. All values are calculated in SI. Small quantities may use a milli prefix on the diagram. Slider values and on-screen rounding do not change the underlying analytical formulas.

## B03a · Series

With S closed, charge conservation gives the same current I everywhere and the voltage drops sum to V. Consequently R = R₁ + R₂, I = V / R and V₂ = V R₂ / R. With S open, both resistor drops vanish and the supply voltage appears across S. Compare measured V₂ versus V only while the switch remains closed and the resistance ratio stays fixed. The slope is dimensionless. With 6 V, 2 Ω and 3 Ω expect 5 Ω, 1.2 A and drops of 2.4 V and 3.6 V. Dissipation is 2.88 W + 4.32 W = 7.2 W.

## B03b · Parallel

Each branch contains an independent switch and one resistor. For switch state sᵢ the branch conductance gᵢ = sᵢ / Rᵢ in siemens. Branch currents Iᵢ = V gᵢ sum to the source current. The equivalent conductance G = g₁ + g₂ equals the slope of source current versus voltage with fixed switches and loads. A conducting branch places the entire supply voltage across its load. An open branch places that voltage across the switch. With both branches closed at the same default settings expect 1.2 Ω, currents of 3 A and 2 A, and 18 W + 12 W = 30 W. Opening S₁ leaves the second resistor at 6 V and 2 A.

## Limits, numerical behavior and verification

For both networks a finite equivalent resistance exists when G > 0, even with a 0 V source. When every path is open, G = 0 and resistance is unbounded. The diagram shows ∞ and the model returns NaN in the optional resistance cell to keep it out of numerical plots. In particular, no inference uses 0/0. The static solver advances elapsed time only. Repeated samples at fixed settings are identical and provide no independent evidence for uncertainty. Power balance compares source VI with Σ VᵢIᵢ. The implementation has floating-point roundoff and no integration error in these readings.

No wire losses, source internal resistance, thermal drift, fuse action, current limits, switching transient or reactive behavior is modeled. Large simulated power values would exceed ordinary classroom component ratings. For supervised physical work, use current limiting and verify real equipment ratings before energizing.

Run `npx vitest run tests/circuits.test.ts`. The suite includes the above benchmarks, zero-voltage and open-circuit limits, branch independence, load exchange, invalid inputs, voltage and resistance sweeps, time-step independence and comparison with Joule heating and the product-over-sum parallel formula. For bounded inputs the tests use 11 or 12 decimal places for floating-point comparisons and exact checks for discrete states.

See [OpenStax, University Physics Volume 2, §10.2, Resistors in Series and Parallel](https://openstax.org/books/university-physics-volume-2/pages/10-2-resistors-in-series-and-parallel).

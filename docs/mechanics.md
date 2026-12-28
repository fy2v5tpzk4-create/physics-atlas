# A06 and A08 · mechanics model notes

The numerical models in `src/modules/mechanics/models.ts` use SI units except the slope angle input, which is in degrees. Parameters are constant over a trial. A change starts the trial again. Time advances in 1/240 s ticks with the final tick clipped to an analytical event. Both trajectories are explicit functions of time and settings. These model equations are deterministic. A separate manual probe can add simulated error. Apparatus artwork is schematic. Use model readouts for calculations.

## A06 Momentum & Collisions · 动量与碰撞

The level rail extends from −5 to +5 m. Two carts of length 1 m have initial centres −1.5 and +1.5 m. Positive velocity points right. Masses range independently from 0.5 to 5 kg, initial velocities from −3 to +3 m/s. The restitution coefficient e ranges from 0 (stick) through partial rebound to 1 (elastic). Rolling resistance, deformation time, rotation, propulsion and rail-end impacts are excluded.

- With initial velocities u₁ and u₂, the initial 2 m gap closes in tᶜ = 2/(u₁ − u₂) when u₁ > u₂. If the gap cannot close before a cart reaches the end of the rail or 12 s elapse, no impulse is applied. For simultaneous contact and exit the collision is resolved first. Times within 10⁻¹² s are treated as simultaneous.
- At contact, the centre-of-mass velocity V = (m₁u₁ + m₂u₂)/(m₁ + m₂) stays constant. The separation speed is w = e(u₁ − u₂). Therefore v₁ = V − m₂w/(m₁ + m₂) and v₂ = V + m₁w/(m₁ + m₂). Motion before and after contact uses the respective constant velocities, even for a contact inside a clock tick. Readings at contact use the outgoing velocities.
- Impulse on A is m₁(v₁ − u₁). Total momentum is Σmv. The loss of translational kinetic energy is ½(1 − e²)m₁m₂(u₁ − u₂)²/(m₁ + m₂), independently checked against the change in Σ½mv². This internal energy is not a temperature measurement. The two direction arrows show signs only. The velocity controls always specify initial conditions.
- With 1 kg each at +1 and −1 m/s, impact occurs at 1 s. An elastic encounter exchanges velocities and preserves the initial 1 J. A completely inelastic one brings both to rest. The observed jump in the velocity graph is bracketed by the recorded samples. Connecting those samples does not resolve force during impact.

Related reading: [OpenStax University Physics Vol. 1 §9.4](https://openstax.org/books/university-physics-volume-1/pages/9-4-types-of-collisions).

## A08 Friction & Inclined Plane · 摩擦力与斜面

A block (0.5–5 kg) starts from rest with its centre at the midpoint of a plane tilted by 0–45°. Positive is downhill. A constant tangential force F from −30 to +30 N acts in addition to uniform gravity g (1–20 m/s²). No tipping, heterogeneous patches, velocity-dependent friction, aerodynamic drag or motion of the support. Trial endpoints are the centre reaching ±4 m from release. No impact response is calculated. A stationary trial remains stationary until interrupted.

- N = mg cos θ is the normal force. The tangential drive excluding friction is D = mg sin θ + F. The scene compares D and friction as signed bars on the same scale.
- A coefficient μₛ in [0,1] sets the static limit μₛN. The control r in [0,1] sets μₖ = rμₛ. At μₛ = 0, μₖ is always zero regardless of r. This parameterization enforces μₖ ≤ μₛ.
- When |D| ≤ μₛN, friction f = −D. A tolerance of 10⁻¹² N prevents threshold jitter from trigonometric roundoff. Above the threshold the release initiates sliding, f = −sign(D) μₖN. Constant forces and μₖ ≤ μₛ ensure that the motion cannot reverse within a trial. The sliding flag indicates the regime immediately following release even at t = 0.
- a = (D + f)/m, v = at and s = at²/2. The end time for a moving block is √(8/|a|). A tick within 10⁻¹² s of this time records the analytical endpoint exactly once. Work done by the drive Ds equals kinetic energy ½mv² plus dissipated energy |fs|. Angular resolution of 0.5° limits a student's estimate of the transition angle.
- At θ = 0°, m = 1 kg, g = 10 m/s², μₛ = 0.4 and r = 0.75, a force of ±4 N is balanced. At +5 N the block accelerates at 2 m/s² over 4 m in 2 s. The external force supplies 20 J, with 8 J of kinetic energy and 12 J dissipated.

Related reading: [OpenStax University Physics Vol. 1 §6.2](https://openstax.org/books/university-physics-volume-1/pages/6-2-friction).

## Reproduction

Run `npx vitest run tests/mechanics.test.ts` for the module checks. These cover signed threshold equality and slip, frictionless mass independence, opposing motion, conservation and impulse, cart sticking and separation, rail endpoints, missed contact and off-tick contact at 30, 120, 240 and 480 Hz. Comparisons involving accumulated floating point time allow up to 5 × 10⁻¹² in the relevant SI unit. The shared suite also probes field corners and invalid values after registration. Browser and real-device readiness are separate verification tasks.

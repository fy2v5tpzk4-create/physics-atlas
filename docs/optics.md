# Geometrical optics · D01, D02 and D04

These stationary investigations use analytic ray geometry. No simulated noise, time integration of light propagation, brightness model or synthetic measurements are involved. The shared clock can timestamp readings, but advancing it at fixed settings leaves the rays unchanged. Use manual records to compare settings. Undefined optical results are optional metrics represented internally by `NaN`, never by a fabricated zero. The separate D03 investigation remains outside this batch.

## D01 · Reflection at a plane mirror

Angles are measured in degrees from the dashed normal to the surface. The laser can be rotated from 0° to 89.9° in 0.1° increments. At exactly grazing incidence the incoming ray would run parallel to the mirror. The diagram uses a 5° protractor scale.

For an incoming unit vector (sin i, −cos i), specular reflection reverses the normal component, giving (sin i, cos i). Therefore r = i. The arms enclose 2i at the point of incidence, while the angle through which the direction of travel changes is 180° − 2i. At i = 0°, the outgoing beam retraces the incoming beam. This stationary ideal mirror has no roughness or finite thickness. Real protractor alignment, line thickness and parallax affect manual readings.

## D02 · Refraction and the critical boundary

The same angle controls apply. The incident medium is above the interface. Choose either refractive index independently between 1 and 2.5 in increments of 0.001. Air (1.000), water (1.333) and glass (1.500) are representative approximations. The calculation assumes plane waves in homogeneous, transparent, isotropic media at fixed frequency.

Snell’s law gives n₁ sin i = n₂ sin t. For a fixed pair of media the slope of sin t against sin i is n₁/n₂. If n₁ > n₂ the critical angle c = arcsin(n₂/n₁) exists. Otherwise the critical metric is undefined. At c the limiting transmitted direction lies along the boundary. Above c there is no propagating transmitted ray. Both t and sin t are undefined and the diagram shows the reflected ray at angle i. Partial reflection, polarisation, evanescent penetration and dispersion are outside this model.

Trigonometric functions use radians internally. For n₁ > n₂, angles within eight machine epsilons times c of c are treated as critical to absorb rounding. This is well below the control step. The actual physical sensitivity near c is large. For example, with n₁ = 1.5 and n₂ = 1, observations at 41.8° and 41.9° bracket a transition at about 41.81°. The chosen step does not hit that exact transition.

## D04 · Thin lens and screen

Light travels left to right. The object is a 5 mm arrow at x = −u. Set u from 0.080 to 0.600 m, focal length magnitude from 0.100 to 0.250 m and screen distance d from 0.020 to 0.600 m, all in 0.005 m increments. Use positive f for a converging lens and negative f for a diverging lens. The first-order model assumes air on both sides and a thin lens with a clear aperture of diameter D = 0.012 m. Real lens thickness, diffraction and off-axis aberrations are ignored.

The model evaluates 1/v = (u − f)/(uf), then v, lateral magnification m = −v/u and signed height h′ = mh. A real image has v > 0 and is inverted. A virtual image has v < 0 and is upright. At u = f, the outgoing rays from one point are parallel. Their inverse image distance is exactly zero. No finite distance, magnification or height is recorded. Avoid inferring v from a rounded reciprocal near this singularity.

For an incident ray from the tip at height h that crosses the lens at height a, the outgoing slope is (a − h)/u − a/f. The ray at coordinate x has height a(1 − x/v) − hx/u. The diagram draws a parallel incident ray (a = h), a central ray (a = 0) and limiting rays (a = ±D/2). Dashed backward extensions locate a virtual image. The vertical scale is magnified by 16 relative to the axial scale, so the picture preserves intersections but exaggerates angles. The lens profile is schematic. A star beside v flags an image tip outside the visible field.

A movable screen samples the geometric diameter of the tip’s spot, D|1 − d/v|, even when the visible part of the screen crops the ray bundle. Any geometric paths drawn beyond the screen predict where the rays would travel if the screen were removed. The dimensionless factor is treated as zero below 10⁻¹⁴ to suppress rounding at exact focus. At u = f the diameter is D. A real image distance may be beyond the bench or between available screen positions. In either case the displayed diameter may remain positive. The results distinguish screen-position resolution from numerical roundoff and from real diffraction.

## Verification

Run `npx vitest run tests/optics.test.ts`. The 14 checks include vector reversal at the mirror, forward and reverse refraction, equal indices, critical and supercritical incidence, invalid inputs, collimation, magnification and spot diameter. Independent slope transfer checks the screen intercepts of marginal rays for both lens signs over 90 parameter combinations. Direct numerical checks use 11–13 decimal places for small SI values and 9 decimal places for tabulated inverse-sine benchmarks. These tolerances specify computation checks. They do not describe classroom instrument accuracy or constitute a physical-device review.

## References

OpenStax, *University Physics Volume 3*

- [1.2 The Law of Reflection](https://openstax.org/books/university-physics-volume-3/pages/1-2-the-law-of-reflection)
- [1.3 Refraction](https://openstax.org/books/university-physics-volume-3/pages/1-3-refraction)
- [1.4 Total Internal Reflection](https://openstax.org/books/university-physics-volume-3/pages/1-4-total-internal-reflection)
- [2.4 Thin Lenses](https://openstax.org/books/university-physics-volume-3/pages/2-4-thin-lenses)

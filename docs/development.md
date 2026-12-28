# Add an experiment

A lab combines a typed model, an apparatus, catalogue metadata, a bilingual lesson and tests. Use the existing `ohm` entry as a small reference. Adding a lab is a reviewed source change. Never evaluate scripts from student files.

## 1. Write the question and oracle

As an example, investigate how increasing depth changes gauge pressure in a static uniform liquid. Set an independent variable (depth), a dependent variable (pressure), controlled quantities (density and gravity) and a safe parameter domain. Document sign conventions, assumptions and limitations. Here pressure is measured relative to the surface and ignores fluid motion. Write a test before designing the screen.

```ts
import { expect, test } from "vitest"
import { hydrostatic } from "../src/engine"

test("pressure at one metre and zero depth", () => {
  expect(hydrostatic(1000, 9.81, 1, 0).pressure).toBeCloseTo(9810, 8)
  expect(hydrostatic(1000, 9.81, 0, 0).pressure).toBe(0)
})
```

See the complete F01 example in `src/modules/fluids`, including the probe scene and bilingual lesson. Add tests of depth doubling, boundary values, invalid inputs and an independent reference. For dynamic models include time-step convergence, conserved quantities and events that occur within a step.

## 2. Specify the model contract

Register a stable lowercase ID in `src/core/types.ts`. Implement a `Model` in `src/modules/<domain>/models.ts` and include it in the engine registry. Use the checked model and field factories in `src/engine/shared.ts`. Each `Field` has a unique key, two labels in English/Chinese order, display unit, inclusive bounds, step and valid default. A `Metric` has a key, labels and unit. Document binary flags and any conversion between input and internal units.

| Hook | Contract |
|---|---|
| `init(p)` | Reject invalid parameters. Return fresh numeric state including `t: 0`. |
| `step(s,p,dt)` | Return the next state in simulation seconds. For a static model advance only time. Use `done: 1` at a terminal event. |
| `read(s,p)` | Return one finite number per metric key using unrounded values. Declare optional metrics explicitly and return NaN only for physically undefined readings. |
| `warning?.(p)` | Return an English/Chinese pair if assumptions reach their limit. |

Keep values plain and serializable. Validate finite numbers and limits independently of slider bounds. Reuse the checked-model wrapper where applicable. Never derive a result by parsing a formatted label.

## 3. Wire the lab into the library

- Extend the catalogue and the lesson registry. Declare a default manual axis pair and static flag in the catalogue. Add control groups in `src/core/groups.ts` when slopes require fixed parameters. Include an explicit worked check, a measurable objective, variables, a method, original questions, model limits, error sources, safety and a checkable reference. Explain where the model differs from classroom instruments.
- Add the apparatus to the SVG scene dispatch. Use model state for geometry and readings. Convert pointer coordinates through the SVG transform and call `set(key, value)`. Test drag under scaling. Provide an equivalent labelled control.
- Update any ID-specific thumbnails and interaction hints. Run the type checker to find incomplete typed registries. Verify existing records after changing any key. Handle incompatible versions explicitly.

## 4. Verify before offering the lab

Follow [the contribution checks](../CONTRIBUTING.md). Exercise pause, resume, step, reset, parameter changes, saved-state restore, both languages, keyboard input, touch, export and a cold offline reload. Compare chart and exported columns against an independent reference, including units. Document evidence with tolerances and test environment. Keep the lab out of accepted totals until these checks and scientific review pass.

## Shared teaching contracts

Provide a bilingual question, a reachable independent variable, a measurable dependent variable, controls and physical validity checks in src/assessment/tasks.ts. Demonstrate the five evidence checks from actual model readings. Select probe quantities from the field/metric registry in src/measurement/noise.ts. Never add error to a state flag. Check the default editor template and round-trip both its assignment and a notebook through their distinct validators. Exercise the report with a missing value, a filter and explicit units. Run npm run catalog to regenerate the inventory and content index. The inventory guard expects the approved 34 topics and 35 benches. Change that contract only when the scope has been approved.

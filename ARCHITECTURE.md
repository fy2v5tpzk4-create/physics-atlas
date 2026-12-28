# Physics Atlas architecture

Physics Atlas 1.1.0-rc.1 is a static browser application. React coordinates the workbench, SVG renders apparatus and the physics engine operates on numeric state. There is no application server, remote database or external computation service. The model and measurement contracts are extension points for future subjects.

```text
index.html → src/main.tsx → library, lesson selection and settings
               ├─ Lab.tsx → typed controls and instrument gestures
               │    ├─ apply parameter patch → init → step → read → SVG scene
               │    ├─ automatic rows + manual marks → select groups → plot, CSV, report
               │    ├─ v1 snapshot → IndexedDB notebook or JSON download
               │    └─ imported JSON → local replay worker → verified, paused run
               ├─ editor/Editor.tsx → validate activity JSON → constrained Lab
               └─ intro/First.tsx → B02 DC solver → B03 captures → shared report
```

The catalogue contains 35 stable workbench IDs. The main shell loads the workbench, editor and first experiment on demand. The physics modules are registered at build time. Imported files can configure an existing model, but cannot add executable code.

## Boundaries

| Source | Responsibility |
|---|---|
| `src/core/types.ts` | Stable experiment IDs, bilingual string pairs, field descriptors, metrics, numeric state and scene contract |
| `src/engine/index.ts` | Parameter validation, numerical evolution, event handling and observable quantities |
| `src/catalog.ts` and `src/education/index.ts` | Library metadata and lessons keyed by experiment ID |
| `src/main.tsx` | Browser entry point and app shell |
| `src/core/run.ts` and `src/core/store.ts` | Fixed ticks, sampling, snapshot validation and browser storage |
| `src/Lab.tsx` | Workbench, controls, simulation lifecycle and data collection |
| `src/instruments/Scene.tsx` | SVG apparatus, visual scales and pointer interaction |
| `src/components/Chart.tsx` and `src/core/stats.ts` | Plot interaction, descriptive statistics and least-squares fits |
| `src/components/Lesson.tsx` and `src/core/starter.ts` | Three starter lesson flows and checks for admissible measurements |
| `src/intro/` | Short B03 circuit lesson, wiring diagnostics, isolated draft and report adapter |
| `src/assessment/` and `src/editor/` | Formative checks and parameter-constrained activity authoring |
| `src/measurement/noise.ts` and `src/core/groups.ts` | Deterministic probe observations and selection of comparable trials |
| `src/reports/` | Common report data, plotted PNG, printable HTML and DOCX generation |
| `src/core/import.ts`, `verify.worker.ts` and `verify.ts` | Portable snapshot size checks, worker lifecycle and replay verification |
| `offline.js` | Post-build cache inventory, version and service worker generation |
| `tests/`, `scripts/` and `.github/` | Model and browser checks, generated indices, packaging and continuous integration |

B02 stores each component as a signed integer on one of 17 slots, together with its probe position. Hidden parameters travel with each sample and save. The scene commits multi-slot changes together. See `src/modules/builder/network.ts` for the DC equations.

The five original models are joined by eleven domain packages in `src/modules`. Each package has models, catalogue, scenes and lessons. Each registry imports only the slice it needs. The home page can render local cover drawings without loading the workbench. `src/engine/shared.ts` supplies validation, field factories and the static clock. `src/instruments/parts.tsx` centralizes SVG parts, hit testing, keyboard increments and coordinate transforms.

## Data flow

The experiment ID selects a `Model`. Inputs are numeric parameters `p`. The state `s` starts at `init(p)` and advances in simulation seconds through `step(s,p,dt)`. A model can end between ticks, for example at first contact with the ground. A static model can change readings immediately when an input changes. The scene receives `p`, `s` and readings `r = read(s,p)`. A drag requests an input change through the same setter used by the workbench. The model knows nothing about pixels or the display frame rate.

Use SI in calculations. The pendulum's release angle and angle readout use degrees, internal angles use radians. Field and metric keys are scoped to their collections. For example, the source and resistor voltage may differ in an open circuit. Round only for display except for the explicit balance and cylinder response in F03. Grams, litres and millilitres are converted before physical calculations. Angle fields display degrees. Some optional measurements lack finite values, such as a refracted angle above the critical angle. These are NaN inside the app and IndexedDB, null in JSON, blank in CSV, and omitted from graph pairs. The label shows the number of valid pairs. A graph's horizontal axis can be a measured variable. Least squares uses the full selected series, while the drawing can reduce dense series to extrema per bucket. A fit is a descriptive tool and carries no automatic claim of independent errors or causality.

## Sampling and snapshot format

Each step advances by 1/240 s unless a terminal event occurs earlier. Samples include an initial reading at time zero and any terminal event. Standard rates of 1, 5, 10, 20, 40 and 60 Hz divide the tick frequency evenly. Each row contains time `t`, metric values and parameters prefixed with `p.`. The automatic series retains the latest 12,000 rows. The physics clock and sampling rate are independent.

`Lab.tsx` collects elapsed time on animation frames, caps the interval at 100 ms, applies playback speed and advances whole ticks in a batch. Remaining fractional ticks carry over. Under heavy rendering load, simulated time can lag wall time. Backgrounding the document pauses a running lab. The Step button requests 12 ticks, up to 0.05 s. Parameter edits reset the automatic series and preserve manual marks. Sampling can miss peaks between observations even when the underlying integrator resolves them.

The version 1 local snapshot holds `date` (timestamp key), `hz`, `run` (ID, parameters, state, tick count and sampled rows), `marks` (manual rows) and `notes`. The optional `view` extension stores playback speed, guided step, manual/automatic series selection, group and plot axes, fit and scatter choices. Earlier files lack this extension and receive defaults. Restores start paused. Temporary viewport, zoom, graph freeze and open menus are not persisted. The validator checks version, experiment ID, sampling rate, parameter limits, permitted missing values, field shapes, time ordering and size bounds.

### Portable snapshots

The notebook accepts JSON files up to 12 MiB. The application sends the text to a bundled Web Worker. It uses JSON.parse without evaluating scripts. Both series are capped at 12,000 rows each. The worker groups rows by parameter tuple and reconstructs each trajectory in increasing time order from the model initial state. The total budget is 3,600,000 physics steps across those groups and a 30 s timeout. Mismatched readings or states beyond 10⁻⁸ × max(1, |expected|) are rejected. Null is allowed only for designated optional readings and must match the reference calculation. On success the app opens the verified run, replacing the final state with the replayed one. It does not add or overwrite an IndexedDB record until the user saves. A long session may exceed portable replay limits while remaining usable in the original local notebook.

Structural checks cannot establish the scientific provenance of a record. Treat snapshots as local data only. When the shape changes, supply an explicit migration with tests against previous saves.

## Storage and delivery

| Storage | Contents | Recovery boundary |
|---|---|---|
| IndexedDB `physics-atlas-v1` / `labs` | Dated notebook copies | A save adds a record keyed by the timestamp. Reopening a copy starts paused. |
| IndexedDB `physics-atlas-recovery` / `draft` | One active workbench draft per tab, legacy `latest` still readable | `src/core/useRecovery.ts` debounces edits for 450 ms and checks every 4.5 s during long runs. It attempts a final write on hiding or leaving. Abrupt shutdown can lose edits. |
| localStorage `atlas.first.series.v1` | One independent wiring lesson draft | Captures are re-solved on load. Replaying replaces only this draft. |
| Other `atlas.*` localStorage keys | Display preferences, favorites and recent IDs | Read with fallbacks if browser storage is unavailable. |
| Cache Storage | Application files by scope and version | Removing offline files leaves drafts and notebook data in place. |

Browser-local saves are tied to the origin and browser profile. Changing host, port or protocol changes the storage boundary. Tabs share the notebook and recovery list at one origin. The tab-local cursor is a slot and last committed date in sessionStorage. In a serialized IndexedDB transaction the writer compares that revision with the stored date, increments the date on update, or forks to a new random slot if another tab changed or deleted the file. Deleting a changed revision is refused. No notebook schema upgrade is needed. Drafts remain until overwritten in their owning tab or manually removed. The tutorial, teacher editor and classroom table compare localStorage content before saving, warn if stale and keep the conflicting edit in memory. That comparison is not an atomic cross-process lock. For isolated builds use separate origins. Clearing all site data or browser eviction can remove work. JSON snapshot export provides a portable workbench backup. The short tutorial exports a report instead.

`npm run build` runs TypeScript in strict mode, bundles the React client through Vite with a relative base and generates `dist/sw.js` from `offline.js`. The generated worker precaches files in the build tree except itself. Documentation and checks packaged alongside the build afterward are separate from the worker's runtime inventory. The build hashes file paths and bytes into a cache version and includes the registration scope in the cache name. Installation waits for the asset inventory to cache. Activation removes earlier versions for that scope. Avoid deploying unrelated files in the same worker scope. Test updates with an older tab open and a saved experiment.

React and strict TypeScript support shared typed controls. SVG provides scalable, accessible instrument geometry without GPU requirements. Ordinary model updates stay on the main thread. Potentially expensive JSON replay is isolated in a temporary worker. See [the model notes](docs/models.md) and [the experiment tutorial](docs/development.md).

## Starter lessons

The optional hash route `#lesson/<id>` wraps an existing simulation for series, collision or lens. `src/core/starter.ts` describes the independent variable, axes and bilingual prompts. The series route re-evaluates paired observations through the existing parallel model. The comparison uses both switches closed with the same two resistances and supply voltage. The underlying marks stay in the original schema.

An optional `lesson` object extends v1 saves with step 0–4, a prediction up to 1,200 characters and a parallel view flag for the circuit lesson. Explanations live in `notes`. The verifier checks fixed parameters, permissible measurements and progression, then replays measurements including earlier trials that continued beyond the current reset time. Explicit notebook saves remain independent of recovery drafts.

### Short wiring path

The shell recognizes `#lesson/series/first` before the regular `#lesson/series` route. `src/intro/session.ts` maps three toggleable leads to B02 grid edges 3, 4 and 11. The lamp branches use 10 and 16. The meter slots use 5 and 15. Source choices are 3, 6 and 9 V. The ideal ammeter has zero voltage drop, so the voltmeter spanning the series combination of that meter and lamp 2 reads the voltage across lamp 2.

A capture requires an allowed topology, the expected lamp state and valid meter positions. The B02 solver supplies branch flows and node potentials. After the first capture the source voltage stays fixed. Each pair of observations preserves wiring while lamp 1 is removed. Learners then rewire for the second topology. `src/intro/lesson.ts` selects one prompt from the current state. The draft contains the prediction, present wiring, four or fewer captured configurations, student text and completion flag. Restoration validates the sequence and solves the captured configurations again. `src/intro/Worksheet.tsx` projects the four rows into the shared report interface. It never invokes notebook save or workbench draft recovery. See [model checks](tests/intro.test.ts) and [browser journeys](tests/intro.spec.ts).

## Activities, assessment and measurements

The workbench applies parameter patches atomically. An activity restricts every patch, including instrument gestures and topology moves, to the same template grid. See [activity format and classroom notes](docs/activities.md). The lazy editor has a separate 64 KiB parser. The notebook uses the snapshot parser and worker for portable imports. Local notebook entries undergo structural validation and any applicable migration. Reopening a custom activity requires its data, so a hash fragment alone never reconstructs an assignment.

Version 1 snapshots accept at most one of `lesson`, `activity`, `assessment` or `instrument`. A report object can carry student method and evaluation. A probe requires strictly increasing uint32 sampleIds with the same length as marks. Raw samples remain immutable. Derive observed from the original index, seed and raw value before grouping. Undo removes the originating mark and identifier, even when the chart displays a computed parallel circuit or a filtered subset. The graph, report and CSV share the same row selection. The notebook stores model values, settings and indices for deterministic replay. Automatic samples and the current clock remain live when the displayed plot is frozen.

Assessment state stores learner choices, written evaluation and self-review flags. Recompute the five objective checks from the selected manual rows and axes on every relevant change. Do not serialize a score. The graph accepts an optional boolean quadratic preference in each plot. For a quadratic, scale x to [−1,1], orthogonalize the quadratic term against the constant and linear terms and reject rank loss. Use the local basis for predictions and residuals. Both graph and report call the same least-squares implementation.

A v1 heat snapshot at the old spurious 95 °C stop can resume only if its historical conditions, time, tick and raw final values match. Preserve recorded rows and advance the resumed state to the next integral clock tick. See [model tests](tests/model-review.test.ts). Future incompatible schemas require a separate migration.

The service worker compares every same-origin response with the SHA-256 of its built asset before populating the new cache. Activation waits for old clients to leave. The running app checks the active worker's cache inventory before reporting readiness. Clearing offline assets uses a scope-specific prefix and keeps notebook data separate. This check detects incomplete deployment or eviction. Server authenticity still depends on the delivery channel.

## Export boundaries

`src/reports/model.ts` prepares a single structured report from the selected rows and student text. The HTML and DOCX paths escape user-entered text for their own formats. Both embed a chart drawn from the report data. Print preview renders the HTML in an iframe. Saving PDF depends on the system print dialog. CSV exports the selected observation rows. A portable JSON snapshot retains the running state and underlying marks even if a plot was frozen or filtered at export.

## Candidate handoff

The settings version and generated inventory follow package.json. The saved format remains v1. A recovered custom activity must match the current route and carry the assignment. Use the home draft after a refresh and save a new notebook copy explicitly.

The selected manual dataset retains capture order. `src/core/groups.ts` classifies rows by a bench-specific list of control variables. The chart, SVG legend and report renderer use the same labels and symbols. A missing finite pair has no drawable marker. Mixed sets with more than six groups fall back to scatter. Fit and descriptive statistics use the complete selected finite pairs regardless of screen zoom or downsampling. Never infer experimental replicates just from equal chart coordinates.

Use the [test instructions](CONTRIBUTING.md) to verify changes and the [release checks](docs/release.md) to distinguish automated evidence from pending classroom and device tests. For new modules follow the [development guide](docs/development.md) and rerun `npm run catalog`. Keep generated indices in sync with the model registry.


## Classroom

The lazy `#classroom` route reuses the existing `Lab`, validated Activity ranges, model records, quantities, instrument quantization, statistics and SVG Chart. The classroom bench sends a row to its owning table. Its transient run does not replace normal notebook recovery. A free bench copies model values through a separate, user-confirmed transfer. Neither route mutates a previous save.

`src/classroom/book.ts` keeps raw text, source values and flags separately from derived statistics. Each row has a maximum of eight trials. The chart receives individual vertical uncertainties and raw positions, with gaps preserved. `task.ts` is the exact, versioned public task protocol. Teacher notes have a different lifetime and browser key. `printTask.ts` generates new HTML for each edition and never hides an answer inside a student document. The classroom uses small local drafts under `atlas.classroom.*`. The existing IndexedDB notebook schema is unchanged.

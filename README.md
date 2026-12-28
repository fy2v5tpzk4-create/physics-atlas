# Physics Atlas

**Explore Physics. Experiment Freely.**

[简体中文](README.zh-CN.md) · [Student and teacher guide](docs/teaching.md) · [Scientific models](docs/models.md) · [Release checks](docs/release.md) · [Contributing](CONTRIBUTING.md)

Physics Atlas is a bilingual virtual physics laboratory for students and teachers. Predict what will happen, move an instrument, change a variable and use your own simulated readings to explain the result. Calculations run in the browser. No account, cloud computation or external asset service is required.

**1.1.0-rc.1 · Release candidate.** This build combines the 35 two-dimensional workbenches, three interactive lessons and the optional short wiring path. [Known limitations](KNOWN_ISSUES.md) and [verification results](docs/release.md) describe the remaining checks. [MIT](LICENSE) covers original code. See [THIRD_PARTY](THIRD_PARTY) for separate terms.

Open [Classroom](http://127.0.0.1:4194/#classroom) on your local server for two exercises, measurement tables, uncertainty bars and editable worksheets. See the [classroom guide](docs/classroom.md).

[Workbench index](docs/inventory.md) · [Release manifest](RELEASE_MANIFEST.md) · [Code of conduct](CODE_OF_CONDUCT.md)

## Start from Public-Source.zip

Extract the archive and enter the directory containing `package.json`. Use Node.js 24, npm and Python 3.

```sh
npm ci
npm run build
python3 -m http.server 4194 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:4194/ on the same computer. Use `py -3` on Windows. Test with a fresh browser profile. New tasks start with blank teacher notes. Model checks are computed from current settings. The offline archive instructions below apply only to a separately packaged runtime.

## Start from the offline ZIP

1. Extract the entire **offline** ZIP into its own folder. Open a terminal in the folder containing `index.html`. You need Python 3 for the following local server. The prebuilt package works without Node.js or an internet connection.
2. Run the command for your system and keep that terminal open during use.

   **macOS / Linux**

   ```sh
   python3 -m http.server 4194 --bind 127.0.0.1
   ```

   **Windows**

   ```powershell
   py -3 -m http.server 4194 --bind 127.0.0.1
   ```

3. Open [http://127.0.0.1:4194/](http://127.0.0.1:4194/) on the same computer. Select **EN** for English. Directly opening `index.html` with `file://` is unsupported.
4. Wait for **Offline ready**. On smaller displays check **Settings & help**. Try reopening the same address without internet access before class. Press Ctrl+C in the terminal when finished.

The [source build](#start-locally-from-source) uses a different workflow. To avoid sharing browser storage with an earlier build, use a distinct port for each version you run in parallel.

<!-- DEMO_URL: Add a verified HTTPS demo here and in README.zh-CN.md only after approval. -->

## Classroom quick start

| Goal | Where to begin |
|---|---|
| Wire a circuit | Choose **Your first experiment** or open [the local B03 tutorial](http://127.0.0.1:4194/#lesson/series/first) after starting the server. Predict what happens when lamp 1 is unplugged. Fit the meters, correct any wiring errors, compare four readings and write an explanation. Allow 5–8 minutes. |
| Follow a lesson | Select **Series & parallel**, **Momentum & collisions** or **Lens imaging**. Each lesson takes you from prediction to controlled trials, a graph and a personal explanation. Plan about 10 minutes each. |
| Explore freely | Search by code or name. Filter by subject and level. Open a workbench and use **Guided experiment** for the investigation card, variables, safety notes, hand check and practice question. |
| Check your plan | **Assessment** checks five aspects of your plan, measurements and graph. Open explanations need human review. No official exam score or syllabus coverage is claimed. |
| Prepare a class | In **Activity editor**, select a template, set control ranges and sampling, write instructions and export a versioned assignment. Students import the activity through the same editor. |

The short wiring path has its own local draft. Exit and return through the home banner to continue. Export the report before replaying. Replay resets only that draft. Lesson durations are planning estimates.

## Try an investigation

**How does current depend on voltage?** Open B01, set 3 Ω and close the switch. Predict the slope of current against resistor voltage. Set the source to 2, 4 and 6 V, using **Record reading** after each change. In **Manual records**, select **Resistor voltage** on X and **Current** on Y. Open **Statistics & fitting** and compare your prediction with a linear fit. At 6 V, Ohm’s law gives 2 A. Now open the switch. Why does the resistor voltage differ from the source voltage?

| Lab | Change | Observe |
|---|---|---|
| A01 · Free Fall | Release height, mass, air drag | Travel time, velocity, acceleration and energy |
| A04 · Hooke’s Law | Load and spring constant | Oscillation about equilibrium and the elastic limit |
| A05 · Simple Pendulum | Length, angle and damping | Angular motion and the ideal undamped period |
| A07 · Moments & Equilibrium | Pivot and load positions | Opposing moments on a beam held horizontal |
| B01 · Ohm’s Law | Source, resistance and switch | Current, resistor voltage, power and energy |

Stationary models update on edit. Resetting clears the live trace and preserves manual readings. In a free experiment, open **Manual measurement** before recording to set up a seeded probe. Compare its measured column with the original model output. Linear and quadratic fits use all finite selected pairs. An undefined value appears as an em dash, an empty CSV field or a JSON null. This can occur at total internal reflection or when the image is at infinity.

## Workbench catalogue

The [bilingual index](docs/content.md) includes formulas, assumptions and worked checks. The 33 original roadmap codes plus A09 give 34 distinct codes. B03 has separate series and parallel benches, bringing the total to 35. Its short wiring exercise uses the existing B02 solver. The simulations complement supervised practical work and omit some real instrument effects and hazards.

| Domain | Benches | Examples |
|---|---:|---|
| [Mechanics](docs/mechanics.md) | 9 | A01–A09 include projectile motion, a force-controlled cart, collision energy loss, static friction thresholds and loss of contact in a vertical loop. |
| [Electricity & magnetism](docs/circuits.md) | 8 | B01–B07 include voltage division in B03a, branch switching in B03b, load power, RC transients, magnetic fields and induction. |
| Thermal physics | 5 | C01–C05 cover specific heat, cooling, phase change, gas laws and conduction. |
| [Optics](docs/optics.md) | 4 | D01–D04 cover reflection, Snell’s law, light-guide losses, real and virtual images and screen focus. |
| Waves | 5 | E01–E05 cover travelling waves, interference, standing modes, single-slit diffraction and Doppler reception. |
| [Fluids & pressure](docs/fluids.md) | 4 | F01–F04 include absolute and gauge pressure, buoyancy, density with instrument rounding and hydraulic force and travel. |

### Compare related investigations

- **A06 and A08** show how different mechanisms affect energy. Compare momentum and kinetic energy before and after impact, then explore the threshold for sliding and work done against friction.
- **F01–F03** separate pressure, buoyancy and density measurement. Vary depth, look for support at equilibrium, then change the balance offset and cylinder divisions.
- **D01–D04** use angles measured from the normal for reflection and refraction. Compare the onset of total internal reflection with the power retained through successive guide reflections. In the lens bench, compare ray intersection with the actual position of the screen.

For custom circuits, B02 provides 12 nodes and 17 component slots. Drag a component or select it and then select its destination. Read a branch with the probe. Modified nodal analysis solves the DC network. B05 provides the separate time-dependent RC model.

[Models and limits](docs/model-reference.md) · [Activities and measurement](docs/activities.md) · [Device checklist](docs/device-checklist.md)

## Saving and reporting

- **Save** makes a local notebook copy. In **Lab notebook**, reopen or delete a copy. Each tab keeps a rolling workbench draft. Concurrent edits to one resumed revision are retained separately. Keep explicit backups of important trials.
- **CSV** exports the selected series. Automatic sampling retains the most recent 12,000 rows. Export before older data rolls off. Write your conclusion and open **Lab report** for HTML, DOCX or print preview. PDF saving depends on the system print dialog.
- **JSON** transfers a workbench snapshot between browsers. Choose **Lab notebook → Open JSON snapshot**. A local worker verifies it by replay. Press **Save** to retain a new copy. See [size and replay limits](ARCHITECTURE.md). Activity templates use a different JSON format.
- Work stays in the current browser profile and origin. No cloud sync is provided. Export before changing device, host, protocol or port, or clearing site data. Check for personal notes before sharing files.

## Start locally from source

Use Node.js 24 and npm. In a checkout or the extracted **source** package, open a terminal alongside `package.json`. First installation normally needs internet access.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. Stop the dev server with Ctrl+C. For a checked production build with offline caching, run the following commands from the source root.

```sh
npm run lint
npm test
npm run build
cd dist
python3 -m http.server 4194 --bind 127.0.0.1
```

On Windows use `py -3` in place of `python3`. Visit the local URL above. The build runs strict TypeScript checks, bundles the client and generates the service worker. Use `npm run catalog` after editing lesson content to update the generated indices. Browser tests require Playwright browsers and system libraries. See [test instructions](CONTRIBUTING.md).

## Offline use and deployment

Use the production build over HTTPS or loopback. The service worker caches the application assets, including the local font, icons and lazy modules. External reference pages still need connectivity. Browsers may evict cached data or restrict storage in private mode.

For an authorized deployment, serve all of `dist/` at a dedicated HTTPS directory ending in a slash. Keep relative paths, serve JavaScript with the correct MIME type and allow revalidation of `index.html` and `sw.js`. Keep the worker at the app root. Redirects, rewritten assets and fallback HTML can prevent cache installation. Test iPad over trusted HTTPS. Ordinary HTTP on a school LAN generally cannot register a worker.

After updating, close all tabs using the site, reopen online and check the version and offline status in **Settings & help**. If files are missing, back up work, select **Remove offline files**, close all app tabs and reopen from the working server. Removing the offline cache leaves the notebook intact. Clearing site data can remove both.

## Development and licensing

- [Architecture](ARCHITECTURE.md), [module tutorial](docs/development.md) and [release scope](docs/release.md)
- [Testing and release workflow](CONTRIBUTING.md), [security reporting](SECURITY.md) and [changelog](CHANGELOG.md)
- [Third-party terms](docs/licenses.md), [dependency inventory](docs/third-party.md) and [runtime notices](public/NOTICE.txt)

Retain the [MIT license](LICENSE) and [third-party notices](public/NOTICE.txt) in copies and builds. Links to external reading do not grant rights to that material.

[User and teacher guide](docs/teaching.md) · [中文操作指南](docs/guide.md)

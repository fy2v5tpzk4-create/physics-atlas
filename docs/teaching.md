# Teaching with Physics Atlas

**1.1.0-rc.1** · [中文操作指南](guide.md) · [Offline startup](START.txt)

See the [complete lab index](content.md) for the 35 workbenches, graph axes, worked examples and limitations. A09 is an additional investigation. B03 has separate series and parallel activities.

Each workbench has an investigation card with a worked check, an exercise and safety guidance in both languages. Ask learners to make their own prediction before they open the check. The workbench is a simulation. Do not reproduce a high-current setting or point a light source at anyone in a practical lesson.

See [Classroom](classroom.md) for measurement tables, graphing, paired circuit and lens exercises and separate teacher and student files.

## Prepare the classroom

Extract the offline ZIP, open a terminal beside `index.html` and follow [START.txt](START.txt). Open [the local library](http://127.0.0.1:4194/) on the same computer. Choose **EN** in the header. The settings panel offers dark mode, larger text and reduced motion. If you use the production app from a school site, open its trusted HTTPS address on every device before class.

In **Settings & help**, confirm the version and that offline files are ready. Disconnect and reopen the same address in the same browser profile. Test the lab and export options you plan to use. Keep a separate browser profile per learner on a shared machine whenever possible. Keep the original ZIP available in case a browser evicts offline assets.

## Your first experiment · B03

Plan 1 minute for a prediction about removing lamp 1 in parallel, 2 for wiring and choosing meters, 1–3 to measure lamp 2 twice in each topology, and 1–2 for a written explanation tied to the four readings. This is a planning estimate. The code does not grade the explanation. Ask learners to trace a path and cite a reading. Displayed brightness illustrates power for ideal 12 Ω lamps. Real filament resistance varies with temperature.

1. Select **Your first experiment** on the library page. Make a prediction about lamp 2 while both lamps are in parallel.
2. Tap numbered gaps to toggle wires and tap a socket to select a meter. Keyboard users can Tab and activate with Space or Enter. If a connection prevents measurement, read the reason, select the meter and change or remove it yourself.
3. Record lamp 2 with both lamps connected. The first reading locks the supply voltage. Unplug lamp 1 and record again. Rewire the pair in series and repeat the two measurements.
4. Use both pairs of readings to explain the paths taken by the current. Finish to prepare a report with the prediction, trials and your own explanation.

Return through the same banner to continue the separate local draft. Export HTML or DOCX before replaying, or print to PDF where available. Skipping goes to the free lab library. Clearing site storage removes this draft. Avoid editing in multiple tabs.

## Optional ten-minute starters

Allow two minutes for an individual prediction, two to change one setting, four to record three different trials and inspect the plot, and two for an explanation supported by measurements. The home page also offers direct access to free workbenches by subject.

- **Series & parallel** compares two closed circuits at each voltage using the same 2 Ω and 3 Ω resistors. Switch the graph to compare source currents. CSV follows the displayed topology. JSON stores the series trials and the comparison is recomputed with the parallel model on reopen.
- **Momentum & collisions** holds cart masses and initial velocities fixed. Learners include an elastic reference and wait for contact on every run before recording. Compare momentum with the kinetic energy loss plot.
- **Lens imaging** varies object distance beyond the focal point of a converging lens. Read image position from the ray intersection with the screen kept fixed.

Tap the graph or use the point arrows. The checklist flags missing trials or inconsistent settings. It does not grade the student's reasoning. Save before changing to free mode. Editing a new trial replaces the current tab’s rolling draft. Separate tabs keep separate versions in the recovery list. Keep important work in the notebook and export JSON. Delete the draft as well as personal saves on a shared device.

For B02, move a component over a highlighted slot, or select a tool then tap its destination. Shift + Enter picks up an existing part and Enter drops it. Escape cancels.

## Student workflow

1. Choose EN in the header. Find a lab by its code. Select **Guided experiment** and identify the variable to change, the quantities to observe and the conditions to hold fixed.
2. Drag an instrument or use its numeric field or slider. Press Enter to commit an edit. Press **Record reading** before changing settings. Changing a parameter restarts the automatic time series. Manual readings remain.
3. Run, pause or step by 0.05 s. A physical endpoint may stop the clock earlier. Static benches recompute on edit. Repeated deterministic points at unchanged settings provide no new independent information.
4. In manual records, select the axes and choose one group of conditions at a time. Inspect individual points and consider whether fitting a straight line is appropriate. Try keyboard arrows to inspect points, Shift + arrows to pan, + and − to zoom and Home to fit. The graph also accepts pinch and pan. Expand a small apparatus using the top-right button.
5. Explain the result in your own words. Save before leaving. CSV exports the chosen series. A frozen graph holds its table and CSV while data collection continues. JSON stores the run, retained data, manual marks, notes and key chart choices.
6. To reopen an exported file use **Lab notebook → Open JSON snapshot**. Verification is local. Press Save after opening to keep another copy. Limits are 12 MiB, up to 12,000 rows per series, up to 3.6 million replay steps and 30 s of verification. An em dash, empty CSV field or JSON null means no finite measurement. Do not replace these with zero.

## Design and collect an assignment

1. Open **Activity editor** in the library. Select a template such as A05. Set an initial angle and gravity, then allow the length to change. Select a sampling rate and minimum record count.
2. Write the question, theory and steps. In **Preview**, check the instructions and control ranges. **Export JSON** before leaving. Use **Try activity** to verify the permitted controls and complete one trial.
3. Give the activity JSON to learners. They open **Activity editor → Import JSON**, check the task and choose **Try activity**. Teacher-authored text stays in the language used to write it. Export a second template for a second language.
4. Learners save their measurements, describe their procedure and write a conclusion. **Lab report** can export HTML and DOCX or open print preview. Choose PDF in the system dialog where supported. To resume the work itself, use the notebook snapshot JSON.

| File | What it contains | How to use it |
|---|---|---|
| Activity JSON, up to 64 KiB | Assignment and permitted controls | Import in Activity editor |
| Snapshot JSON, up to 12 MiB | Run, retained samples, manual measurements, notes and settings | Open from Lab notebook and save a copy |
| CSV | Currently selected rows, including retained rows beyond the most recent 200 shown | Analyze in a spreadsheet |
| HTML or DOCX | Report with embedded plot, simulated records and student text | Read, print or review outside the app |

**Assessment** is a separate workbench mode. Start with empty manual records. Choose the apparatus kit and variables. Collect at least three distinct, valid X values under controlled conditions and set both axes. The five checks cover the kit, variables, data, controls and axes. Discuss the writing separately, including one source of error and how to reduce it. The score provides practice feedback only.

## Three classroom investigations

**What is conserved?** Start with A06. Give a 2 kg cart a speed of +1 m/s and a 1 kg cart a speed of −1 m/s. At e = 1 the outgoing velocities are −1/3 and +5/3 m/s. Momentum stays at 1 kg·m/s and translational kinetic energy at 1.5 J. At e = 0 they move together at +1/3 m/s. Ask where the reduction in translational kinetic energy appears in a real collision. Distinguish the moment of impact from the sampling interval.

**What changes when a path is opened?** With 6 V and 2 Ω and 3 Ω, compare B03a with B03b. Draw each topology. Predict the voltage drops and branch currents before using the switches. Test whether the sum of resistor powers equals source power. Ask which conclusion relies on an ideal voltage source.

**Which observations justify a fit?** In D02 plot sin t against sin i for one pair of media. Predict the slope, then exchange the indices. At total internal reflection there is no transmitted angle to include. Compare this absence with a genuine zero angle at normal incidence. Repeat the discussion with D04, where image distance can diverge but vergence approaches zero.

## Evidence to collect

Ask for a predicted trend, a table with units, controlled conditions, an appropriate graph and an explanation of at least one discrepancy. In F03 the instrument divisions and known zero offset are modeled. Its bounds are worst-case rounding bounds. They are not confidence intervals. In A05 and A01 numerical integration introduces a different source of error. The optional manual probe models seeded noise and quantization separately from the raw model. See [teacher activities, assessment, measurement and reports](activities.md).

## Recovery and shared devices

| Symptom | Check |
|---|---|
| No offline-ready indication | Use the production build on local loopback or trusted HTTPS. Check **Settings & help** for missing files. When the server is available, remove the offline files, close all app tabs and reload to cache them again. |
| A notebook entry seems to be missing | Reopen the same browser profile, protocol, host and port. The wiring draft opens through the home banner. Workbench drafts and saved notebook copies are separate. |
| Import fails | Check the file type, size and activity versus snapshot distinction. Preserve the original file. Long simulations can exceed the replay budget. Use CSV for external analysis if needed. |
| A point is missing | Check the selected series, group, axes and probe range. A physically undefined value cannot contribute a finite pair. Unfreeze the graph to follow the current run. |

Offline availability depends on the browser profile and origin. On shared devices, export needed work and remove personal records before passing the device to the next class.

# 1.1.0-rc.1 · Maintenance candidate

- Each tab has a rolling workbench draft. The draft list is shared across the origin. A fork retains both versions when tabs resume and edit the same draft. Remove unused drafts manually. A new trial in the same tab can replace its previous draft. Sudden browser termination, quota exhaustion or site data removal can still lose unsaved edits.
- The introductory lesson, active assignment, classroom table and teacher task have distinct localStorage keys. An older tab detects changes already persisted elsewhere and warns before overwriting. Edits then stay in memory. Copy or export them before reloading. Exact simultaneous writes across processes can still race. Editing one classroom item in several tabs is discouraged.
- Student downloads exclude teacher notes. The teacher workspace is accessible to anyone using the same profile. Use separate profiles. Shared-device isolation and automated grading of written reasoning are outside the application.
- B02 uses a bounded DC board. The [circuit guide](docs/model-reference.md) explains assumptions, overloads and diagnostic limits. See [model scope](docs/model-reference.md) and [classroom uncertainty](docs/classroom.md). Simulations are teaching aids.
- Physical iPad Safari, macOS Safari, Windows Edge, hardware printing, independent teacher review and authenticated host recovery are pending. Hosted CI and public deployment have not run. Original code is licensed under MIT. This snapshot does not establish that a public release took place.

## Scope and privacy

- The source snapshot has no teacher notes or answer files. Teachers can enter local notes, and the application can calculate reference readings from the assigned conditions. A shared profile can still reveal local drafts.
- Model examples and assessment checks are visible in source. Do not use this offline client for secure examination or storage of protected material.
- The classroom graph supports vertical uncertainty on measured readings. Cross-file curve overlays, arbitrary component combinations and general nonlinear fitting are outside this release. Curriculum labels indicate study depth only. Real device trials and independent teacher review are pending.
- Historical upgrade fixtures require access to the matching historical Git revisions. The public tree includes the tests without the private repository or archives.

# Physics Atlas 1.1.0-rc.1 · Third-party review / 第三方授权核对

Original project code and its accompanying project-authored software documentation are under [MIT](../LICENSE). Included third-party components retain their own terms. See [THIRD_PARTY](../THIRD_PARTY) and the [locked package list](third-party.md). No rights in linked books, trademarks, assessment material or personal data are implied.

原创代码采用 MIT。第三方依赖、图标与字体保留各自许可。源代码快照不含已安装的 npm 包、字体文件、截图、试卷、教师答案文件或个人记录。发行编译产物时应同时保留 LICENSE.txt 与 NOTICE.txt。

## What travels with the application

Keep the complete `public/NOTICE.txt` in source and `NOTICE.txt` at the root of every static distribution. The source tree, generated browser module graph, web worker, CSS font URL and static assets were checked for this version. The aggregated notice contains the applicable copyright and permission texts.

| Component | Bundled use | Terms and required handling |
|---|---|---|
| React and React DOM 19.3.1, Scheduler 0.28.0 | UI and scheduling | MIT. Preserve copyright and license notices. |
| Lucide React 1.91.0 | Interface icons | ISC plus MIT for the Feather-derived icons listed in the package license. Preserve both texts and the icon list. The ISC metadata alone is incomplete. |
| Fontsource Variable Inter 5.3.2 | One local Latin variable WOFF2 from the package | SIL OFL 1.1. Keep the font under OFL with copyright and license. Do not sell the font by itself. Respect any reserved names if modifying. The packed bytes match the package. System fallback fonts are not shipped. |
| Vite 8.4.2 and Rolldown 1.4.0 | Module preload, dynamic preload and bundler runtime helpers | MIT. Include Vite core and Rolldown notices. Preserve the related Rollup and esbuild MIT notices from Rolldown's THIRD-PARTY-LICENSE as a precaution. The compilers and native bindings are excluded from the runtime package. |

Inter asset SHA-256 is `7607354f1c7c3affaa83d5efbc70b35528d5f4a9d2976f5537c21a5ffc9caa90`. The app copies `inter-latin-wght-normal.woff2` unchanged. See the [OFL text and guidance](https://openfontlicense.org/).

## Code, teaching material and artwork

- Calculations are implemented in the repository under `src/engine` and `src/modules`, including the circuit solver. The numerical formulas and assumptions are documented in the [model index](content.md). No external physics engine, pretrained model, model weights or third-party dataset was identified in the shipped resources. No external audio, video, stock illustration or remote font service was identified.
- The lesson references link to OpenStax as further reading. The resource inventory contains no copies of those books, exam papers or marking schemes. Links confer no permission to copy a source's wording, figures or branding. Confirm permission or applicable terms before adapting protected expression.
- `public/atom.svg`, the SVG apparatus in `src/instruments`, the scene and card components and the introductory bulbs are drawn in the project tree. Charts and report PNGs are generated from simulated readings. The ZIP and OOXML writers in `src/reports` add no external runtime dependency. Application screenshots are excluded. The DOCX test builds a one-pixel PNG from a generated RGB value.
- This technical inventory does not certify ownership of outside works or grant trademark rights. Record the creator, source, license, changes and required attribution for future assets.

## Tooling and limitations

The lockfile lists 97 npm packages, including platform alternatives. Metadata counts are 55 MIT, 26 Apache-2.0, 12 MPL-2.0, 2 ISC, 1 BSD-3-Clause and 1 OFL-1.1. On the Linux review system 51 installed package manifests agreed with the lockfile. Fifty had top-level license files. The Linux x64 GNU Rolldown binding declares MIT in its manifest and points to the MIT-licensed Rolldown project. It supplied no separate top-level license text. Verify the binding's full terms before any future redistribution of that binary. A separate registry check matched the name, version, integrity string and declared license of all 97 entries. For the 46 uninstalled optional entries this is metadata verification only. Their platform binaries are excluded.

The source archives contain dependency manifests and the lockfile. Do not bundle `node_modules`, test browsers or platform binaries. If redistributing tools, separately review their internal components and complete upstream notices, including Apache-2.0 attribution and change notices, BSD terms and any applicable MPL-2.0 source availability requirements for Lightning CSS. These tools run during development. The application ships their build outputs and the listed browser helpers. This review covers this distribution and does not approve repackaging the tools.

## Reproduction

Run from the source root using Node.js 24.

```sh
npm ci
node scripts/licenses.mjs
python3 scripts/registry-check.py  # optional network access
npm run build
node .github/check-notices.mjs
```

The first script compares the lock metadata and installed manifests with the inventory and upstream license texts. The post-build check verifies the notice, compares the font bytes, and performs an in-memory build to inspect browser and worker module identities. It leaves the production directory untouched. After reviewing dependency or asset changes, regenerate with `node scripts/licenses.mjs --write`, inspect the diff, update this review, rebuild and repeat the checks. Vulnerability scanning is a separate release check.

本轮清单包含 97 项 npm 锁定依赖，其中本机安装的 51 项已比对版本与许可证元数据。其余 46 项为未安装的可选平台依赖，已比对锁文件和 npm 官方元数据，未安装或审查其二进制。运行包保留完整许可声明和未改动的 Inter 字体。源码包不含依赖安装目录和浏览器程序。若未来重新分发构建工具、改动字体或另引入模型、素材，须重新审查。

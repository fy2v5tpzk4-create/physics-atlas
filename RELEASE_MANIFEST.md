# Physics Atlas 1.1.0-rc.1 · Public-Source.zip

**Scope**　Source snapshot prepared for an independent GitHub repository. There is no linked Git repository, public push, populated classroom or public endpoint in this download. The release remains an RC. Keep the public tree separate from any earlier private checkout.

## What is included

| Path | Purpose and redistribution basis |
|---|---|
| LICENSE, public/LICENSE.txt | Standard MIT text for original project software and its accompanying software documentation. The copyright line uses the collective project attribution for 2026. |
| THIRD_PARTY, public/NOTICE.txt, docs/licenses.md, docs/third-party.md | Upstream notices, component roles and locked versions. Preserve original conditions. |
| src, public/atom.svg, public/manifest.webmanifest, index.html, offline.js | Project-authored TypeScript, CSS and SVG geometry, translations, simulation logic, student-facing examples and offline shell. No hosted service required for calculations. |
| package.json, package-lock.json, tsconfig.json, vite.config.ts, playwright.config.ts | Pinned install and configuration. The npm private flag prevents accidental registry publication. Dependency licenses are independent. |
| tests, scripts, .github | Project tests with synthetic inputs, build and validation scripts, CI and contribution templates. The image fixture is generated from a pixel in test code. |
| README.md, README.zh-CN.md, docs, root guides | Bilingual instructions, references, original model descriptions, known limitations and checklists. External educational links are references only. |
| SHA256SUMS | SHA-256 of every other file in this source snapshot. Run `sha256sum -c SHA256SUMS` before local edits. |

## Selection and limitations

Only selected source paths and reviewed accompanying files are in the archive. The history check covered 39 reachable commits, 656 unique file objects, commit messages, file names and author metadata. Earlier screenshot versions and a literal PNG test fixture lacked separate release records and were excluded. No private repository files, Git history, personal records, credentials, saved answers, teacher-only worksheets, historical documents, maps, third-party photographs, audio, embedded textbook pages, package caches, compiled distributions or browser binaries are part of this snapshot.

A new teacher task has blank notes. Model checks are calculated locally from the selected settings. Student hand calculations, public physics examples and test expectations are retained. Existing local drafts are not altered. Anyone using the same browser profile can access that profile's local data.

This technical review does not independently establish legal title to outside works or prove the absence of every possible secret. No trademark rights or permissions to redistribute linked content are inferred. [Known limitations](KNOWN_ISSUES.md) and [test instructions](CONTRIBUTING.md) apply.

## 中文说明

本包仅供从独立目录建立公开源码仓库，版本保留为 1.1.0-rc.1。原创代码采用标准 MIT，第三方版权和授权文本另行保留。项目自绘仪器与原子图标由矢量代码生成。旧截图、原图像测试样本、教师专用答案、真实人员数据、未授权资料、私有提交历史和运行包均未带入。教师可在本机填写讲评，学生公开手算例题仍在。原私有仓库与旧档不变。

完整性清单为本次快照内除校验文件自身以外的全部文件逐项列出 SHA-256。请先核对再修改。禁止将既往工程回归数字作为此快照的实测结果。本包不代表完成外部验收或已执行公开发布。

## CI correction · 发布前修复

The reviewed source archive has SHA-256 `e2b6087b7da4aadd0c82e4a565893eea58e507612a865a1e9f22a8e705086208`. This repository includes one subsequent correction to the timing of number-field initialization, a regression case for input at first render and the updated manifest and file hashes. The D04 focal singularity checks and physics model are unchanged.

初次 WebKit 检查暴露首屏输入可能丢失的问题。修复仅涉及输入框初始化时机，并增加对应测试。校验和针对当前提交的文件，原始审核包保持不变。

# Security and privacy

Use the repository's **Security → Report a vulnerability** option if enabled. For a private checkout, use the existing private channel to the project owner. A public contact has not been designated. Establish a private reporting channel before publication. Keep credentials, student data, vulnerability details and proof-of-concept files out of public issues.

Provide the version, affected platform, minimal steps with synthetic data, expected behaviour, impact and any mitigation. Maintainers should reproduce in isolation, check saved data and offline clients, test the fix, coordinate disclosure privately and document affected versions and upgrade steps.

Treat browser storage as untrusted. Validate shapes, ranges, finite values, lengths and versions at boundaries. Keep imports data-only, avoid rendering untrusted HTML, and never embed credentials. Export before clearing site data. Use a dedicated origin for a hosted installation. Other code on the same origin can access local records.

Review lockfile changes and run `npm audit` before release. This check needs registry access. Assess advisories for reachability and update with regression tests. Avoid automatically applying breaking dependency upgrades.

Portable JSON files use a local replay worker and are never executed. The import cap is 12 MiB. Structural checks, allowed parameter grids, observation counts, replay work limits and numerical consistency checks reject many invalid files. These checks do not authenticate provenance or protect records against another application on the same origin. User notes are plain text. Review exports before sharing them with a class. CSV includes numeric series and application-defined labels only.

Activity imports have a separate 64 KiB cap. Their template, control grids and text bounds are validated before preview. They never execute equations or HTML. Reports escape text in HTML and OOXML. HTML embeds the chart locally and restricts resources with a content security policy. Reports can contain original notes, predictions and self-evaluation. Keep reports and notebook files private. Neither a validated file nor a deterministic measurement seed proves authorship.

The offline installer verifies bytes against a build manifest and declines redirected downloads. Serve assets unchanged over a trusted origin. An origin compromise can replace the manifest itself. Do not treat local cache verification as a signature.

## Candidate review and disclosure

For 1.1.0-rc.1, provide a minimal synthetic example, the affected version, browser and installation mode, the effect on confidentiality, integrity or availability, and a safe reproduction outline. Do not post an unredacted notebook, diagnostics containing private paths, a live authentication URL or a browser profile. No public support window or response time is guaranteed. Older teaching builds should be reproduced against the current candidate in a fresh, separate profile after export.

Maintainers should acknowledge privately, establish impact and affected versions, preserve a small regression case, review the correction, and coordinate disclosure with the reporter and project owner. Publish a fixed version and an advisory only through the authorized release process. For a compromised secret, revoke it at the issuer before cleaning the repository and history. For a suspected data-loss regression, pause distribution and preserve original exports. Never ask a learner to clear storage before backup.

## Release controls

- Run `python3 scripts/preflight.py --dist` on reviewed files. Add `--history` for a full Git checkout. Inspect authors, screenshots and license notices manually. Pattern detection cannot establish that a repository is free of sensitive information.
- Use `npm ci`, `npm audit` and `node .github/check-notices.mjs` after building. The advisory service receives dependency names and versions. The optional `python3 scripts/registry-check.py` compares public npm metadata with all lock entries. Review any drift before release.
- CI pins actions to commits and requests read-only repository access. It runs untrusted changes without publishing permissions or app secrets. Do not add write tokens to pull request tests. Configure GitHub private vulnerability reporting or an approved private contact before opening the repository.
- Use a dedicated origin and update with the complete static directory. Hosting or proxy authentication may prevent offline startup. Keep the previous archive and test migration in a separate browser profile.
- The short B03 lesson uses a separate browser-local slot. Neither that slot nor the notebook is encrypted. Use distinct OS or browser profiles on shared devices. Reports and exports may include free text and must be reviewed before sharing.

安全问题请经已启用的私密报告入口或现有项目所有者私密渠道提交。请用合成数据说明受影响版本、设备、操作步骤和影响范围，勿在公开 Issue 中提交漏洞、学生记录、登录链接、密钥或完整日志。未备份前勿清除浏览器数据。


Classroom JSON is an independent, size-limited public schema. Student print output and task JSON exclude the private answer field. Teacher workspaces have no login barrier. Use separate profiles on shared equipment. Review public prompts for accidental answer text and redact learner names before reporting a problem.

The recovery list can contain multiple drafts per origin. Deleting a notebook copy does not delete a draft. Use the draft controls as well. Clearing site storage will remove local work, including classroom and introductory sessions. Export first.

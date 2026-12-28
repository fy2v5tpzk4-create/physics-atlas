# Contributing to Physics Atlas

Read the [code of conduct](CODE_OF_CONDUCT.md), [security policy](SECURITY.md), [architecture](ARCHITECTURE.md) and [module guide](docs/development.md). Keep this candidate focused on reproducible faults. Describe the physics, unit conventions, independent check, tolerance, model limits and effect on stored work. Include both languages, keyboard and touch access, and an offline check for interface changes.

Contribute only material you may distribute under the [MIT license](LICENSE). List any third-party exceptions, their sources and required attribution. Keep student work, teacher solutions, browser profiles, personal details, unpublished assessments, unlicensed illustrations, private logs and credentials out of patches, issues and examples. Use synthetic test fixtures. Report vulnerabilities privately.

## Local checks

Use Node.js 24, npm, Python 3 and unzip. Start at the project root. The Playwright HTTPS check also requires OpenSSL. Linux browser hosts may need Playwright system packages.

```sh
npm ci
npm run catalog
npm run lint
npm test
npm run build
node .github/check-notices.mjs
python3 scripts/preflight.py --dist
npx playwright install chromium firefox webkit
ALL_BROWSERS=1 npm run e2e -- --workers=2
```

For changes to teacher export, run `npm test -- tests/taskSheet.test.ts tests/reports.test.ts` and, after building, `npm run e2e -- tests/classroom.spec.ts --project=chromium --grep "Teacher locks"`. For export and recovery use `node scripts/local-checks.mjs records storage builder-panel`. Test only with a disposable browser profile. Document failures, rechecks and unavailable platforms separately.

## Release review

- Check `npm audit`, `node scripts/licenses.mjs` and, online, `python3 scripts/registry-check.py`. If dependencies change, review the new terms, update notices, run `node scripts/licenses.mjs --write` and refresh THIRD_PARTY with the exact public/NOTICE.txt appendix. Never silently relicense upstream content.
- For a full local Git checkout run `python3 scripts/preflight.py --history --dist`. Review identities, provenance, assets and all output manually. The optional historical migration harness in tests/upgrade.mjs needs a matching baseline revision. Historical Git objects are intentionally absent from the public snapshot.
- In a clean reviewed Git checkout, build before running `python3 scripts/package.py`. Run `python3 scripts/rebuild.py --offline` with a populated npm cache. Extract the resulting offline ZIP and run `node tests/content-start.mjs PATH_TO_EXTRACTED_RUNTIME`. The production app requires loopback HTTP or HTTPS. External checks are listed in [the device sheet](docs/device-checklist.md).
- The [CI workflow](.github/workflows/ci.yml) has read-only repository access and no publication job. Do not redistribute private repository history.

请用合成数据复现问题，注明单位、边界条件、预期值、误差与复现步骤。维护候选版不扩充功能。请勿在公开工单中包含学生记录、教师讲评、账号信息或未授权的内容。

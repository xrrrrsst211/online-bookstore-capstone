# Lab 0 verification — 2026-12-01

Agent-generated record of actual tool execution, explicitly requested by the student in [development prompt](../../docs/ai-prompt-log.md). Not a student screenshot or fabricated historical evidence. Existing evidence and wiki/raw were preserved.

## Context and provenance
- Selected project: online-bookstore, `D:/Labs/online-bookstore-capstone`.
- Baseline HEAD: `6d4a984154c507fbf17441232e2253c5b53ffbd8` — `chore: import full-stack starter`. Results apply to the working tree, not a new commit.
- Initial status: modified wrangler.jsonc; untracked .agents/, .specify/, package-lock.json. These were preserved, with a minimal trailing-comma correction in Wrangler.
- Windows 10.0.19045 AMD64; Node v26.13.0; npm 11.20.0; Git 2.52.0.windows.1; uv 0.13.9; Specify CLI 1.4.2 with Python 3.12.16; Wrangler 4.50.0; Vitest 3.2.4.
- See [actual tooling output](2026-12-01-tooling.txt). No toolchain installations or upgrades were performed.

## Spec Kit initialization inspection
Existing .specify/init-options.json and integration.json both identify v1.4.2, generic integration, PowerShell scripts and command directory .agents/skills. Nine generated plain Markdown commands exist: analyze, checklist, clarify, constitution, converge, implement, plan, specify, tasks. Templates, PowerShell helpers, manifests and workflow registry exist. specify version confirmed 1.4.2; specify check reported “Specify CLI is ready to use!”; specify init --help confirms --integration generic and --integration-options with --commands-dir. No reinitialization or overwrite was performed.

These are plain command files, not SKILL.md packages. The course skills and generated specify command were read explicitly; automatic OpenClaw registration is not claimed. Constitution remains an unapproved placeholder; specs contains only README.md. Initialization is present, but it does not match the README candidate v1.4.4. Student/instructor must choose approved version alignment before later SDD work.

## Wrangler review
- Exactly one D1 binding: DB, remote:false; all SQL commands explicitly use --local. Existing database identity/name preserved.
- ASSETS retained for static React delivery. No AI, Vectorize, Queue, Durable Object or other service binding added.
- WRITES_ENABLED default remains "false"; compatibility date remains 2025-11-15.
- Removed only a trailing array-entry comma (plus its blank line) to satisfy scripts/check-starter.mjs and the integration runner, both of which use strict JSON.parse.
- Regenerated worker-configuration.d.ts with npm run generate-types: successful; stale bookstore_capstone_db declaration removed, leaving DB and ASSETS. No hand-edited runtime types.

## Actual verification results
- npm run check:starter: exit 0, structure/default write guard checked.
- npm run typecheck: exit 0, Worker/client/tests checked. Repeated after generated type refresh: exit 0.
- npm run build: exit 0, public/assets/app.js 185.4kb (generated/ignored); integration script also rebuilt successfully.
- npm run test:unit: exit 0, 1 file / 1 test passed (write guard).
- npm run test:ui: initial default-worker attempt stalled after Vitest startup and was manually cancelled; no pass claimed for that attempt. Retry `npm run test:ui -- --maxWorkers=1 --minWorkers=1`: **exit 0, 1 file / 2 tests passed**, duration 97.10s (jsdom environment 55.04s, setup 33.03s). Test configuration/source unchanged. UI uses mocked fetch, not live D1.
- `node_modules/.bin/wrangler.cmd d1 execute DB --local --command "SELECT 1 AS ok;"`: exit 0, resource location local, one command successful, results `[{"ok":1}]`. No business table/migration required.
- `npm run test:integration`: **failed**, inner command exit 1: `Error: Local Worker did not start or D1 health failed`. No HTTP integration tests reached; this is NOT a live health pass. The surrounding PowerShell chain exits 0 because its final command prints the inner exit code; `INTEGRATION_EXIT=1` is authoritative for the test.
- [Actual local command output](2026-12-01-local-checks.txt), with database UUID redacted. The single-worker UI retry output is included in that log.

## Remaining limitations and student actions
- Node 26.13.0 is outside package.json engines >=22 <23. Passing checks here do not prove Node 22 reproducibility; rerun in the course-approved runtime.
- Spec Kit v1.4.2 differs from README candidate v1.4.4; no upgrade approved/performed. Constitution still requires Lab 1 approval.
- Student ID was not supplied; proposal marks it honestly. Book Wishlist narrows the course Wishlist & Price Alert example and needs instructor scope acceptance.
- Wishlist AC-EXT-01/02/03: **Not run**, design-only. No schema/migration/API/React/test implementation created.
- Live browser rendering/screenshots, Obsidian vault-open proof, Telegram connectivity, npm ci reproducibility and remote GitHub/Cloudflare access: **Not verified in this task**. UI mocks are not live integration proof.
- No deployment, remote migration, commit or push. No baseline commit created; existing HEAD inspected only.

## Changed paths in this task
- wrangler.jsonc (minimal syntax fix over existing student edits)
- worker-configuration.d.ts (ignored/generated binding refresh; not a tracked source edit)
- docs/proposal.md; docs/ai-prompt-log.md
- wiki/index.md; wiki/log.md; wiki/design-decisions.md; wiki/test-results-and-lessons.md; wiki/sources/lab0-2026-12-01.md
- evidence/setup/2026-12-01-* (new authorized evidence only)
- Ignored generated app bundle/local runtime state may change during verification. No business migration or seed run.

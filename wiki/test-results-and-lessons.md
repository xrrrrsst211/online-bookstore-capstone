# Test results and lessons
Record actual commands, environment, result, evidence path, AC, commit and learning. **Not run** until verified. Keep negative controls clearly labeled.

## 2026-12-01 — Lab 0 local verification
See [[sources/lab0-2026-12-01]] and the [actual setup record](../evidence/setup/2026-12-01-lab0-verification.md) for command results and limitations. Baseline tests do not verify Wishlist AC-EXT-01/02/03: those remain **Not run**, design only. jsdom with mocked fetch is not live browser/D1 proof. Local D1 SELECT 1 demonstrates connectivity, not a business schema.

Lessons: JSONC accepted by Wrangler can still fail the starter runner’s strict JSON.parse; generated binding declarations can be stale even when TypeScript passes; successful checks on Node 26 do not establish Node 22 reproducibility.

Final requested checks: typecheck/build passed, unit 1/1 passed, UI single-worker retry 2/2 passed, local D1 returned ok=1. Default UI attempt was cancelled after stalled startup; extra HTTP integration failed its Worker health startup check. Exact commands/output: [local checks](../evidence/setup/2026-12-01-local-checks.txt). No Wishlist AC is marked passed.

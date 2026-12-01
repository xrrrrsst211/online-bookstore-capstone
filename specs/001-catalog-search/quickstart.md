# Planned validation quickstart
Status: Draft, NOT EXECUTED. Run only after human approval of tasks and migration/fixture design.

1. Work in D:/Labs/online-bookstore-capstone, inspect Git status and preserve existing data.
2. Resolve course Node/Spec Kit version alignment; verify local Worker startup before acceptance work.
3. After approved implementation, use npm run generate-types, npm run typecheck, npm run build,
npm run test:unit, npm run test:ui and npm run test:integration. A single-worker UI retry is diagnostic,
not permission to hide an initial failure; record both runs if needed.
4. The integration runner must create isolated local D1 state and apply the approved migration/fixture
inside that state. Do not run reset SQL against the student's normal .wrangler state. Never use --remote.
5. Verify [API contract](contracts/api.md) against synthetic fixture IDs, including database/DATABASE,
no match, 12 matches, absent/empty query, escaped wildcard and injection-looking values.
6. Run [data-model](data-model.md) JOIN, GROUP BY, EXPLAIN QUERY PLAN and constraint matrix against
isolated local fixtures. Capture actual output and explain indexes/SCANS without assumed success.
7. For an approved seeded local demo, npm run dev; open the printed local URL, inspect catalog, category
list, details, query submissions and network IDs. Compare with direct local SQL. Record loading/error/
empty behavior and screenshots only when actually observed. Do not claim mock tests prove this.
8. Populate traceability with actual output, date and working-tree/commit context; label any failures
and Not run items. Obtain human review. Do not deploy, commit or push as part of this request.

Expected outcomes are the spec ACs, not current results. All feature acceptance checks are Not run.

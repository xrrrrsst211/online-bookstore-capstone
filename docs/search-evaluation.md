# Search Evaluation

Use at least five fixed queries and predefine expected IDs; compare LIKE, FTS5 and vector results. Repeat timing (e.g. five trials), distinguish cold/warm, report median and precision@k when applicable.

| Query | Expected relevant IDs | Method | Actual IDs | Trial ms | Median | Precision@k | Evidence |
|---|---|---|---|---|---|---|---|

Not run.

## Session 2 - LIKE and FTS5 Evaluation

Date: 2026-12-02

| Method | Query | Observed query plan |
|---|---|---|
| LIKE | database | SCAN books |
| FTS5 MATCH | database | SCAN books_fts VIRTUAL TABLE INDEX 0:M2 |

FTS5 returned books with IDs 1, 2 and 10
for the query "database".

The LIKE query plan demonstrated a table scan.
The FTS5 query plan demonstrated virtual table index usage.

FTS5 synchronization tests:
- INSERT trigger: PASS
- UPDATE trigger: PASS
- DELETE trigger: PASS

FTS5 trigger tests: 3/3 PASS.

Limitations:
- No reliable performance advantage is claimed from query plans alone.
- Five-query relevance benchmark: Not run.
- Repeated timing and median measurements: Not run.
- Precision@k evaluation: Not run.
- Vector search comparison: Not run.

FTS5 recovery:
The external-content FTS5 index can be rebuilt from
the authoritative books table using the rebuild command.
Rebuilding an index does not recover deleted source records
and is not a substitute for database backups.

## 2026-12-02 remediation — FTS5 recovery clarification
Cloudflare documents that export is unsupported for virtual tables, including databases containing them. Therefore wrangler d1 export is not a full-database backup solution after 0002_fts.sql.
Source checked 2026-12-02: https://developers.cloudflare.com/d1/best-practices/import-export-data/#known-limitations
Proposed later remote-demo strategy: student-authorized D1 Time Travel restore point before remote changes; no remote operation is performed or claimed here. Alternative drop-export-recreate workflow must first be approved and rehearsed on a disposable copy: preserve authoritative relational tables, manage FTS-dependent triggers, remove derived virtual table, export, restore relational data, recreate FTS table/triggers and backfill. Do not blindly reapply an already-recorded migration. That workaround and Time Travel restoration are Not run in this Session 2 remediation.
For an existing intact books_fts table, rebuild with INSERT INTO books_fts(books_fts) VALUES ('rebuild'); then verify MATCH results and all three triggers. Rebuild cannot recover lost books/orders and is not a backup. No change to 0001_initial.sql.

## Session 3 remote search observations - 2026-12-05

Each cell shows result count / elapsed milliseconds.

| Query | LIKE | FTS5 | Semantic |
|---|---|---|---|
| Database Fundamentals | 1/2733 | 1/82 | 5/719 |
| SQL | 1/77 | 1/83 | 5/398 |
| database indexing | 1/77 | 1/82 | 5/434 |
| How to learn relational databases | 0/98 | 0/77 | 5/464 |
| medieval Japanese poetry | 0/75 | 0/132 | 0/395 |

Median observed latency: LIKE 77 ms, FTS5 82 ms, Semantic 434 ms.

Semantic retrieval improves natural-language coverage but may
include less relevant books. These are single observations per
query/mode, not a rigorous repeated-trial benchmark.


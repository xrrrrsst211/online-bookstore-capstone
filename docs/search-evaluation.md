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

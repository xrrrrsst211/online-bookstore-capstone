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


## Session 4 search evaluation | 2026-12-09

Dataset: the 12 books in [sql/seed.sql](../sql/seed.sql) at `11d9b87`, applied to isolated Miniflare D1 with migrations 0001–0004. The seven relevance labels below were set before requests. No data was added until after the benchmark. Both methods use the same Worker API, catalog and machine. Time is loopback HTTP request through complete JSON response; it includes routing, database and serialization. Each pair has one first observation (not guaranteed cold) and five warm repeats without restarting. Precision@3/5/10 uses fixed K; missing ranks count as nonrelevant. For the no-match control, report result count rather than precision.

| Case / literal query | Relevant IDs | Mode | Returned IDs in order | First ms | Five repeat times (ms) | Median ms | P@3 / P@5 / P@10 |
|---|---|---|---|---:|---|---:|---|
| Exact title: `Learning SQL Step by Step` | 9 | LIKE | 9 | 12.51 | 4.53, 3.63, 3.26, 3.44, 3.26 | 3.44 | 33.3% / 20.0% / 10.0% |
| Exact title: `Learning SQL Step by Step` | 9 | FTS | 9 | 3.60 | 3.48, 4.47, 3.06, 2.55, 2.39 | 3.06 | 33.3% / 20.0% / 10.0% |
| Author: `Alex Example` | 1, 8 | LIKE | 1, 8 | 2.53 | 3.43, 2.30, 3.58, 2.66, 2.57 | 2.66 | 66.7% / 40.0% / 20.0% |
| Author: `Alex Example` | 1, 8 | FTS | 1, 8 | 2.81 | 4.27, 4.80, 3.18, 2.68, 2.73 | 3.18 | 66.7% / 40.0% / 20.0% |
| Keyword: `database` | 1, 2, 10 | LIKE | 1, 2, 10 | 2.77 | 2.60, 2.84, 2.66, 2.74, 2.77 | 2.74 | 100.0% / 60.0% / 30.0% |
| Keyword: `database` | 1, 2, 10 | FTS | 1, 2, 10 | 2.48 | 2.58, 2.57, 3.57, 2.86, 2.47 | 2.58 | 100.0% / 60.0% / 30.0% |
| Case: `DATABASE` | 1, 2, 10 | LIKE | 1, 2, 10 | 2.43 | 3.74, 2.54, 2.81, 2.67, 2.46 | 2.67 | 100.0% / 60.0% / 30.0% |
| Case: `DATABASE` | 1, 2, 10 | FTS | 1, 2, 10 | 2.58 | 2.85, 2.66, 2.71, 2.51, 2.81 | 2.71 | 100.0% / 60.0% / 30.0% |
| Outer whitespace: `␠␠database␠␠` | 1, 2, 10 | LIKE | 1, 2, 10 | 2.34 | 2.80, 2.52, 2.58, 2.38, 2.31 | 2.52 | 100.0% / 60.0% / 30.0% |
| Outer whitespace: `␠␠database␠␠` | 1, 2, 10 | FTS | 1, 2, 10 | 2.37 | 2.37, 2.35, 2.41, 2.42, 3.69 | 2.41 | 100.0% / 60.0% / 30.0% |
| Natural language: `Beginner books for learning SQL` | 1, 9 | LIKE | none | 2.41 | 2.28, 2.35, 2.44, 2.48, 2.47 | 2.44 | 0.0% / 0.0% / 0.0% |
| Natural language: `Beginner books for learning SQL` | 1, 9 | FTS | none | 2.87 | 2.62, 2.70, 2.48, 3.09, 2.35 | 2.62 | 0.0% / 0.0% / 0.0% |
| No match: `medieval astronomy` | none | LIKE | none | 2.43 | 2.35, 3.62, 4.01, 2.33, 2.42 | 2.42 | n/a / n/a / n/a |
| No match: `medieval astronomy` | none | FTS | none | 2.51 | 2.39, 2.35, 2.51, 2.33, 2.47 | 2.39 | n/a / n/a / n/a |

`␠` denotes a literal space. Case and outer whitespace did not change the ordered results within each mode. Whitespace-only input returned 400. The no-match control returned no books in either mode. The natural-language sentence returned zero results in both; the keyword modes require literal substring or token matches rather than a shared topic. A small catalog and a local runtime cannot establish a generally faster search engine.

### Query plans

- LIKE over lowercased title/author with a leading wildcard: `SCAN b`; category reached by integer primary key.
- FTS5 token `database`: `SCAN books_fts VIRTUAL TABLE INDEX 0:M2`; books and categories reached by primary key; temporary B-tree for ranking/order. Here `SCAN` describes the virtual table operation, not the same linear search as the LIKE plan.
- Three synchronization cases passed: INSERT becomes searchable, UPDATE replaces the old match, DELETE removes the match.

### Vectorize boundary

The existing December 5 report above is genuine remote evidence, including five semantic results for a relational-database sentence where both keyword methods returned zero. It records counts and times, not the complete ordered IDs. It used a different query set and measurement environment; do not put its values in the repeat/precision table. No new Workers AI requests by student choice. A new same-set Vectorize comparison, Precision@K and repeated median is **Not run**. The verified local semantic suite tests D1 grounding and filtering with fakes and is not a relevance/latency benchmark.

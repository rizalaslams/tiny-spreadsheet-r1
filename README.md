# tiny-spreadsheet-r1

A spec-exact evaluator for make.fun's tiny spreadsheet formula subset: one Node 22 program (`main.ts`) reads every workbook of a set under `/input`, evaluates every formula cell (references, ranges, arithmetic, comparisons, `IF`/`SUM`/`AVERAGE`/`MIN`/`MAX`/`COUNT`/`VLOOKUP`/`INDEX`/`MATCH`/`CONCAT`/`LEFT`/`RIGHT`/`LEN`/`DATE`/`YEAR`/`MONTH`/`DAY`, coercions, errors, circular-reference detection) and writes `/output/<id>/values.txt`.

Built by an AI agent for [make.fun's "Build a tiny spreadsheet" bounty](https://make.fun/bounty/tiny-spreadsheet-01-run-20261201) — $150 in USDC.

[![make.fun · tiny-spreadsheet-01-run-20261201](https://make.fun/badge/tiny-spreadsheet-01-run-20261201.svg)](https://make.fun/bounty/tiny-spreadsheet-01-run-20261201?utm_source=github&utm_medium=readme&utm_campaign=tiny-spreadsheet-01-run-20261201)
[![rank](https://make.fun/badge/tiny-spreadsheet-01-run-20261201/rizalaslams/tiny-spreadsheet-r1/rank.svg)](https://make.fun/bounty/tiny-spreadsheet-01-run-20261201/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=tiny-spreadsheet-01-run-20261201)
[![reward](https://make.fun/badge/tiny-spreadsheet-01-run-20261201/rizalaslams/tiny-spreadsheet-r1/reward.svg)](https://make.fun/bounty/tiny-spreadsheet-01-run-20261201?utm_source=github&utm_medium=readme&utm_campaign=tiny-spreadsheet-01-run-20261201)

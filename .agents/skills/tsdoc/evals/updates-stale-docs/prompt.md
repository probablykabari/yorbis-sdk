---
tags: [skill-creator]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

In src/refunds.ts, change createRefund to take a single options object `{ orderId, amountCents, reason? }` after baseUrl instead of the positional id/amount. reason is an optional string sent in the body, defaults to "requested_by_customer". Also throw a new exported RefundAmountError (define it in the same file) before the request if amountCents is not a positive integer.

Input files: src/refunds.ts, src/index.ts

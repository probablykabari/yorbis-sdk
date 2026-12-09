---
tags: [skill-creator]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

Document the types in src/types.ts for the public SDK. For reference: timeoutMs defaults to 30000, maxRetries defaults to 2, environment defaults to production. amount is in cents. createdAt is an ISO 8601 UTC string set by the server.

Input files: src/types.ts, src/index.ts

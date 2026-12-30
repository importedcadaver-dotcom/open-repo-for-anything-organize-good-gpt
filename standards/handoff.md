# Handoff v1
Required fields: task, agent/session, scope, owned_paths, evidence, tests, gaps, next, status. For writes include commit/PR and changed paths. Read-only tasks may have empty owned_paths. A blocked task must state a gap and actionable next step. Preserve project-specific rules. Never include private evidence in public handoffs.
Smoke test: a real read-only governance investigation record passed required-field and blocked-gap checks in JS. Independent receiving-agent execution remains untested.

# Triage Labels

The skills speak in terms of five canonical triage roles. On the `.scratch/`
board they are `Status:` strings in ticket files and epic docs (see
`issue-tracker.md`).

| Role             | Status string     | Meaning                                   |
| ---------------- | ----------------- | ----------------------------------------- |
| `needs-triage`   | `needs-triage`    | Owner needs to evaluate this ticket       |
| `needs-info`     | `needs-info`      | Waiting on the reporter for more info     |
| `ready-for-agent`| `ready-for-agent` | Fully specified, ready for an AFK agent   |
| `ready-for-human`| `ready-for-human` | Requires human implementation             |
| `wontfix`        | `wontfix`         | Will not be actioned                      |

Completed work records `Status: done <date> — <commits>` — a terminal state,
not a role.

The same five strings exist as GitHub labels for anything that does land on
GitHub Issues, but planning state is the board; the board is authoritative.

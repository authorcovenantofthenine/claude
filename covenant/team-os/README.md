# team-os: The Crew

The hub for team management, task tracking and shared files.

- `tasks/`: one file per task, `YYYY-MM-DD-slug.md`, with front matter `owner`, `due`, `status: todo | doing | done`, `project`.
- Hermes reads `tasks/` for the morning briefing and the Bridge "Next up" queue.
- Contributors edit only tasks where they are the `owner`. Everything else goes through the operator.

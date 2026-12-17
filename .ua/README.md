# Understand-Anything for AaharSetu

The analysis lives in this directory. Application behavior is unchanged.

- `knowledge-graph.json`: files, significant symbols, relationships, layers, and guided tour.
- `code-lessons.json`: explanations beside the source code in the dashboard.
- `fingerprints.json` and `meta.json`: baseline for incremental analysis.
- `.understandignore`: approved analysis scope.
- `analysis-report.json`: installation, validation, and analysis limitations.
- `start-dashboard.sh`: restart the dashboard using the installed runtime.

To restart the local dashboard from the project root:

```bash
bash .ua/start-dashboard.sh
```

Open the complete Dashboard URL printed by the server, including its `?token=` value. The restart script requests port 5174 so port 5173 can remain available for the application's React development server; Vite can select another port if needed.

In Codex, the installed skills include:

```text
$understand
$understand-dashboard
$understand-explain app/routers/listings.py
$understand-chat How does a receiver claim food?
```

Skills are available on the next turn; restart Codex if they do not appear. The runtime checkout is at `~/.understand-anything/repo`, with a universal plugin link at `~/.understand-anything-plugin`. The official installer also links skills under `~/.agents/skills`; Codex skill copies are installed under `~/.codex/skills`.

The analysis includes current local changes, tests, migrations, project documentation, and deployment files. It excludes local secrets, dependencies, caches, generated analysis, and presentation output. Auto-update is disabled; rerun the understand skill when you want a refresh.

Read `docs/PROJECT_WALKTHROUGH.md` for the accompanying explanation, donation scenario, diagrams, source reading order, local startup steps, and implementation caveats.

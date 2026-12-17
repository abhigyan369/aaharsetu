#!/usr/bin/env bash
set -euo pipefail
project_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
plugin_dir="$HOME/.understand-anything-plugin"
if [ ! -f "$project_dir/.ua/knowledge-graph.json" ]; then
  echo 'No knowledge graph found. Run the understand skill first.' >&2
  exit 1
fi
if [ ! -d "$plugin_dir/packages/dashboard" ]; then
  echo 'Understand-Anything runtime is missing. Reinstall it for Codex.' >&2
  exit 1
fi
cd "$plugin_dir/packages/dashboard"
GRAPH_DIR="$project_dir" pnpm exec vite --host 127.0.0.1 --port 5174

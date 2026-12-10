#!/bin/bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
for skill in device-identification reference-matching technique-assessment coaching-teachback report-generation; do
  canonical=".agents/skills/$skill/SKILL.md"
  mirror="skills/$skill/SKILL.md"
  test -s "$canonical" || { echo "Missing canonical skill: $canonical"; exit 1; }
  test -s "$mirror" || { echo "Missing coursework mirror: $mirror"; exit 1; }
  cmp -s "$canonical" "$mirror" || { echo "Skill mirror out of sync: $skill"; exit 1; }
done
for file in AGENTS.md README_TH.md README_MAC_TH.md app/index.html app/styles.css app/core.js app/app.js docs/WORKFLOW_TH.md docs/ARCHITECTURE.mmd tools/inhaler-reference-library-search.md tools/device-checklist-assessment.md tools/patient-education-content.md; do
  test -s "$file" || { echo "Missing required file: $file"; exit 1; }
done
if grep -R --include='*.js' --include='*.md' -n 'breath_hold' app docs .agents/skills skills tools references; then
  echo "Unexpected legacy ID breath_hold found"; exit 1
fi
printf '%s\n' 'Project structure verification passed.'

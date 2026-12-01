#!/usr/bin/env bash
# Print the build stamp, tag and filename consumed by both Pages jobs.
set -euo pipefail
repo=Provenance-Emu/iCube
asset=$(gh api "repos/$repo/releases/tags/alpha" --jq '
  [.assets[] | select(.state == "uploaded" and .size > 0)
   | select(.name | test("^Non-Jailbroken-[0-9]+\\.ipa$"))]
  | max_by(.name | capture("-(?<n>[0-9]+)\\.ipa$").n | tonumber) | .name // empty')
if [[ -n "$asset" ]]; then
  printf '%s alpha %s\n' "$asset" "$asset"
else
  # Older publishers keep build-specific IPAs on individual release tags.
  tag=$(gh release list --repo "$repo" --limit 100 --json tagName --jq '
    [.[].tagName | select(test("^alpha-[0-9]+$"))]
    | max_by(ltrimstr("alpha-") | tonumber) // empty')
  [[ -n "$tag" ]]
  printf '%s %s Non-Jailbroken.ipa\n' "$tag" "$tag"
fi

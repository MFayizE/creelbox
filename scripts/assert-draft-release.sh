#!/usr/bin/env bash
# Fail closed unless the target GitHub Release exists and is still a draft.
# Used before every `gh release upload` and draft-asset cleanup so a re-run
# or workflow bug can never overwrite assets on a published release (M-155).
#
# Usage: scripts/assert-draft-release.sh <tag> [owner/repo]
set -euo pipefail

TAG="${1:?usage: $0 <tag> [owner/repo]}"
REPO="${2:-${GITHUB_REPOSITORY:-}}"

ARGS=("$TAG" --json isDraft --jq .isDraft)
if [[ -n "$REPO" ]]; then
  ARGS+=(--repo "$REPO")
fi

IS_DRAFT="$(gh release view "${ARGS[@]}")"
if [[ "$IS_DRAFT" != "true" ]]; then
  echo "::error::Release '$TAG' is not a draft (isDraft='$IS_DRAFT'); refusing to modify a published release." >&2
  exit 1
fi

echo "Verified '$TAG' is a draft release."

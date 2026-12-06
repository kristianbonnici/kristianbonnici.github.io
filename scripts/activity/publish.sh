#!/bin/bash
# Publishes the site's activity data and rebuilds the site when it changed.
#
# 1. Dev Stats writes the public totals (`devstats public-activity`; Dev Stats owns
#    that file's shape and tests it, so its own changes can't quietly break this).
# 2. The file goes to the `activity-data` branch (a branch holding only that
#    file, so the daily updates never touch master's history).
# 3. The Pages workflow is started; its build reads the file from that branch.
#
# Needs `gh` signed in with access to the repository. Safe to run by hand. When a
# daily run fails, a notification says so. DEVSTATS overrides where Dev Stats is.
#
#   publish.sh              publish now
#   publish.sh --install    run it every morning at 06:30 (a LaunchAgent)
#   publish.sh --uninstall  stop the daily run
set -euo pipefail

REPO="kristianbonnici/kristianbonnici.github.io"
BRANCH="activity-data"
FILE="activity.json"
HERE="$(cd "$(dirname "$0")" && pwd)"
DEVSTATS="${DEVSTATS:-$HOME/Developer/scripts/mac-utilities/commands/devstats}"
LABEL="local.site-activity"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"

case "${1:-}" in
  --install)
    mkdir -p "$HOME/Library/Logs"
    cat > "$PLIST" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>$LABEL</string>
  <key>ProgramArguments</key>
  <array><string>/bin/bash</string><string>$HERE/publish.sh</string></array>
  <key>EnvironmentVariables</key>
  <dict><key>PATH</key><string>/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin</string></dict>
  <key>StartCalendarInterval</key>
  <dict><key>Hour</key><integer>6</integer><key>Minute</key><integer>30</integer></dict>
  <key>ProcessType</key><string>Background</string>
  <key>StandardOutPath</key><string>$HOME/Library/Logs/site-activity.log</string>
  <key>StandardErrorPath</key><string>$HOME/Library/Logs/site-activity.log</string>
</dict>
</plist>
PLIST
    launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null || true
    launchctl bootstrap "gui/$(id -u)" "$PLIST"
    echo "Installed: publishes every day at 06:30 (log: ~/Library/Logs/site-activity.log)."
    exit 0
    ;;
  --uninstall)
    launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null || true
    rm -f "$PLIST"
    echo "Uninstalled the daily run."
    exit 0
    ;;
esac

failed() {
  osascript -e 'display notification "The activity on your website wasn’t updated. See ~/Library/Logs/site-activity.log." with title "Site activity"' 2>/dev/null || true
}
trap failed ERR

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
python3 "$DEVSTATS" public-activity --out "$tmp/$FILE"
content="$(base64 < "$tmp/$FILE" | tr -d '\n')"

if sha="$(gh api "repos/$REPO/contents/$FILE?ref=$BRANCH" --jq .sha 2>/dev/null)"; then
  current="$(gh api "repos/$REPO/contents/$FILE?ref=$BRANCH" --jq .content | tr -d '\n')"
  if [ "$current" = "$content" ]; then
    echo "Activity unchanged; nothing to publish."
    exit 0
  fi
  gh api -X PUT "repos/$REPO/contents/$FILE" \
    -f message="Update activity" -f branch="$BRANCH" -f sha="$sha" -f content="$content" --silent
else
  # First run: start the branch with a commit that has no parents.
  blob="$(gh api "repos/$REPO/git/blobs" -f encoding=base64 -f content="$content" --jq .sha)"
  tree="$(gh api "repos/$REPO/git/trees" -f "tree[][path]=$FILE" -f "tree[][mode]=100644" \
    -f "tree[][type]=blob" -f "tree[][sha]=$blob" --jq .sha)"
  commit="$(gh api "repos/$REPO/git/commits" -f message="Start activity data" -f tree="$tree" --jq .sha)"
  gh api "repos/$REPO/git/refs" -f ref="refs/heads/$BRANCH" -f sha="$commit" --silent
fi

gh workflow run deploy.yml --repo "$REPO" --ref master
echo "Published activity and started a site build."

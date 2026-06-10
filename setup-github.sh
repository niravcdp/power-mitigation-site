#!/usr/bin/env bash
#
# setup-github.sh — push this repo to GitHub.
#
# Usage:
#   ./setup-github.sh                       Create + push with the GitHub CLI (gh)
#   ./setup-github.sh <git-remote-url>      Use a repo you already created
#
# Examples:
#   ./setup-github.sh
#   ./setup-github.sh https://github.com/yourname/power-mitigation-site.git
#
set -e

REPO_NAME="power-mitigation-site"

# Make sure we are in a git repo (the zip already includes one).
if [ ! -d .git ]; then
  echo "No .git folder here. Run this from inside the unzipped project folder."
  exit 1
fi

git branch -M main

if [ -n "$1" ]; then
  echo "Connecting to $1 ..."
  git remote remove origin 2>/dev/null || true
  git remote add origin "$1"
  git push -u origin main
  echo "Done. Pushed to $1"
elif command -v gh >/dev/null 2>&1; then
  echo "Creating $REPO_NAME on GitHub and pushing ..."
  gh repo create "$REPO_NAME" --public --source=. --remote=origin --push
  echo "Done."
else
  echo "No remote URL was given and the GitHub CLI (gh) is not installed."
  echo ""
  echo "Pick one:"
  echo "  1) Install gh from https://cli.github.com then re-run:  ./setup-github.sh"
  echo "  2) Create an empty repo at github.com, then run:"
  echo "       ./setup-github.sh https://github.com/<you>/$REPO_NAME.git"
  exit 1
fi

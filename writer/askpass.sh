#!/bin/sh
# Git runs this to ask for credentials. The token only ever lives in memory.
case "$1" in
  Username*) echo x-access-token ;;
  *) echo "$WRITER_GITHUB_TOKEN" ;;
esac

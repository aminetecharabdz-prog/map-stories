#!/bin/bash
# One-time tools for a fresh cloud session (Claude runs this itself when needed)
pip install -q scipy soundfile numpy pillow faster-whisper 2>/dev/null
S=.claude/skills/maven-map-v2; mkdir -p $S/node_modules
G=$(npm root -g); [ -d "$G/playwright" ] && ln -sfn $G/playwright $S/node_modules/playwright && ln -sfn $G/playwright-core $S/node_modules/playwright-core
echo "setup ok"

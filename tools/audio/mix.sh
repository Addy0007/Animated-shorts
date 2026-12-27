#!/bin/zsh
# Build a video's soundtrack: npm run mix -- <slug>   (runs videos/<folder>/audio/mix.py -> mix.wav + stems + cues.md)
# Shared DSP / instruments / SFX generators live in tools/audio and src/library/sounds; tools/audio/master.py does the final mix
# (music drops, lifts, ducking) and prints LOOK lines. The video's mix.py holds its score and effects.
set -e
ROOT=${0:A:h:h:h}
DIR=$(ls -d $ROOT/videos/*_$1 | tail -1)/audio
cd $DIR && rm -rf _cache
PYTHONPATH=$ROOT/tools/audio:$ROOT/src/library/sounds $ROOT/.venv/bin/python mix.py
rm -rf _cache __pycache__ $ROOT/tools/audio/__pycache__ $ROOT/src/library/sounds/__pycache__

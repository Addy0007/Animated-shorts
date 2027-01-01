#!/bin/zsh
# Voice -> word timings for one video.   usage: npm run voice -- <slug> [say-voice] [rate]
#  - If videos/<folder>/voice/voice.wav exists (recorded or made in any TTS tool) it is used as is.
#  - Otherwise it is made with Kokoro (default voice adam speed 1.0; nicole speed 1.15 because she is naturally slow) from voice/script.txt.
#    Voice arg: adam (default, most videos) | nicole (whisper / spooky videos) | any Kokoro id (am_michael, bf_emma...)
#    | Karen or any other macOS voice -> macOS say (rate = 3rd arg, default 160).
#  - Then whisper.cpp finds the words and align.py snaps them to the exact script -> voice/words.json (captions + cues).
set -e
export KOKORO_GAPS=${KOKORO_GAPS:-0.15,0.25}  # pauses between sentences, lines (user approved 2027-01-01; was 0.2,0.4)
ROOT=${0:A:h:h:h}
SLUG=$1; VOICE=${2:-adam}; RATE=${3:-160}
DIR=$(ls -d $ROOT/videos/*_$SLUG | tail -1)/voice
[[ -f $DIR/script.txt ]] || { echo "write $DIR/script.txt first (the narration only, plain text)"; exit 1; }
if [[ ! -f $DIR/voice.wav ]]; then
  case $VOICE in
    adam|nicole|[ab][fm]_*)
      KV=$VOICE; [[ $KV == adam ]] && KV=am_adam; [[ $KV == nicole ]] && KV=af_nicole
      SPEED=${KOKORO_SPEED:-$([[ $KV == af_nicole ]] && echo 1.15 || echo 1.0)}
      $ROOT/../.venv/bin/python $ROOT/tools/voice/kokoro_tts.py $DIR/script.txt $DIR/voice.wav $KV $SPEED 2>&1 | grep '^kokoro' ;;
    *)
      say -v $VOICE -r $RATE -o $DIR/_say.aiff -f $DIR/script.txt
      ffmpeg -y -v error -i $DIR/_say.aiff -ar 48000 -ac 1 $DIR/voice.wav && rm $DIR/_say.aiff ;;
  esac
fi
ffmpeg -y -v error -i $DIR/voice.wav -ar 16000 -ac 1 -c:a pcm_s16le $DIR/_16k.wav
whisper-cli -m $ROOT/models/ggml-base.en.bin -f $DIR/_16k.wav -ml 1 -sow -oj -of $DIR/whisper_raw -np
$ROOT/.venv/bin/python $ROOT/tools/voice/align.py $DIR
$ROOT/.venv/bin/python $ROOT/tools/voice/snap.py $DIR
rm -f $DIR/_16k.wav $DIR/whisper_raw.json
printf "voice: %.2f s -> %s/words.json\n" $(ffprobe -v error -show_entries format=duration -of csv=p=0 $DIR/voice.wav) $DIR

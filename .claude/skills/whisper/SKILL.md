---
name: whisper
description: Transcribe speech from audio or video files (mp4, mov, mp3, wav, m4a) into timestamped text, SRT subtitles and word-level JSON using faster-whisper. Use when the user uploads a video/audio and asks for a transcript, subtitles/captions, a breakdown of what is said, or a voice-over script.
---

# Whisper transcription

1. Ensure dependencies: `ffmpeg` and `pip install faster-whisper` (skip if `python3 -c "import faster_whisper"` works).
2. Run:
   ```bash
   HF_HUB_DISABLE_XET=1 python3 .claude/skills/whisper/scripts/transcribe.py <media> --model small --out <dir> [--lang id]
   ```
   - Models: `tiny`/`base` (fast), `small` (default), `medium`/`large-v3` (most accurate, slow on CPU).
   - Omit `--lang` to auto-detect; pass `id` for Indonesian, `en` for English.
3. Outputs `<name>.txt` (timestamped lines), `<name>.srt` (subtitles), `<name>.json` (segments + word timestamps for kinetic captions).
4. Read the `.txt`, fix obvious mis-hearings (brand names, acronyms like BPJS, BPU, JKK, JKM) before using it.

## Network note
The first run downloads the model from Hugging Face. In a restricted cloud environment these hosts must be allowed:
`huggingface.co`, `cdn-lfs.huggingface.co`, `cdn-lfs.hf.co`, `us.aws.cdn.hf.co`, `cas-bridge.xethub.hf.co`, `cas-server.xethub.hf.co`.

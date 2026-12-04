#!/usr/bin/env python3
"""Transcribe audio/video with faster-whisper. Outputs .txt, .srt and .json with word timestamps.
Usage: python3 transcribe.py <media> [--model small] [--lang id] [--out DIR]
"""
import argparse, json, os, subprocess
import numpy as np
from faster_whisper import WhisperModel

def ts(t):
    h, r = divmod(t, 3600); m, s = divmod(r, 60)
    return f"{int(h):02}:{int(m):02}:{int(s):02},{int((s % 1) * 1000):03}"

p = argparse.ArgumentParser()
p.add_argument("media"); p.add_argument("--model", default="small")
p.add_argument("--lang", default=None); p.add_argument("--out", default=".")
a = p.parse_args()
os.makedirs(a.out, exist_ok=True)
# decode with ffmpeg to 16 kHz mono float32 (avoids PyAV version issues)
raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", a.media, "-ac", "1", "-ar", "16000",
                      "-f", "f32le", "-"], check=True, capture_output=True).stdout
wav = np.frombuffer(raw, np.float32)
model = WhisperModel(a.model, device="cpu", compute_type="int8")
segs, info = model.transcribe(wav, language=a.lang, word_timestamps=True, vad_filter=True)
base = os.path.join(a.out, os.path.splitext(os.path.basename(a.media))[0])
data = []
with open(base + ".srt", "w") as srt, open(base + ".txt", "w") as txt:
    for i, s in enumerate(segs, 1):
        srt.write(f"{i}\n{ts(s.start)} --> {ts(s.end)}\n{s.text.strip()}\n\n")
        txt.write(f"[{s.start:6.2f}-{s.end:6.2f}] {s.text.strip()}\n")
        data.append({"start": s.start, "end": s.end, "text": s.text.strip(),
                     "words": [{"w": w.word, "s": w.start, "e": w.end} for w in (s.words or [])]})
json.dump({"language": info.language, "segments": data}, open(base + ".json", "w"), ensure_ascii=False, indent=1)
print(f"language={info.language} ({info.language_probability:.2f}) -> {base}.[txt|srt|json]")

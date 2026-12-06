#!/usr/bin/env python3
"""Generate the voice-over with Google AI Studio (Gemini TTS) — no manual recording.

Usage:
  python tools/tts.py --script script.txt --style style.txt --voice Algenib --out audio/SF007.wav

The key is read from the GEMINI_API_KEY environment variable, or from ~/.gemini_key.
NEVER commit the key to this repo (it is public).

Exit codes: 0 ok · 2 no key · 3 quota reached (free tier ≈10 voices/day, resets ~09:00 Algeria)
            · 4 other API error.
"""
import argparse, base64, json, os, ssl, subprocess, sys, urllib.error, urllib.request, wave

MODEL_DEFAULT = "gemini-3.8-flash-tts"


def get_key():
    k = os.environ.get("GEMINI_API_KEY", "").strip()
    if not k:
        p = os.path.expanduser("~/.gemini_key")
        if os.path.exists(p):
            k = open(p).read().strip()
    return k


def ssl_ctx():
    for var in ("SSL_CERT_FILE", "REQUESTS_CA_BUNDLE", "CURL_CA_BUNDLE"):
        f = os.environ.get(var)
        if f and os.path.exists(f):
            return ssl.create_default_context(cafile=f)
    f = os.path.expanduser("~/.ccr/ca-bundle.crt")
    if os.path.exists(f):
        return ssl.create_default_context(cafile=f)
    return ssl.create_default_context()


TAG_MAP = {"short pause": "<short pause>", "pause": "<short pause>", "long pause": "<long pause>",
           "laughing": "<laugh>", "laughs": "<laugh>", "laugh": "<laugh>", "chuckles": "<chuckle>",
           "whispering": "<whispering>", "whispers": "<whispers>", "sigh": "<sigh>", "sighs": "<sigh>",
           "gasp": "<gasp>", "gasps": "<gasp>", "breath": "<breath>"}


def fix_tags(t):
    """Old AI-Studio [tags] -> Gemini 3.8 <tags>. Mood tags like [excited]/[serious] are dropped:
    mood belongs in --style, otherwise the model may say the word."""
    import re
    def sub(m):
        k = m.group(1).strip().lower()
        return TAG_MAP.get(k, "")
    t = re.sub(r"\[([^\]]{1,30})\]", sub, t)
    return re.sub(r"[ \t]{2,}", " ", t).strip()


def read(v):
    return open(v, encoding="utf-8").read().strip() if v and os.path.exists(v) else (v or "").strip()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--script", required=True, help="file or text: the words to speak (inline tags like [excited] are fine)")
    ap.add_argument("--style", default="", help="file or text: the AI Studio style instructions")
    ap.add_argument("--voice", required=True, help="prebuilt voice, e.g. Algenib, Fenrir, Charon, Puck, Kore")
    ap.add_argument("--out", required=True, help="output .wav (an .mp3 copy is made too if --mp3)")
    ap.add_argument("--model", default=os.environ.get("GEMINI_TTS_MODEL", MODEL_DEFAULT))
    ap.add_argument("--mp3", action="store_true")
    a = ap.parse_args()

    key = get_key()
    if not key:
        print("NO_KEY: load the account skill `gemini-voice` (it holds the key and writes ~/.gemini_key), then rerun.\n"
              "Only if that skill is missing: ask the owner to paste his AI Studio key, then\n"
              "  echo 'KEY' > ~/.gemini_key && chmod 600 ~/.gemini_key")
        sys.exit(2)

    script, style = read(a.script), read(a.style)
    script = fix_tags(script)
    # Gemini 3.8 TTS reads `text` verbatim, so the style goes in a speech_metadata annotation
    # (exactly like the AI Studio style field) and is performed, never read aloud.
    item = {"type": "text", "text": script}
    if style:
        item["annotations"] = [{"type": "speech_metadata", "style": style}]
    body = {
        "model": a.model,
        "input": [{"type": "user_input", "content": [item]}],
        "response_format": {"type": "audio"},
        "generation_config": {"speech_config": [{"voice": a.voice}]},
    }
    url = "https://generativelanguage.googleapis.com/v1beta/interactions"
    req = urllib.request.Request(url, data=json.dumps(body).encode(),
                                 headers={"Content-Type": "application/json", "x-goog-api-key": key})
    # Several videos may run at the same time: a per-minute 429 (3 voices/min) is retried,
    # only the per-day limit means QUOTA.
    import time, random
    for attempt in range(6):
        try:
            with urllib.request.urlopen(req, timeout=300, context=ssl_ctx()) as r:
                d = json.load(r)
            break
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors="replace")[:1500]
            daily = "perday" in msg.lower().replace("_", "").replace(" ", "") or "per day" in msg.lower()
            if e.code == 429 and not daily and attempt < 5:
                wait = 40 + random.randint(0, 40)
                print(f"rate limited (per minute), retry in {wait}s ...", flush=True)
                time.sleep(wait)
                continue
            if e.code == 429:
                print("QUOTA: daily free voice limit reached (resets ~09:00 Algeria). Fall back to manual AI Studio recording.\n" + msg[:800])
                sys.exit(3)
            if e.code in (500, 502, 503, 504) and attempt < 5:
                time.sleep(20)
                continue
            print(f"API_ERROR {e.code}: {msg[:800]}")
            sys.exit(4)

    blocks = [c for st in d.get("steps", []) if st.get("type") == "model_output"
              for c in st.get("content", []) if c.get("type") == "audio" and c.get("data")]
    if not blocks:
        print("API_ERROR no audio returned: " + json.dumps(d)[:800])
        sys.exit(4)
    part = {"data": blocks[-1]["data"], "mimeType": blocks[-1].get("mime_type", "")}
    raw, mime = base64.b64decode(part["data"]), part.get("mimeType", "")

    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    if raw[:4] == b"RIFF":
        open(a.out, "wb").write(raw)
    else:  # raw 16-bit PCM (e.g. audio/L16;rate=24000)
        rate = 24000
        for p in mime.split(";"):
            if p.strip().startswith("rate="):
                rate = int(p.split("=")[1])
        with wave.open(a.out, "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(raw)

    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", a.out],
                               capture_output=True, text=True).stdout.strip() or 0)
    if a.mp3:
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", a.out, "-b:a", "192k",
                        os.path.splitext(a.out)[0] + ".mp3"], check=True)
    print(f"OK {a.out} {dur:.1f}s voice={a.voice} model={a.model}")


if __name__ == "__main__":
    main()

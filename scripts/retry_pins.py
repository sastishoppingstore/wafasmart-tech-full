#!/usr/bin/env python3
"""Retry remaining pin images with long spacing to respect free-tier limits."""
import sys, time, urllib.parse, urllib.request
sys.path.insert(0, "/home/ubuntu/wafa-smart-tech")
from pathlib import Path
from generate_pins import PROMPTS, OUT

def gen(i, prompt, out):
    base = "https://image.pollinations.ai/prompt/" + urllib.parse.quote(prompt)
    for attempt in range(6):
        url = f"{base}?width=1000&height=1500&nologo=true&seed={2000 + i * 313 + attempt * 7}"
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (X11; Linux x86_64)"})
            with urllib.request.urlopen(req, timeout=150) as r:
                data = r.read()
            if len(data) > 20000 and data[:3] == b"\xff\xd8\xff":
                out.write_bytes(data)
                print(f"pin-{i+1}: OK ({len(data)} bytes)", flush=True)
                return True
        except Exception as e:
            print(f"pin-{i+1}: attempt {attempt+1} failed: {e}", flush=True)
        time.sleep(45 + attempt * 15)
    print(f"pin-{i+1}: GAVE UP", flush=True)
    return False

if __name__ == "__main__":
    missing = [i for i in range(10)
               if not (OUT / f"pin-{i+1}.jpg").exists()
               or (OUT / f"pin-{i+1}.jpg").stat().st_size < 20000]
    print(f"Missing pins: {[i+1 for i in missing]}", flush=True)
    for i in missing:
        gen(i, PROMPTS[i], OUT / f"pin-{i+1}.jpg")
        time.sleep(60)
    print("RETRY CYCLE DONE", flush=True)

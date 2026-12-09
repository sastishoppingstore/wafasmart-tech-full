#!/usr/bin/env python3
"""Generate 10 Pinterest pin images (1000x1500) via Pollinations anonymous endpoint."""
import time
import urllib.parse
import urllib.request
from pathlib import Path

OUT = Path("/home/ubuntu/wafa-smart-tech/dist/images/seo")
OUT.mkdir(parents=True, exist_ok=True)

PROMPTS = [
    "Modern real estate technology illustration for Pinterest pin: sleek property portal dashboard on a large screen, 3D city skyline of Dubai and Karachi in background, property cards with house icons, analytics charts, professional deep blue and white corporate color scheme, clean flat-design style, no text, vertical composition",
    "Travel industry technology illustration for Pinterest pin: laptop screen showing flight tickets, hotel map pins, globe with connecting route lines, passport and boarding pass floating, palm trees and desert dunes background hinting Middle East, warm sunset orange and teal color palette, clean modern flat design, no text, vertical composition",
    "Retail technology illustration for Pinterest pin: modern retail store checkout with tablet POS terminal, floating inventory boxes with barcode scanner icons, stock shelves, shopping bags, smart warehouse conveyor, professional navy blue and emerald green palette, clean flat design, no text, vertical composition",
    "E-commerce comparison illustration for Pinterest pin: split screen, left side polished full online store website with product grid and checkout flow, right side messy social media shop chat bubbles with cart icons, large upward growth arrow on left, smartphone and laptop devices, modern purple and orange palette, clean flat design, no text, vertical composition",
    "AI chatbot illustration for Pinterest pin: smartphone with green chat interface and robot assistant icon answering multiple customer messages, glowing neural network brain behind phone, chat bubbles in different languages, business office background, modern green and dark teal palette, clean flat design, no readable text, vertical composition",
    "Local SEO illustration for Pinterest pin: glowing location pin marker on a city map, rising bar chart behind it, magnifying glass over business storefront, five-star review badges floating, modern city skyline, professional blue and gold palette, clean flat design, no text, vertical composition",
    "Cloud infrastructure illustration for Pinterest pin: floating server racks in stylized clouds, data flow lines connecting to a globe, load balancer and shield security icons, multi-region network diagram, deep blue and cyan futuristic tech palette, clean flat design, no text, vertical composition",
    "Marketplace platform illustration for Pinterest pin: marketplace storefront with multiple vendor stalls, floating product cards from different sellers, coins and commission percent icons, delivery trucks, vibrant e-commerce scene, modern red orange and navy palette, clean flat design, no text, vertical composition",
    "Digital transformation illustration for Pinterest pin: journey from old legacy mainframe computer on left to sleek modern cloud dashboard on right, arrow path connecting both, gear and data stream icons, business team silhouettes, professional indigo and teal palette, clean flat design, no text, vertical composition",
    "AI agents business illustration for Pinterest pin: robotic assistant avatars working in office, one agent processing documents, one handling customer support headset, one analyzing charts, futuristic holographic interface, enterprise office background, modern violet and electric blue palette, clean flat design, no readable text, vertical composition",
]


def gen(i: int, prompt: str) -> None:
    out = OUT / f"pin-{i+1}.jpg"
    if out.exists() and out.stat().st_size > 20000:
        print(f"pin-{i+1}: already exists", flush=True)
        return
    base = "https://image.pollinations.ai/prompt/" + urllib.parse.quote(prompt)
    for attempt in range(3):
        url = f"{base}?width=1000&height=1500&nologo=true&seed={1000 + i * 137 + attempt}"
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=150) as r:
                data = r.read()
            if len(data) > 20000 and data[:3] == b"\xff\xd8\xff":
                out.write_bytes(data)
                print(f"pin-{i+1}: OK ({len(data)} bytes)", flush=True)
                return
        except Exception as e:
            print(f"pin-{i+1}: attempt {attempt+1} failed: {e}", flush=True)
        time.sleep(8)
    print(f"pin-{i+1}: FAILED", flush=True)


if __name__ == "__main__":
    # 3 concurrent
    for batch in range(0, 10, 3):
        group = PROMPTS[batch:batch+3]
        import concurrent.futures
        with concurrent.futures.ThreadPoolExecutor(max_workers=3) as ex:
            futs = [ex.submit(gen, batch + j, p) for j, p in enumerate(group)]
            concurrent.futures.wait(futs)
        time.sleep(3)
    print("ALL DONE", flush=True)

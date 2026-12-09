#!/usr/bin/env python3
"""
Autonomous Dev.to daily-publisher.
Dev.to enforces a daily per-account article limit; excess posts return 401.
This script keeps the 7 unpublished articles ready and publishes up to 3 per
day (8h apart) until all 10 are live — running unattended for up to 72h.

Usage: nohup python3 publish_devto_daily.py > /tmp/opencode/devto_daily.log 2>&1 &
"""
import re
import sys
import time
import json
from pathlib import Path
from datetime import datetime, timezone

import requests
from dotenv import load_dotenv

sys.path.insert(0, str(Path(__file__).parent))
from seo_automation import (
    ARTICLE_TOPICS, generate_article, log_publication, init_log_file,
    DEVTO_API_KEY, DEVTO_ENDPOINT, RATE_LIMIT_DELAY, logger
)

PUBLISHED_MARKER = Path("/tmp/opencode/devto_daily_progress.json")
END_AT = time.time() + 72 * 3600          # stop after 72 hours
DAILY_CAP = 3                             # max new articles per day
WAIT_HOURS = 8                            # hours between retry waves

# Articles 1 (Nov 24), 2 and 3 (today) are already live
ALREADY_LIVE = {1, 2, 3}


def load_progress():
    if PUBLISHED_MARKER.exists():
        return json.loads(PUBLISHED_MARKER.read_text())
    return {"published": [], "failed_401": list(range(4, 11))}


def save_progress(p):
    PUBLISHED_MARKER.write_text(json.dumps(p))


def main():
    load_dotenv()
    init_log_file()
    if not DEVTO_API_KEY:
        logger.error("DEVTO_API_KEY missing"); sys.exit(1)

    headers = {"api-key": DEVTO_API_KEY, "Content-Type": "application/json"}
    progress = load_progress()
    logger.info(f"Daily publisher started. Live so far: {sorted(set(progress['published']) | ALREADY_LIVE)}")

    while time.time() < END_AT:
        pending = progress["failed_401"]
        if not pending:
            logger.info("All articles published. Exiting.")
            break

        wave_published = 0
        for idx in list(pending):
            if wave_published >= DAILY_CAP:
                break
            topic = ARTICLE_TOPICS[idx - 1]
            article = generate_article(topic)
            payload = {"article": {
                "title": article["title"],
                "body_markdown": article["content"].strip(),
                "published": True,
                "tags": article["tags"],
            }}
            logger.info(f"[{idx}/10] Trying: {article['title']}")
            try:
                r = requests.post(DEVTO_ENDPOINT, headers=headers, json=payload, timeout=40)
            except Exception as e:
                logger.error(f"  network error: {e}")
                r = None

            if r is not None and r.status_code in (200, 201):
                url = r.json().get("url", "")
                progress["published"].append(idx)
                progress["failed_401"].remove(idx)
                log_publication("devto", article["title"], article["slug"], url, "success", "contextual")
                logger.info(f"  ✅ LIVE: {url}")
                wave_published += 1
                time.sleep(RATE_LIMIT_DELAY)
            elif r is not None and r.status_code == 401:
                logger.warning("  ⏳ daily limit hit (401) — stopping this wave, retrying in 8h")
                break
            else:
                err = r.text[:200] if r is not None else "no response"
                logger.error(f"  ❌ HTTP {getattr(r, 'status_code', '??')}: {err}")
                # non-401 errors: leave in queue for next wave
            save_progress(progress)

        remaining = len(progress["failed_401"])
        logger.info(f"Wave done. {len(progress['published'])}/10 live total, {remaining} pending.")
        if remaining:
            logger.info(f"Sleeping {WAIT_HOURS}h until next wave...")
            time.sleep(WAIT_HOURS * 3600)

    live = sorted(set(progress["published"]) | ALREADY_LIVE)
    logger.info(f"FINAL: {len(live)}/10 live. Indices: {live}")


if __name__ == "__main__":
    main()

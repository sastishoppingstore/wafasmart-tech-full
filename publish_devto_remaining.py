#!/usr/bin/env python3
"""Publish the 9 remaining Dev.to articles (topics 2-10). Topic 1 already live.
Canonical URL is intentionally left blank (Dev.to allows one article per canonical).
15s delay between requests to avoid spam flags.
"""
import re
import sys
import time
import requests
from dotenv import load_dotenv
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from seo_automation import (
    ARTICLE_TOPICS, generate_article, log_publication, init_log_file,
    DEVTO_API_KEY, DEVTO_ENDPOINT, TARGET_URL, RATE_LIMIT_DELAY, logger
)

def main():
    load_dotenv()
    init_log_file()
    if not DEVTO_API_KEY:
        logger.error("DEVTO_API_KEY missing"); sys.exit(1)

    headers = {"api-key": DEVTO_API_KEY, "Content-Type": "application/json"}

    # Topics 2-10 (index 1-9) — topic 1 already published earlier
    targets = list(enumerate(ARTICLE_TOPICS, start=1))[1:]

    for num, topic in targets:
        article = generate_article(topic)
        body_md = article["content"].strip()
        payload = {"article": {
            "title": article["title"],
            "body_markdown": body_md,
            "published": True,
            "tags": article["tags"],
            # no canonical_url
        }}
        logger.info(f"{'='*50}\nPublishing [{num}/10] {article['title']}")
        try:
            r = requests.post(DEVTO_ENDPOINT, headers=headers, json=payload, timeout=40)
            if r.status_code in (200, 201):
                url = r.json().get("url", "")
                anchors = "contextual"
                log_publication("devto", article["title"], article["slug"], url, "success", anchors)
                logger.info(f"  ✅ LIVE: {url}")
            else:
                err = f"HTTP {r.status_code}: {r.text[:300]}"
                log_publication("devto", article["title"], article["slug"], "", "failed", "contextual", err)
                logger.error(f"  ❌ {err}")
        except Exception as e:
            log_publication("devto", article["title"], article["slug"], "", "failed", "contextual", str(e))
            logger.error(f"  ❌ Exception: {e}")
        if num < 10:
            time.sleep(RATE_LIMIT_DELAY)

    logger.info("Done. See published_backlinks_log.csv")

if __name__ == "__main__":
    main()

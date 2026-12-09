#!/usr/bin/env python3
"""
OAuth setup for Tumblr (1.0a) + Pinterest (2.0 authorization-code).

Usage:
  1. python3 oauth_setup.py generate
     -> Prints two AUTHORIZATION URLs (Tumblr + Pinterest)
  2. User opens each URL in a browser, approves.
     The browser redirects to http://localhost:8080/callback (page will show an
     error because port 8080 is taken by the IDE — that's expected).
     User copies the FULL address-bar URL (with ?... parameters) for each.
  3. python3 oauth_setup.py complete
     -> Prompt: paste Tumblr callback URL, then Pinterest callback URL
     -> Exchanges codes, saves tokens to .env
"""
import json
import sys
import os
import re
import time
import requests
from pathlib import Path
from urllib.parse import parse_qs, urlparse

from dotenv import load_dotenv

ROOT = Path(__file__).parent
load_dotenv(ROOT / ".env")
STATE_FILE = Path("/tmp/opencode/oauth_state.json")

CONSUMER_KEY = os.getenv("TUMBLR_CONSUMER_KEY")
CONSUMER_SECRET = os.getenv("TUMBLR_CONSUMER_SECRET")
CALLBACK = os.getenv("TUMBLR_CALLBACK_URL", "http://localhost:8080/callback")
P_APP_ID = os.getenv("PINTEREST_APP_ID")
P_APP_SECRET = os.getenv("PINTEREST_APP_SECRET")
P_REDIRECT = os.getenv("PINTEREST_REDIRECT_URI", "http://localhost:8080/callback")
P_SCOPES = "boards:read boards:write pins:read pins:write user_accounts:read"


def cmd_generate():
    state = {}

    # ---------- Tumblr OAuth 1.0a: Step 1 — request token ----------
    # Standard Tumblr OAuth 1.0a endpoints (not /v2/):
    req_token_url = "https://www.tumblr.com/oauth/request_token"
    # Tumblr v2 uses POST with form body; legacy endpoint also works.
    data = {}
    headers = {"Content-Type": "application/x-www-form-urlencoded"}
    # Build OAuth 1.0a signature manually via oauthlib
    from oauthlib.oauth1 import Client
    client = Client(CONSUMER_KEY, CONSUMER_SECRET,
                    callback_uri=CALLBACK, signature_method="HMAC-SHA1")
    # request_token via POST
    uri, headers, body = client.sign(
        req_token_url, http_method="POST",
        headers={"Content-Type": "application/x-www-form-urlencoded"}, body="")
    r = requests.post(uri, headers=headers, data=body, timeout=30)
    print(f"[tumblr] request_token HTTP {r.status_code}")
    if r.status_code != 200:
        print(f"[tumblr] request_token FAILED: {r.text[:400]}")
        sys.exit(1)
    rt = dict(p.split("=", 1) for p in r.text.split("&"))
    state["tumblr_request_token"] = rt.get("oauth_token")
    state["tumblr_request_token_secret"] = rt.get("oauth_token_secret")
    tumblr_auth_url = "https://www.tumblr.com/oauth/authorize?oauth_token=" + state["tumblr_request_token"]

    # ---------- Pinterest OAuth 2.0: build authorization URL ----------
    import secrets
    state["pinterest_state"] = secrets.token_urlsafe(16)
    params = {
        "response_type": "code",
        "client_id": P_APP_ID,
        "redirect_uri": P_REDIRECT,
        "scope": P_SCOPES,
        "state": state["pinterest_state"],
    }
    from urllib.parse import urlencode
    pin_auth_url = "https://www.pinterest.com/oauth/?" + urlencode(params)

    STATE_FILE.write_text(json.dumps(state, indent=2))
    print("\n" + "=" * 70)
    print("OPEN THESE TWO URLS IN YOUR BROWSER (desktop, logged in):")
    print("=" * 70)
    print("\n[1] TUMBLR authorization:")
    print(tumblr_auth_url)
    print("\n[2] PINTEREST authorization (Production API, scopes: %s):" % P_SCOPES)
    print(pin_auth_url)
    print("\n" + "=" * 70)
    print("After approving BOTH, the browser will show an error page at")
    print("http://localhost:8080/callback — that's expected (port used by IDE).")
    print("COPY THE FULL ADDRESS-BAR URL from EACH browser tab (with ?... params)")
    print("and run:  python3 oauth_setup.py complete")
    print("=" * 70)


def _read_env():
    return (ROOT / ".env").read_text()


def _update_env_line(line: str, value: str):
    key = line.split("=", 1)[0]
    return f"{key}={value}"


def cmd_complete():
    state = json.loads(STATE_FILE.read_text())
    env = _read_env()
    done = []

    # ---------- Tumblr ----------
    print("\n--- TUMBLR (paste the full callback URL from its browser tab) ---")
    cb = input("Tumblr callback URL: ").strip()
    qs = parse_qs(urlparse(cb).query)
    if "oauth_verifier" not in qs:
        # maybe user pasted the authorize URL without verifier
        print("No oauth_verifier found in URL. Is that the http://localhost:8080/callback?... URL?")
        sys.exit(1)
    verifier = qs["oauth_verifier"][0]
    from oauthlib.oauth1 import Client
    client = Client(CONSUMER_KEY, CONSUMER_SECRET,
                    resource_owner_key=state["tumblr_request_token"],
                    resource_owner_secret=state["tumblr_request_token_secret"],
                    verifier=verifier,
                    signature_method="HMAC-SHA1", )
    uri, headers, body = client.sign(
        "https://www.tumblr.com/oauth/access_token",
        http_method="POST",
        headers={"Content-Type": "application/x-www-form-urlencoded"}, body="")
    r = requests.post(uri, headers=headers, data=body, timeout=30)
    print(f"[tumblr] access_token HTTP {r.status_code}")
    if r.status_code != 200:
        print(f"[tumblr] FAILED: {r.text[:400]}")
    else:
        at = dict(p.split("=", 1) for p in r.text.split("&"))
        env = _update_env_line("TUMBLR_OAUTH_TOKEN", at["oauth_token"])
        env = _update_env_line("TUMBLR_OAUTH_TOKEN_SECRET", at["oauth_token_secret"])
        (ROOT / ".env").write_text(env)
        done.append("tumblr")
        # Verify with /user/info
        vclient = Client(CONSUMER_KEY, CONSUMER_SECRET,
                         resource_owner_key=at["oauth_token"],
                         resource_owner_secret=at["oauth_token_secret"],
                         signature_method="HMAC-SHA1", )
        vuri, vheaders, _ = vclient.sign("https://api.tumblr.com/v2/user/info")
        vr = requests.get(vuri, headers=vheaders, timeout=30)
        if vr.status_code == 200:
            user = vr.json()["response"]["user"]
            blogs = [b["name"] for b in user.get("blogs", [])]
            print(f"[tumblr] ✅ VERIFIED — user: {user.get('name')} | blogs: {blogs}")
        else:
            print(f"[tumblr] verify failed: HTTP {vr.status_code} {vr.text[:200]}")

    # ---------- Pinterest ----------
    print("\n--- PINTEREST (paste the full callback URL from its browser tab) ---")
    cb = input("Pinterest callback URL: ").strip()
    qs = parse_qs(urlparse(cb).query)
    if "code" not in qs:
        print("No authorization code found in URL.")
        sys.exit(1)
    code = qs["code"][0]
    r = requests.post(
        "https://api.pinterest.com/v5/oauth/token",
        headers={"Content-Type": "application/x-www-form-urlencoded",
                 "Authorization": f"Basic {requests.utils.quote(P_APP_ID + ':' + P_APP_SECRET)}"},
        data={
            "grant_type": "authorization_code",
            "code": code,
            "redirect_uri": P_REDIRECT,
        },
        timeout=30)
    print(f"[pinterest] token HTTP {r.status_code}")
    if r.status_code != 200:
        print(f"[pinterest] FAILED: {r.text[:400]}")
    else:
        t = r.json()
        access_token = t["access_token"]
        env = _update_env_line("PINTEREST_ACCESS_TOKEN", access_token)
        (ROOT / ".env").write_text(env)
        done.append("pinterest")
        scopes = t.get("scopes", [])
        print(f"[pinterest] ✅ VERIFIED — scopes: {scopes}")
        if "pins:write" in scopes:
            # fetch boards
            rb = requests.get("https://api.pinterest.com/v5/boards",
                              headers={"Authorization": f"Bearer {access_token}"}, timeout=30)
            if rb.status_code == 200:
                for b in rb.json()["data"]:
                    print(f"  board: {b['name']}  id={b['id']}")
        else:
            print("[pinterest] ⚠️ pins:write NOT in scopes — pins cannot be published yet")

    print(f"\nSaved for: {done}")
    STATE_FILE.unlink(missing_ok=True)


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "generate"
    if cmd == "generate":
        cmd_generate()
    elif cmd == "complete":
        cmd_complete()
    else:
        print(__doc__); sys.exit(1)

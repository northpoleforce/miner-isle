"""Playwright verification for PineaCAM Companion UI, mobile bottom sheet (320px/390px/1280px), SFX endpoints, and QA API."""
import base64
import functools
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import threading

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def verify_viewport(browser, base_url, width, height):
    page = browser.new_page(viewport={"width": width, "height": height}, reduced_motion="reduce")
    page.set_default_timeout(6000)
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))

    # Mock /api/qa so we can test the cloud API + base64 MP3 audio path deterministically
    sample_mp3_b64 = base64.b64encode((ROOT / "assets" / "sfx" / "praise_kaimen.mp3").read_bytes()).decode("ascii")
    api_hits = []

    def mock_qa(route):
        body = json.loads(route.request.post_data or "{}")
        api_hits.append(body)
        route.fulfill(
            status=200,
            content_type="application/json",
            body=json.dumps({
                "ok": True,
                "question": body.get("question", ""),
                "answer": "嘿嘿，500ms 截单线下均衡芯 420ms 稳赢，深思芯 680ms 超时直接 0 分哦！",
                "audioB64": sample_mp3_b64,
                "audioMime": "audio/mpeg",
                "source": "cloud_api",
            }, ensure_ascii=False),
        )

    page.route("**/api/qa", mock_qa)
    page.goto(f"{base_url}/index.html", wait_until="networkidle")
    if page.locator("#onboarding-shell").is_visible():
        page.locator('#onboarding-shell [data-act="ob-skip"]').first.click()

    def assert_no_overflow(tag):
        area = page.evaluate(
            """() => [document.documentElement, ...document.querySelectorAll("dialog[open], #pc-sheet:not([hidden])")]
                .map(e => [e.tagName + '#' + (e.id || ''), e.scrollWidth, e.clientWidth])"""
        )
        assert all(w <= c + 1 for _, w, c in area), (width, tag, area)

    # 1. Verify FAB & Hardware status button exist and don't overflow
    assert page.locator("#pc-fab").is_visible()
    assert page.locator("#pc-hw-btn").is_visible()
    assert_no_overflow("initial")

    # 2. Open PineaCAM config modal and test 3 pure meme SFX triggers
    page.locator("#pc-hw-btn").click()
    page.locator("#popup").wait_for(state="visible")
    assert_no_overflow("config_modal")
    page.locator("#pc-t-praise").click()
    assert "真棒" in page.locator("#pc-banner").inner_text()
    page.locator("#pc-t-laugh").click()
    assert "齁齁齁" in page.locator("#pc-banner").inner_text()
    page.locator("#pc-t-enc").click()
    assert "灭建国" in page.locator("#pc-banner").inner_text()
    page.keyboard.press("Escape")

    # 3. Enter Island 1 via direct nav -> verify game.laugh & game.praise hooks fire from app.js!
    page.evaluate("() => startIsland(0)")
    page.locator('#view-stage [data-act="pick"][data-v="0"]').click()
    page.locator('#view-stage [data-act="run"]').click()
    assert "齁齁齁" in page.locator("#pc-banner").inner_text()
    page.locator('#view-stage [data-act="pick"][data-v="1"]').click()
    page.locator('#view-stage [data-act="run"]').click()
    assert "真棒" in page.locator("#pc-banner").inner_text()

    # 4. Open Nailong Mobile Bottom Sheet -> verify stage-specific quick chips & cloud QA + replay button
    page.locator("#pc-fab").click()
    page.locator("#pc-sheet").wait_for(state="visible")
    assert_no_overflow("nailong_sheet_open")
    assert page.locator("#pc-quick-chips .pc-chip").count() == 3
    assert "深思芯" in page.locator("#pc-quick-chips .pc-chip").first.inner_text()

    page.locator("#pc-quick-chips .pc-chip").first.click()
    page.locator("#pc-replay-btn").wait_for(state="visible")
    assert "均衡芯" in page.locator("#pc-qa-box").inner_text()
    assert len(api_hits) == 1 and api_hits[0]["context"]["stage"] == 0
    assert_no_overflow("nailong_sheet_answered")

    # 5. Test Escape closes sheet cleanly
    page.keyboard.press("Escape")
    assert page.locator("#pc-sheet").is_hidden()

    # 6. Verify all 11 SFX MP3 assets return HTTP 200
    sfx_ok = page.evaluate("""async () => {
      const files = [
        'praise_kaimen.mp3', 'laugh_nailong.mp3', 'nailong_wakeup.mp3',
        'mie_01_general.mp3', 'mie_02_stage1.mp3', 'mie_03_stage2.mp3', 'mie_04_stage3.mp3',
        'mie_05_stage4.mp3', 'mie_06_stage5.mp3', 'mie_07_stage6.mp3', 'mie_08_call_nailong.mp3'
      ];
      const statuses = await Promise.all(files.map(f => fetch('assets/sfx/' + f).then(r => [f, r.status, Number(r.headers.get('content-length') || 0)])));
      return statuses;
    }""")
    assert all(st == 200 and sz > 1000 for _, st, sz in sfx_ok), sfx_ok
    assert not errors, errors
    page.close()
    print(f"OK pineacam UI ({width}x{height}) — 11/11 SFX 200 OK, zero overflow, zero errors", flush=True)


def main():
    class TestServer(ThreadingHTTPServer):
        request_queue_size = 64

    handler = functools.partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    server = TestServer(("127.0.0.1", 0), handler)
    port = server.server_address[1]
    t = threading.Thread(target=server.serve_forever, daemon=True)
    t.start()
    try:
        with sync_playwright() as p:
            chrome = p.chromium.launch(channel="chrome", headless=True)
            for w, h in ((1280, 800), (390, 844), (320, 680)):
                verify_viewport(chrome, f"http://127.0.0.1:{port}", w, h)
            chrome.close()
    finally:
        server.shutdown()
        server.server_close()


if __name__ == "__main__":
    main()

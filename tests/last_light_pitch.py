"""End-to-end verification for unified The Last Light scenario intro & Pitch Deck integration."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent


def assert_no_overflow(page, label):
    dims = page.evaluate(
        """() => [document.documentElement, ...document.querySelectorAll('dialog[open]')].map(e => [e.scrollWidth, e.clientWidth])"""
    )
    assert all(w <= c + 1 for w, c in dims), f"Horizontal overflow in {label}: {dims}"


def test_last_light_viewport(browser, width, height, target, label):
    page = browser.new_page(viewport={"width": width, "height": height}, reduced_motion="reduce", offline=True)
    page.set_default_timeout(5000)
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.goto(target.as_uri(), wait_until="networkidle")

    # Page 0: Evening
    assert page.locator(".story").get_attribute("data-sky") == "evening"
    assert "最后一盏灯" in page.locator("h1").inner_text()
    assert_no_overflow(page, f"{label}_{width}_p0")

    # Toggle EN and verify bilingual parity, then toggle back to zh
    page.locator("header [data-lang]").click()
    assert page.evaluate("() => document.documentElement.lang") == "en"
    assert "The Last Light" in page.locator("h1").inner_text()
    assert_no_overflow(page, f"{label}_{width}_p0_en")
    page.locator("header [data-lang]").click()
    assert page.evaluate("() => document.documentElement.lang") == "zh-CN"

    # Page 0 -> 1 (Blackout) -> 2 (Call) -> 3 (Team)
    page.locator("[data-next]").click()
    assert page.locator(".story").get_attribute("data-sky") == "blackout"
    assert "全城停电了" in page.locator("h1").inner_text()
    page.locator("[data-next]").click()
    assert page.locator(".story").get_attribute("data-sky") == "call"
    page.locator("[data-next]").click()
    assert page.locator(".story").get_attribute("data-sky") == "dawn0"
    assert_no_overflow(page, f"{label}_{width}_p3_dark")

    # Submit Miner first -> Validator should tag "我的提交"
    page.locator('[data-role="miner"]').click()
    assert page.locator("#ll-dialog").is_visible()
    page.locator('[data-choice="1"]').click()
    page.locator('[data-submit]').click()
    assert "方案已进入竞争" in page.locator("#ll-dialog").inner_text()
    assert page.locator(".story").get_attribute("data-sky") == "dawn1"
    page.locator('#ll-dialog [data-close-dialog]').first.click()

    page.locator('[data-role="validator"]').click()
    assert "我的提交" in page.locator("#ll-dialog").inner_text()
    page.locator('#ll-dialog [data-close-dialog]').first.click()

    # Change Creator goal to 1 -> must show reset warning & clear miner
    page.locator('[data-role="creator"]').click()
    assert "更换目标将清除之前的提交和评分" in page.locator("#ll-dialog").inner_text()
    page.locator('[data-choice="1"]').click()
    page.locator('[data-submit]').click()
    assert "已重置原来的提交和评分" in page.locator("#ll-dialog").inner_text()
    assert page.locator("main").get_attribute("data-progress") == "1"
    page.locator('#ll-dialog [data-close-dialog]').first.click()

    # Complete remaining Miner & Validator -> 3/3 Restored!
    page.locator('[data-role="miner"]').click()
    page.locator('[data-choice="1"]').click()
    page.locator('[data-submit]').click()
    assert page.locator(".story").get_attribute("data-sky") == "dawn2"
    page.locator('#ll-dialog [data-close-dialog]').first.click()

    page.locator('[data-role="validator"]').click()
    page.locator('[data-choice="1"]').click()
    page.locator('[data-submit]').click()
    assert page.locator("main").get_attribute("data-progress") == "3"
    assert page.locator(".story").get_attribute("data-sky") == "restored"
    dlg_text = page.locator("#ll-dialog").inner_text()
    assert "一个难题，无数智慧" in dlg_text
    assert "远方的矿工岛灯塔已点亮" in dlg_text
    assert "待接入" not in dlg_text
    assert_no_overflow(page, f"{label}_{width}_ending")
    page.locator('#ll-dialog [data-close-dialog]').first.click()

    # Cars should now be moving and all 3 zones lit
    assert page.locator(".car.moving").count() == 6
    assert page.locator(".windows.lit").count() > 0

    # Replay resets cleanly to page 0
    page.locator('footer [data-replay]').click()
    assert page.locator("main").get_attribute("data-page") == "0"
    assert page.locator("main").get_attribute("data-progress") == "0"

    # Verify telemetry event stream
    ev_names = page.evaluate("() => window.lastLightEvents.map(e => e.name)")
    for required in ("landing_view", "experience_start", "role_click", "task_submit", "role_complete", "experience_complete"):
        assert required in ev_names, (label, required, ev_names)

    assert not errors, f"JS errors in {label}_{width}: {errors}"
    page.close()


def test_pitch_integration(browser):
    page = browser.new_page(viewport={"width": 1280, "height": 720}, reduced_motion="reduce", offline=True)
    page.set_default_timeout(5000)
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    pitch_uri = (ROOT / "pitch.html").as_uri()
    page.goto(pitch_uri, wait_until="networkidle")

    # Default lands on Slide 00 (#intro-slide)
    assert page.evaluate("() => document.querySelector('main > section.active').id") == "intro-slide"

    # Interact inside iframe -> remains on Slide 00, story advances to blackout
    frame = page.frame_locator("#intro-frame")
    frame.locator("[data-next]").click()
    assert frame.locator(".story").get_attribute("data-sky") == "blackout"
    assert page.evaluate("() => document.querySelector('main > section.active').id") == "intro-slide"

    # Click "进入路演正片" inside iframe -> seamlessly enters Slide 01 (#first)
    frame.locator(".ll-skip-btn").click()
    page.wait_for_function("() => document.querySelector('main > section.active').id === 'first'")

    # Keyboard ArrowRight traverses all 6 core slides
    for expected_idx in range(2, 7):
        page.keyboard.press("ArrowRight")
        idx = page.evaluate("() => [...document.querySelectorAll('main > section')].findIndex(s => s.classList.contains('active'))")
        assert idx == expected_idx, (expected_idx, idx)

    # Press '0' returns to Slide 00 Scenario Intro
    page.keyboard.press("0")
    assert page.evaluate("() => document.querySelector('main > section.active').id") == "intro-slide"

    # Direct deep-link ?slide=1 lands straight on Slide 01
    page.goto(pitch_uri + "?slide=1", wait_until="networkidle")
    assert page.evaluate("() => document.querySelector('main > section.active').id") == "first"

    assert not errors, f"Pitch JS errors: {errors}"
    page.close()


def test_integrated_story_in_miner_isle(browser):
    """Verify the merged '🎬 故事导入' button inside single-file output/Miner-Isle.html across desktop & mobile."""
    target = ROOT / "output" / "Miner-Isle.html"
    for width, height in ((1280, 720), (390, 844), (320, 568)):
        page = browser.new_page(viewport={"width": width, "height": height}, reduced_motion="reduce", offline=True)
        page.set_default_timeout(5500)
        errors = []
        page.on("pageerror", lambda err: errors.append(str(err)))
        page.goto(target.as_uri() + "?demo=1", wait_until="networkidle")

        # Onboarding auto-opens and has a '故事导入' button right in its top bar
        assert page.locator("#onboarding-shell [data-act='open-story']").is_visible()
        # Skip onboarding -> homepage shows '故事导入' button in .hero-actions
        page.locator("#onboarding-shell [data-act='ob-skip']").first.click()
        assert page.locator("#view-home [data-act='open-story']").is_visible()
        assert_no_overflow(page, f"integrated_home_{width}")

        # Open merged story shell from homepage button
        page.locator("#view-home [data-act='open-story']").click()
        assert page.locator("#story-shell").is_visible()
        assert page.locator("#story-shell .ll-stage").get_attribute("data-sky") == "evening"
        assert_no_overflow(page, f"integrated_story_{width}_p0")

        # Advance to blackout -> team -> complete all 3 roles -> click '登上矿工岛开始探索'
        page.locator("#story-shell [data-ll-next]").click()
        assert page.locator("#story-shell .ll-stage").get_attribute("data-sky") == "blackout"
        page.locator("#story-shell [data-ll-skip-story]").click()
        for role in ("creator", "miner", "validator"):
            page.locator(f'#story-shell [data-ll-role="{role}"]').click()
            page.locator('#story-shell [data-ll-choice="0"]').click()
            page.locator('#story-shell [data-ll-submit]').click()
            if role != "validator":
                page.locator('#story-shell [data-ll-close-dlg]').first.click()
        assert page.locator("#story-shell .ll-stage").get_attribute("data-sky") == "restored"
        assert "一个难题，无数智慧" in page.locator("#ll-m-dialog").inner_text()
        assert_no_overflow(page, f"integrated_story_{width}_ending")

        # Enter Miner Isle directly from ending modal -> story closes, Stage 01 opens!
        page.locator('#story-shell [data-ll-enter-isle]').click()
        assert page.locator("#story-shell").is_hidden()
        assert page.locator("#view-stage").is_visible()

        # Also test ?story=1 deep-link directly opens story shell
        page.goto(target.as_uri() + "?demo=1&story=1", wait_until="networkidle")
        assert page.locator("#story-shell").is_visible()
        page.locator("#story-shell .ll-exit").click()
        assert page.locator("#story-shell").is_hidden()

        assert not errors, f"Integrated story errors ({width}): {errors}"
        page.close()


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch()
        try:
            for w, h in ((1280, 720), (820, 900), (390, 844), (320, 568)):
                test_last_light_viewport(browser, w, h, ROOT / "last-light.html", "modular")
            # Portable single-file offline check
            portable = ROOT / "output" / "The-Last-Light.html"
            assert portable.exists(), "Run build.py before running tests!"
            test_last_light_viewport(browser, 1280, 720, portable, "portable")
            test_pitch_integration(browser)
            test_integrated_story_in_miner_isle(browser)
        finally:
            browser.close()
    print("ALL LAST-LIGHT + PITCH + INTEGRATED STORY TESTS PASSED")


if __name__ == "__main__":
    main()

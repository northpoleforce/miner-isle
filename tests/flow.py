"""Offline integration test across 4 viewports for Miner Isle v3.5. Requires Playwright for Python and Google Chrome."""
from pathlib import Path
import json
import subprocess
import sys
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright


def run(browser, width, height, target, dest):
    page = browser.new_page(viewport={"width": width, "height": height}, reduced_motion="reduce", offline=True)
    page.set_default_timeout(5500)
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.goto(target.as_uri(), wait_until="networkidle")

    def act(a, v=None, scope=None):
        sel = f'[data-act="{a}"]'
        if v is not None:
            sel += f'[data-v="{v}"]'
        loc = page.locator(scope).locator(sel) if scope else page.locator(sel)
        loc.first.click()

    def capture(name):
        area = page.evaluate(
            """() => [document.documentElement, ...document.querySelectorAll("dialog[open]")].map(e => [e.scrollWidth, e.clientWidth])"""
        )
        assert all(w <= c + 1 for w, c in area), (width, name, area)
        if dest:
            page.screenshot(path=dest / f"{name}_{width}.png", full_page=True)

    def has(text, query="body"):
        content = page.locator(query).inner_text()
        assert text in content, (width, text, content[:400])

    # 0. First-visit auto-open 2-step Concept-First Onboarding with prominent Skip button!
    assert page.locator("#onboarding-shell").is_visible()
    assert page.locator("#pc-fab").is_hidden()
    has("第 1 / 2 步", "#onboarding-shell")
    has("认识岛上 3 位核心主角", "#onboarding-shell")
    assert page.locator("#onboarding-shell .starter-card").count() == 3
    has("专攻一类 AI 的工作岛", "#onboarding-shell")
    has("按规范交作业的干活方", "#onboarding-shell")
    has("抽查结果打分的质检员", "#onboarding-shell")
    # Click starter card 2 & 3 -> live caption AND active pill sync cleanly!
    act("ob-starter", 1, "#onboarding-shell")
    has("2 / 3", "#ob-live-caption")
    has("按时沿光缆把 AI 结果送到灯塔", "#ob-live-caption")
    act("ob-starter", 2, "#onboarding-shell")
    has("3 / 3", "#ob-live-caption")
    assert page.locator("#onboarding-shell .starter-card").nth(0).locator(".starter-step-pill").inner_text().strip() == "点看演示"
    assert page.locator("#onboarding-shell .starter-card").nth(2).locator(".starter-step-pill").inner_text().strip() == "● 演示中"
    capture("onboarding_step1")

    # Test Skip button closes onboarding and persists onboarded=true across reload!
    act("ob-skip", scope="#onboarding-shell")
    assert page.locator("#onboarding-shell").is_hidden()
    has("用一座像素岛", "#view-home")
    has("官方原典", "#view-home")
    assert page.locator("#view-stage").is_hidden()
    capture("home")

    # Click lighthouse hotspot -> partial update (plain-first title + professional term + official ref popover on hover)
    act("hero-spot", "lighthouse", "#view-home")
    has("抽查结果打分的质检员", ".hero-bubble")
    has("Validator 验证者", ".hero-bubble")
    ref_link = page.locator("#view-home a.ref-btn").first
    ref_href = ref_link.get_attribute("href")
    assert ref_href and ref_href.startswith("https://www.bittensor.com/docs/"), ref_href
    ref_link.hover()
    page.locator("#ref-popover").wait_for(state="visible", timeout=3000)
    has("Bittensor Docs", "#ref-popover")
    has("直达原文片段", "#ref-popover")
    if width == 1366:
        capture("home_ref_popover")
    # Close popover cleanly
    page.keyboard.press("Escape")
    assert page.locator("#ref-popover").is_hidden()

    # Re-open 2-step onboarding via header compass / subline button & verify Step 2 <= 3 scenarios per level
    act("open-onboarding")
    has("第 1 / 2 步", "#onboarding-shell")
    act("ob-next", scope="#onboarding-shell")
    has("第 2 / 2 步", "#onboarding-shell")
    assert page.locator("#onboarding-shell .level-tab").count() == 3
    assert page.locator("#onboarding-shell .quick-card").count() == 3
    has("阅卷考试", "#onboarding-shell")
    has("限时外卖", "#onboarding-shell")
    has("游戏排位", "#onboarding-shell")
    capture("onboarding_step2")

    # Switch to L2 -> strictly 3 engineering scenarios & smart scenario-based starting island
    act("ob-level", "L2", "#onboarding-shell")
    assert page.locator("#onboarding-shell .quick-card").count() == 3
    has("API / SLA 拨测", "#onboarding-shell")
    has("留出验证评测", "#onboarding-shell")
    has("分布式运维排障", "#onboarding-shell")
    act("iv-analogy", "eval", "#onboarding-shell")
    has("02 验算湾", "#onboarding-shell")

    # Switch to L3 -> strictly 3 Web3/econ scenarios
    act("ob-level", "L3", "#onboarding-shell")
    assert page.locator("#onboarding-shell .quick-card").count() == 3
    has("加权投票统分", "#onboarding-shell")
    has("双账本商业核算", "#onboarding-shell")
    has("开放规则防套利", "#onboarding-shell")
    has("03 共识海峡", "#onboarding-shell")

    # Back to L1 -> pick 阅卷考试 (exam) -> launch directly to Island 01
    act("ob-level", "L1", "#onboarding-shell")
    act("iv-analogy", "exam", "#onboarding-shell")
    has("01 新手港", "#onboarding-shell")
    act("ob-finish", "start", "#onboarding-shell")

    # 1. Island 01: Deadline Reversal (500ms -> 800ms) + <=3 scenario dropdown + Plain-first Term Modal w/ Official Ref
    has("10 题全对", "#view-stage")
    has("阅卷考试", "#view-stage")
    assert page.locator("#stage-analogy option").count() == 3
    act("term", "Miner 矿工", "#view-stage")
    has("按规范交作业的干活方", "#popup")
    has("Bittensor 官方指南原典", "#inside")
    has("直达官方文章片段", "#inside")
    act("close")
    act("hint", scope="#view-stage")
    has("小橘提示", "#view-stage")
    act("hint", scope="#view-stage")
    act("pick", 0, "#view-stage")
    act("run", scope="#view-stage")
    has("实验观测结果", "#view-stage")
    act("pick", 1, "#view-stage")
    act("run", scope="#view-stage")
    has("37.5%", "#view-stage")
    capture("island1_win")
    act("math", scope="#view-stage")
    has("9 ÷ 24", "#inside")
    act("close")
    act("relax", scope="#view-stage")
    act("pick", 2, "#view-stage")
    act("run", scope="#view-stage")
    has("40%", "#meters")
    has("1/6", "#earned")

    act("tighten", scope="#view-stage")
    act("pick", 0, "#view-stage")
    act("run", scope="#view-stage")
    has("53.8% 夺冠", "#mission")
    assert page.locator(".stage-dot.current.done").count() == 1

    # World Map Hub shows 1 lit souvenir and allows smooth navigation
    act("nav", "map")
    has("智能群岛 · 6 座互动岛", "#view-map")
    has("⛵ 小帆船", "#view-map")
    capture("world_map")
    act("enter-island", 1, "#view-map")

    # 2. Island 02: Out-of-Sample Probing
    page.locator("#sample").fill("4")
    page.locator("#probe button[type=submit]").click()
    has("公开样例", "#view-stage")
    page.locator("#sample").fill("11")
    page.locator("#probe button[type=submit]").click()
    has("22", "#evidence")
    act("pick", 1, "#view-stage")
    act("run", scope="#view-stage")
    act("next", scope="#view-stage")

    # 3. Island 03: Yuma Consensus Clipping & Majority Boundary (also test wrong-guess post-reveal state!)
    has("44.5%", "#view-stage")
    act("pick", 1, "#view-stage")
    act("run", scope="#view-stage")
    has("裁剪已完成", "#view-stage")
    has("确认裁剪结论", "#view-stage")
    act("pick", 0, "#view-stage")
    act("run", scope="#view-stage")
    has("24.1%", "#view-stage")
    act("stress", 55, "#view-stage")
    has("100%", "#meters")
    act("next", scope="#view-stage")

    # 4. Island 04: Four Ledgers & Stress Toggles
    act("pick", 0, "#view-stage")
    act("run", scope="#view-stage")
    has("实验观测结果", "#view-stage")
    act("pick", 2, "#view-stage")
    act("run", scope="#view-stage")
    has("153.75 α", "#view-stage")
    act("ledger-rivals", scope="#view-stage")
    has("31%", "#meters")
    act("ledger-rework", scope="#view-stage")
    has("-30", "#evidence")
    has("127.24 α", "#mission")
    act("ledger-bucket", scope="#view-stage")
    has("108.62 α", "#mission")
    has("108.62 α", "#meters")
    act("next", scope="#view-stage")

    # 5. Island 05: SN21 Immunity Boundary + Snapshot Diagnosis
    act("pick", 0, "#view-stage")
    act("run", scope="#view-stage")
    has("1,200 块", "#view-stage")
    act("pick", 1, "#view-stage")
    act("run", scope="#view-stage")
    has("4/6", "#earned")
    assert not page.locator('#mission [data-act="next"]').count()
    act("ops-mode", 1, "#view-stage")
    has("NetUID 88", "#meter-title")
    act("pick", 2, "#view-stage")
    act("run", scope="#view-stage")
    has("运维诊断精准", "#view-stage")
    has("5/6", "#earned")
    act("next", scope="#view-stage")

    # 6. Island 06: Procedural Transfer Contract (verify picking right miner + wrong rule preserves miner pick!)
    winner = page.evaluate("() => Isle.contract(profile.seed).winner")
    act("pick", winner, "#view-stage")
    act("reason", 0, "#view-stage")
    act("run", scope="#view-stage")
    has("矿机选得很准", "#view-stage")
    # Miner stays selected — only pick the right general rule now!
    act("reason", 1, "#view-stage")
    act("run", scope="#view-stage")
    has("6/6", "#earned")
    act("next", scope="#view-stage")

    # Full-page Profile Check
    has("我的成长档案", "#view-profile")
    has("首次独立通过", "#view-profile")
    has("练习通过", "#view-profile")
    has("L1 · 零基础探索", "#view-profile")
    act("path", 3, "#view-profile")
    has("经红队攻击", "#view-profile")
    capture("profile")

    # Full-page Concept Hub Check (reordered: theater first -> Tier A 6 cards -> 4 lines; partial update preserves details!)
    act("nav", "concepts")
    has("概念启蒙", "#view-concepts")
    has("① 30 秒互动图解", "#view-concepts")
    has("② 核心概念卡", "#view-concepts")
    assert page.locator("#concept-analogy option").count() == 3
    assert page.locator("#view-concepts .concept-card").count() == 6
    page.locator("#view-concepts details.ob-details summary").click()
    assert page.locator("#view-concepts details.ob-details").get_attribute("open") is not None
    act("sys-line", "econ", "#view-concepts")
    has("协议发行", "#view-concepts")
    # Partial update MUST preserve open <details>!
    assert page.locator("#view-concepts details.ob-details").get_attribute("open") is not None
    page.locator("#view-concepts a.ref-btn").first.hover()
    page.locator("#ref-popover").wait_for(state="visible", timeout=3000)
    page.keyboard.press("Escape")
    act("concept-tier", "ALL", "#view-concepts")
    assert page.locator("#view-concepts .concept-card").count() == 24
    capture("concepts")

    # Full-page Workshop: Loadout Race (78109) + Co-op + UGC + Code Lab
    act("nav", "workshop")
    act("launch", scope="#view-workshop")
    has("超时", "#bench")
    act("part", 0, "#bench")
    act("part", 2, "#bench")
    act("launch", scope="#bench")
    has("最低成本", "#bench")
    act("launch", scope="#bench")
    has("已收录", "#bench")
    act("part", 2, "#bench")
    act("part", 3, "#bench")
    act("launch", scope="#bench")
    has("最快速度", "#bench")
    capture("workshop")
    act("new-route", scope="#bench")
    page.locator("#route-id").fill("78109")
    act("load-route", scope="#bench")
    has("2 / 5", "#bench")

    # Co-op 《失约的字幕》 (verify dynamic Round 3 percentage when switching 35% <-> 55%!)
    act("ws-tab", "coop", "#view-workshop")
    act("coop-r1-pick", 1, "#bench")
    act("coop-r1-check", scope="#bench")
    has("灯塔", "#bench")
    act("coop-round", 3, "#bench")
    act("coop-r3-stake", 55, "#bench")
    has("61.6%", "#bench")
    act("coop-r3-pick", 1, "#bench")
    act("coop-r3-check", scope="#bench")
    has("分母", "#bench")

    act("coop-round", 4, "#bench")
    act("coop-r4-pay", 1, "#bench")
    act("coop-r4-jit", 1, "#bench")
    act("coop-r4-check", scope="#bench")
    has("补完第 2 轮", "#bench")
    assert not page.evaluate("profile.coopBadges.includes('subtitle_coop_v1')")
    act("coop-round", 2, "#bench")
    act("coop-r2-probe", 1, "#bench")
    act("coop-r2-probe", 2, "#bench")
    act("coop-r2-check", scope="#bench")
    assert page.evaluate("profile.coopBadges.includes('subtitle_coop_v1')")

    # UGC Challenge Create & Play (verify draft persists across validation failure!)
    act("ws-tab", "ugc", "#view-workshop")
    page.locator("#u-title").fill("自定义防丢失标题")
    page.locator("#u-c0").fill("4")
    act("ugc-create", scope="#bench")
    has("超限陷阱", "#bench")
    assert page.locator("#u-title").input_value() == "自定义防丢失标题"
    page.locator("#u-c0").fill("6")
    act("ugc-preset", 0, "#bench")
    assert page.locator("#u-title").input_value() == "自定义防丢失标题"
    act("ugc-pick", 1, "#bench")
    act("ugc-solve", scope="#bench")
    has("同伴复核通过", "#bench")
    act("ugc-create", scope="#bench")
    has("MI1-", "#bench")

    page.locator("#u-m0").fill("")
    assert page.locator('[data-act="ugc-copy"]').is_hidden()
    act("ugc-create", scope="#bench")
    has("请填完", "#bench")
    assert not page.locator('[data-act="ugc-copy"]').count()

    # Code Workshop + Python Download & Execution
    act("ws-tab", "lab", "#view-workshop")
    act("check", scope="#bench")
    has("不符", "#live")
    page.locator("#expr").fill("x + y")
    act("check", scope="#bench")
    has("只支持", "#live")
    page.locator("#expr").fill("x * 2")
    act("check", scope="#bench")
    has("全部通过", "#live")

    with TemporaryDirectory() as td:
        with page.expect_download() as download:
            act("download", scope="#bench")
        py_file = Path(td) / "miner.py"
        download.value.save_as(py_file)
        assert "Passed 15/15" in subprocess.check_output([sys.executable, str(py_file)], text=True)

        act("nav", "profile")
        with page.expect_download() as download:
            act("receipt", scope="#view-profile")
        report = json.loads(download.value.path().read_text())
        assert report["game"] == "Miner Isle 2"
        assert str(report["uiVersion"]).startswith("3.5")
        assert report["codeCheck"] and len(report["routes"]["78109"]["builds"]) == 2
        assert len(report["ugcChallenges"]) == 1
        assert report["progress"][0]["independentFirstPass"] is False

        verifier = Path(__file__).resolve().parents[1] / "verify.py"
        res = subprocess.run([sys.executable, str(verifier), str(download.value.path())], capture_output=True, text=True, check=True)
        assert "2 个改造达标组合、1 张共创挑战卡" in res.stdout

        # Tamper test 1: fake speed = 1ms -> MUST FAIL
        bad_speed = json.loads(json.dumps(report))
        bad_speed["routes"]["78109"]["speed"] = 1
        f1 = Path(td) / "bad_speed.json"
        f1.write_text(json.dumps(bad_speed))
        assert subprocess.run([sys.executable, str(verifier), str(f1)], capture_output=True).returncode == 1

        # Tamper test 2: corrupt UGC checksum -> MUST FAIL
        bad_ugc = json.loads(json.dumps(report))
        bad_ugc["ugcChallenges"][0] = bad_ugc["ugcChallenges"][0][:-1] + ("A" if bad_ugc["ugcChallenges"][0][-1] != "A" else "B")
        f2 = Path(td) / "bad_ugc.json"
        f2.write_text(json.dumps(bad_ugc))
        assert subprocess.run([sys.executable, str(verifier), str(f2)], capture_output=True).returncode == 1

    # Reload persists 6/6 AND keeps current hash view (#profile)!
    page.reload(wait_until="networkidle")
    has("6/6", "#earned")
    has("我的成长档案", "#view-profile")

    # Verify browser Back/Forward history navigation works naturally!
    act("nav", "home")
    has("进入实战工坊", "#view-home")
    act("nav", "concepts")
    has("概念启蒙", "#view-concepts")
    act("nav", "map")
    has("智能群岛 · 6 座互动岛", "#view-map")
    page.go_back()
    has("概念启蒙", "#view-concepts")
    page.go_back()
    has("进入实战工坊", "#view-home")

    # Verify Reset Local Progress works cleanly with confirmation!
    act("nav", "profile")
    act("confirm-reset", scope="#view-profile")
    has("确认重置本机学习进度", "#popup")
    act("do-reset", scope="#inside")
    has("0/6", "#earned")
    has("30 秒认识概念并出发", "#view-home")

    # Verify v2 / v3.1 legacy localStorage schema migration heals gracefully (including subtitle -> exam)!
    page.evaluate("""() => {
      localStorage.setItem('miner-isle/training-2', JSON.stringify({
        done: [true, true, false, false, false, false],
        errors: [0, -5, 'bad', 0, 0, 0],
        first: [true, false, null, null, null, null],
        analogy: 'subtitle',
        guideHidden: true,
        plan: { archetypeId: 'novice', archetypeName: '零基础探索者', startStage: 99, reason: 'legacy' }
      }));
    }""")
    page.reload(wait_until="networkidle")
    has("2/6", "#earned")
    has("继续：06 远航区", "#view-home")
    assert page.evaluate("() => profile.analogy") == "exam"

    act("sources")
    has("9,016,260", "#inside")
    act("close")
    assert not errors, errors
    page.close()
    print("OK", width, target.name, flush=True)


def test_navigation_and_touch(browser, target):
    """Use a real touch context: focus can precede the synthetic click on a link."""
    page = browser.new_page(viewport={"width": 320, "height": 680}, has_touch=True,
                            is_mobile=True, offline=True, reduced_motion="reduce")
    page.set_default_timeout(3500)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    base = target.as_uri()
    page.goto(base)
    guide = page.locator("#onboarding-shell")
    assert guide.is_visible()
    assert page.locator("main").evaluate("el => el.hasAttribute('inert')")
    page.keyboard.press("Shift+Tab")
    assert page.evaluate("document.activeElement.dataset.act") == "ob-next"
    page.keyboard.press("Tab")
    assert page.evaluate("document.activeElement.dataset.act") == "ob-skip"
    assert guide.locator('[data-act="ob-next"]').evaluate("el => el.getBoundingClientRect().bottom <= innerHeight")
    guide.locator("a.ref-btn").first.tap()
    assert page.locator("#ref-popover").is_visible() and len(page.context.pages) == 1
    page.keyboard.press("Escape")
    assert guide.is_visible() and page.locator("#ref-popover").is_hidden()
    guide.locator('[data-act="ob-next"]').tap()
    guide.locator('[data-v="L2"]').tap()
    guide.locator('[data-v="ops"]').tap()
    guide.locator('[data-act="open-calibration"]').tap()
    assert page.locator('[data-act="cal-apply"]').is_disabled()
    page.locator('[data-act="cal-c500"][data-v="b"]').tap()
    assert page.locator('[data-act="cal-challenge"]').is_disabled()
    page.locator('[data-act="cal-c800"][data-v="a"]').tap()
    assert page.locator('[data-act="cal-challenge"]').is_enabled()
    page.keyboard.press("Escape")
    assert guide.is_visible()
    page.keyboard.press("Escape")
    assert guide.is_hidden()
    assert page.evaluate("[profile.obLevel, profile.analogy, profile.plan]") == ["L1", "exam", None]
    page.reload()
    assert guide.is_hidden()
    page.goto(base + "?island=3")
    assert page.locator("#view-stage").is_visible()
    page.locator('#mission [data-act="pick"][data-v="1"]').tap()
    page.locator('nav [data-v="map"]').tap()
    page.go_back()
    page.locator('#mission [data-act="pick"][aria-pressed="true"]').wait_for()
    page.locator("#earned").tap()
    page.reload()
    assert page.locator("#view-profile").is_visible()
    page.locator('[data-act="check-update"]').tap()
    assert "离线本地文件模式" in page.locator("#toast").inner_text()
    saved = page.evaluate("localStorage.getItem(storageKey)")
    assert saved
    page.goto(base + "?demo=1#profile")
    assert page.locator("#view-profile").is_visible()
    assert not page.locator('[data-act="confirm-reset"]').count()
    assert page.evaluate("localStorage.getItem(storageKey)") == saved
    page.goto(base + "?route=123")
    assert page.locator("#route-id").input_value() == "123"
    page.locator('[data-act="ws-tab"][data-v="lab"]').tap()
    page.reload()
    assert page.locator("#expr").is_visible()
    assert not errors, errors
    page.close()
    print("OK touch, calibration, guest isolation, deep links and history", flush=True)


def test_runtime_version_watchdog(browser, root_dir):
    """Verify via local HTTP server that stale build detects new version.json, shows banner, and reloads cleanly without looping."""
    import functools
    from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
    import threading

    handler = functools.partial(SimpleHTTPRequestHandler, directory=str(root_dir))
    server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    port = server.server_address[1]
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    try:
        page = browser.new_page(viewport={"width": 1280, "height": 768}, reduced_motion="reduce")
        errs = []
        page.on("pageerror", lambda e: errs.append(str(e)))
        intercepted = {"count": 0}

        def fake_new_version(route):
            intercepted["count"] += 1
            route.fulfill(
                status=200,
                content_type="application/json",
                body=json.dumps({"version": "9.9.9", "buildId": "9.9.9-deadbeef", "notes": "Simulated update"}),
            )

        page.route("**/version.json*", fake_new_version)
        page.goto(f"http://127.0.0.1:{port}/output/Miner-Isle.html", wait_until="networkidle")
        # First visit opens onboarding; skip it (which also marks interaction so watchdog politely shows banner!)
        page.locator('#onboarding-shell [data-act="ob-skip"]').first.click()
        page.locator('[data-act="hero-spot"][data-v="lighthouse"]').click()
        page.locator("#update-banner").wait_for(state="visible", timeout=5000)
        assert "v9.9.9" in page.locator("#update-banner").inner_text()
        # Click dismiss -> banner hides
        page.locator('[data-act="dismiss-update"]').click()
        assert page.locator("#update-banner").is_hidden()
        # Manual check-update via Profile re-triggers banner
        page.locator('[data-act="nav"][data-v="profile"]').click()
        page.locator('[data-act="check-update"]').click()
        page.wait_for_timeout(300)
        assert intercepted["count"] >= 2
        assert not errs, errs
        page.close()
        print("OK version-watchdog HTTP test", flush=True)
    finally:
        server.shutdown()
        server.server_close()


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    path = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else root / "index.html"
    out = Path(sys.argv[2]).resolve() if len(sys.argv) > 2 else None
    if out:
        out.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        chrome = p.chromium.launch(channel="chrome", headless=True)
        for size in ((1366, 768), (820, 900), (390, 844), (320, 680)):
            run(chrome, *size, path, out)
        test_navigation_and_touch(chrome, path)
        test_runtime_version_watchdog(chrome, root)
        chrome.close()

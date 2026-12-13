"""Offline integration test across 4 viewports for Miner Isle v3. Requires Playwright for Python and Google Chrome."""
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
        assert text in content, (width, text, content[:350])

    # 0. Minimalist Home (Welcome Dock) — NO quiz on landing!
    has("用逛一座像素岛的方式", "#view-home")
    has("开启新手引导", "#view-home")
    assert page.locator("#view-stage").is_hidden()
    capture("home")
    act("hero-spot", "lighthouse", "#view-home")
    has("验证者", ".hero-bubble")

    # 0.5 Four-step Zero-Quiz Onboarding + 3-Act Concept Theater
    act("open-onboarding")
    has("欢迎登上矿工岛", "#onboarding-shell")
    act("ob-quick", "builder", "#onboarding-shell")
    act("ob-quick", "curious", "#onboarding-shell")
    act("ob-next", scope="#onboarding-shell")
    act("iv-analogy", "subtitle", "#onboarding-shell")
    act("ob-next", scope="#onboarding-shell")
    has("幕 1 / 3", "#onboarding-shell")
    capture("theater")
    act("ob-theater-next", scope="#onboarding-shell")
    has("幕 2 / 3", "#onboarding-shell")
    act("ob-theater-next", scope="#onboarding-shell")
    has("幕 3 / 3", "#onboarding-shell")
    act("ob-next", scope="#onboarding-shell")
    has("你的专属登岛路线已准备好", "#onboarding-shell")
    act("ob-finish", "start", "#onboarding-shell")

    # 1. Island 01: Deadline Reversal (500ms -> 800ms) + Inline Glossary Term
    has("十题全对", "#view-stage")
    act("term", "Miner 矿工", "#view-stage")
    has("防误解小自测", "#inside")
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

    # Check World Map Hub shows 1 lit souvenir and allows smooth navigation
    act("nav", "map")
    has("智能群岛航线图", "#view-map")
    has("✦ 小帆船", "#view-map")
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

    # 3. Island 03: Yuma Consensus Clipping & Majority Boundary
    has("44.5%", "#view-stage")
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
    act("next", scope="#view-stage")

    # 5. Island 05: SN21 Immunity Boundary + Snapshot Diagnosis
    act("pick", 0, "#view-stage")
    act("run", scope="#view-stage")
    has("1,200 块", "#view-stage")
    act("pick", 1, "#view-stage")
    act("run", scope="#view-stage")
    act("ops-mode", 1, "#view-stage")
    has("NetUID 88", "#meter-title")
    act("pick", 2, "#view-stage")
    act("run", scope="#view-stage")
    has("运维诊断精准", "#view-stage")
    act("next", scope="#view-stage")

    # 6. Island 06: Procedural Transfer Contract (higher or lower)
    winner = page.evaluate("() => Isle.contract(profile.seed).winner")
    act("pick", winner, "#view-stage")
    act("reason", 1, "#view-stage")
    act("run", scope="#view-stage")
    has("6/6", "#earned")
    act("next", scope="#view-stage")

    # Full-page Profile Check
    has("我的成长档案", "#view-profile")
    has("首次独立通过", "#view-profile")
    has("练习通过", "#view-profile")
    act("path", 3, "#view-profile")
    has("经红队攻击", "#view-profile")
    capture("profile")

    # Full-page Concept Hub Check (default Tier A = 6 cards, progressive disclosure!)
    act("nav", "concepts")
    has("概念启蒙大厅", "#view-concepts")
    assert page.locator("#view-concepts .concept-card").count() == 6
    act("sys-line", "econ", "#view-concepts")
    has("协议发行", "#view-concepts")
    act("concept-tier", "ALL", "#view-concepts")
    assert page.locator("#view-concepts .concept-card").count() == 24
    has("Chutes", "#view-concepts")
    has("Synth", "#view-concepts")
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

    # Co-op 《失约的字幕》
    act("ws-tab", "coop", "#view-workshop")
    act("coop-r1-pick", 1, "#bench")
    act("coop-r1-check", scope="#bench")
    has("灯塔", "#bench")
    act("coop-round", 3, "#bench")
    act("coop-r3-pick", 1, "#bench")
    act("coop-r3-check", scope="#bench")
    has("分母", "#bench")

    # UGC Challenge Create & Play
    act("ws-tab", "ugc", "#view-workshop")
    act("ugc-preset", 0, "#bench")
    act("ugc-pick", 1, "#bench")
    act("ugc-solve", scope="#bench")
    has("同伴复核通过", "#bench")
    act("ugc-create", scope="#bench")
    has("MI1-", "#bench")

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
        assert str(report["uiVersion"]).startswith("3.")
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

    # Reload persists 6/6 and Home smartly adapts to Returning User state!
    page.reload(wait_until="networkidle")
    has("6/6", "#earned")
    has("前往实战工坊", "#view-home")
    act("sources")
    has("9,016,260", "#inside")
    act("close")
    assert not errors, errors
    page.close()
    print("OK", width, target.name, flush=True)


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
        chrome.close()

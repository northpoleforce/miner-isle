"""Offline integration test across 4 viewports. Requires Playwright for Python and Google Chrome."""
from pathlib import Path
import json
import subprocess
import sys
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright


def run(browser, width, height, target, dest):
    page = browser.new_page(viewport={"width": width, "height": height}, reduced_motion="reduce", offline=True)
    page.set_default_timeout(4500)
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.goto(target.as_uri(), wait_until="networkidle")

    def act(a, v=None):
        sel = f'[data-act="{a}"]'
        if v is not None:
            sel += f'[data-v="{v}"]'
        page.locator(sel).first.click()

    def capture(name):
        area = page.evaluate(
            """() => [document.documentElement, ...document.querySelectorAll("dialog[open]")].map(e => [e.scrollWidth, e.clientWidth])"""
        )
        assert all(w <= c + 1 for w, c in area), (width, name, area)
        if dest:
            page.screenshot(path=dest / f"{name}_{width}.png", full_page=True)

    def has(text, query="body"):
        content = page.locator(query).inner_text()
        assert text in content, (width, text, content[:300])

    # 0. Landing & Personalized Onboarding Interview
    capture("first")
    act("interview")
    act("iv-preset", "backend")
    has("矿工工程实践者", "#inside")
    act("iv-preset", "novice")
    has("零基础探索者", "#inside")
    capture("interview")
    act("iv-apply")
    has("零基础探索者", "#guidebar")

    # 1. Stage 1: Deadline Reversal (500ms -> 800ms -> 300ms)
    act("hint")
    act("hint")
    act("pick", 0)
    act("run")
    has("再试一次")
    act("pick", 1)
    act("run")
    has("37.5%")
    capture("win")
    act("math")
    has("9 ÷ 24")
    act("close")
    act("relax")
    act("pick", 2)
    act("run")
    has("40%", "#meters")
    has("1 / 6", "#earned")
    act("next")

    # 2. Stage 2: Out-of-Sample Probing
    page.locator("#sample").fill("4")
    page.locator("#probe button[type=submit]").click()
    has("已经出现过")
    page.locator("#sample").fill("11")
    page.locator("#probe button[type=submit]").click()
    has("22", "#evidence")
    act("pick", 1)
    act("run")
    capture("second")
    act("next")

    # 3. Stage 3: Yuma Consensus Clipping & Majority Boundary
    has("44.5%")
    act("pick", 0)
    act("run")
    has("24.1%")
    capture("vote")
    act("stress", 55)
    has("100%", "#meters")
    act("math")
    capture("matrix")
    act("close")
    act("next")

    # 4. Stage 4: Four Ledgers & Stress Toggles
    act("pick", 0)
    act("run")
    has("再试一次")
    act("pick", 2)
    act("run")
    has("153.75 α")
    act("ledger-rivals")
    has("31%", "#meters")
    act("ledger-rework")
    has("-30", "#evidence")
    capture("ledgers")
    act("next")

    # 5. Stage 5: SN21 Immunity Boundary + Snapshot Diagnosis
    act("pick", 0)
    act("run")
    has("1,200 块")
    act("pick", 1)
    act("run")
    act("ops-mode", 1)
    has("NetUID 88", "#meter-title")
    act("pick", 2)
    act("run")
    has("精准排错")
    act("next")

    # 6. Stage 6: Procedural Transfer Contract (higher or lower direction)
    winner = page.evaluate("() => Isle.contract(profile.seed).winner")
    act("pick", winner)
    act("reason", 1)
    act("run")
    has("6 / 6", "#earned")
    capture("graduation")
    act("next")

    # Growth Map check
    has("首次独立通过", "#inside")
    has("练习通过", "#inside")
    act("path", 3)
    has("经红队攻击", "#inside")
    act("close")

    # Ecosystem Atlas check (all 4 tabs)
    act("atlas")
    has("产品线", "#inside")
    act("atlas-tab", "concepts")
    act("concept-tier", "A")
    has("Bittensor", "#inside")
    act("atlas-tab", "subnets")
    has("Chutes", "#inside")
    has("Synth", "#inside")
    act("atlas-tab", "rewards")
    has("42号", "#inside")
    capture("atlas")
    act("close")

    # Workshop: Loadout Race (78109) + Co-op + Code Lab + UGC Challenge
    act("workshop")
    act("launch")
    has("超时", "#bench")
    act("part", 0)
    act("part", 2)
    act("launch")
    has("最低成本")
    act("launch")
    has("已收录")
    act("part", 2)
    act("part", 3)
    act("launch")
    has("最快速度")
    capture("sail")
    act("new-route")
    page.locator("#route-id").fill("78109")
    act("load-route")
    has("2 / 5", "#bench")

    # Co-op 《失约的字幕》
    act("ws-tab", "coop")
    act("coop-r1-pick", 1)
    act("coop-r1-check")
    has("灯塔", "#bench")
    act("coop-round", 3)
    act("coop-r3-pick", 1)
    act("coop-r3-check")
    has("分母", "#bench")

    # UGC Challenge Create & Play
    act("ws-tab", "ugc")
    act("ugc-preset", 0)
    act("ugc-pick", 1)
    act("ugc-solve")
    has("同伴复核通过", "#bench")
    act("ugc-create")
    has("MI1-", "#bench")
    capture("ugc")

    # Code Workshop + Python Download & Execution
    act("ws-tab", "lab")
    act("check")
    has("不符", "#live")
    page.locator("#expr").fill("x + y")
    act("check")
    has("只支持", "#live")
    page.locator("#expr").fill("x * 2")
    act("check")
    has("全部通过")
    capture("lab")

    with TemporaryDirectory() as td:
        with page.expect_download() as download:
            act("download")
        py_file = Path(td) / "miner.py"
        download.value.save_as(py_file)
        assert "Passed 15/15" in subprocess.check_output([sys.executable, str(py_file)], text=True)

        act("close")
        act("map")
        with page.expect_download() as download:
            act("receipt")
        report = json.loads(download.value.path().read_text())
        assert report["game"] == "Miner Isle 2"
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

    act("close")
    page.reload(wait_until="networkidle")
    has("6 / 6", "#earned")
    act("help")
    act("close")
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

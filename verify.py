"""Independently replay Miner Isle loadout solutions and UGC challenge cards using only Python stdlib.

A successful result verifies mathematical feasibility, record consistency, and checksum integrity.
It does NOT prove player identity, hint non-use, authorship, or learning transfer.
"""
import argparse
import base64
from itertools import combinations, product
import json
from pathlib import Path
import re

MODELS = [(6, 120, 2), (9, 420, 4), (10, 760, 6)]
CARDS = [(-1, -180, -1), (2, 170, 2), (0, 100, -2), (0, -180, 2)]


def attributes(base, parts):
    hit, ms, cost = map(sum, zip(MODELS[base], *(CARDS[i] for i in parts)))
    return min(10, hit), max(60, ms), max(1, cost)


FLEET = {
    ".".join(map(str, (base, *parts))): attributes(base, parts)
    for base in range(3)
    for n in range(3)
    for parts in combinations(range(4), n)
}


def missions():
    for hit, ms, cost in product(
        range(7, 11), (210, 300, 360, 400, 450, 520, 590, 620, 710, 780), range(2, 9)
    ):
        valid = {k: (a, b, c) for k, (a, b, c) in FLEET.items() if a >= hit and b <= ms and c <= cost}
        if len(valid) > 1 and all("." in k for k in valid):
            yield valid


GOALS = list(missions())


def _base36(n: int) -> str:
    digits = "0123456789abcdefghijklmnopqrstuvwxyz"
    if n == 0:
        return "0"
    out = []
    while n:
        n, r = divmod(n, 36)
        out.append(digits[r])
    return "".join(reversed(out))


def fnv1a_sig(text: str) -> str:
    h = 2166136261
    for ch in text:
        h ^= ord(ch)
        h = (h * 16777619) & 0xFFFFFFFF
    return _base36(h).rjust(7, "0")[:7]


def verify_ugc_code(code: str) -> None:
    if not isinstance(code, str):
        raise ValueError("挑战码必须为字符串")
    m = re.fullmatch(r"MI1-([0-9a-z]{7})-([A-Za-z0-9_-]+)", code.strip())
    if not m:
        raise ValueError("共创挑战码格式无效")
    sig, encoded = m.groups()
    if fnv1a_sig(encoded) != sig:
        raise ValueError("共创挑战码校验和失败（可能已被篡改）")
    pad = "=" * ((4 - len(encoded) % 4) % 4)
    try:
        obj = json.loads(base64.urlsafe_b64decode(encoded + pad).decode("utf-8"))
    except Exception as exc:
        raise ValueError("共创挑战码载荷损坏") from exc
    if not isinstance(obj, dict) or obj.get("v") != 1:
        raise ValueError("不支持的共创挑战码版本")
    limit_ms, limit_cost = obj.get("m"), obj.get("c")
    direction = obj.get("d")
    opts = obj.get("o")
    if direction not in ("h", "l") or not isinstance(opts, list) or len(opts) != 3:
        raise ValueError("共创挑战选项或方向无效")
    if type(limit_ms) is not int or type(limit_cost) is not int or not (50 <= limit_ms <= 5000) or not (1 <= limit_cost <= 100):
        raise ValueError("共创挑战约束范围无效")
    viable = []
    for idx, item in enumerate(opts):
        if not isinstance(item, list) or len(item) != 4:
            raise ValueError("共创挑战方案结构错误")
        _, metric, ms, cost = item
        if not isinstance(metric, (int, float)) or isinstance(metric, bool) or type(ms) is not int or type(cost) is not int:
            raise ValueError("共创挑战方案数值类型错误")
        if ms <= limit_ms and cost <= limit_cost:
            viable.append((idx, metric))
    if not viable or len(viable) == 3:
        raise ValueError("共创挑战必须同时包含合格方案与超限陷阱")
    ordered = sorted(viable, key=lambda x: x[1] if direction == "l" else -x[1])
    if len(ordered) >= 2 and ordered[0][1] == ordered[1][1]:
        raise ValueError("共创挑战存在并列最优解")


def verify(receipt):
    if receipt.get("game") not in ("Miner Isle 1", "Miner Isle 2") or not isinstance(receipt.get("routes"), dict):
        raise ValueError("不是支持的矿工岛训练记录")
    route_builds = 0
    for key, record in receipt["routes"].items():
        if not re.fullmatch(r"0|[1-9][0-9]{0,4}", key) or not isinstance(record, dict):
            raise ValueError("航线格式错误")
        rand = (1664525 * int(key) + 1013904223) % 2**32
        options = GOALS[(rand * len(GOALS)) // 2**32]
        builds = record.get("builds")
        if not isinstance(builds, list) or not builds or len(builds) > len(options):
            raise ValueError(f"航线 {key} 的组合数量无效")
        if any(not isinstance(k, str) or k not in options for k in builds) or len(set(builds)) != len(builds):
            raise ValueError(f"航线 {key} 存在未达标或重复组合")
        for field, idx in (("speed", 1), ("cost", 2)):
            if type(record.get(field)) is not int or record[field] != min(options[k][idx] for k in builds):
                raise ValueError(f"航线 {key} 的 {field} 与复算不符")
        route_builds += len(builds)

    ugc_list = receipt.get("ugcChallenges", [])
    if not isinstance(ugc_list, list):
        raise ValueError("共创挑战列表格式错误")
    if len(set(ugc_list)) != len(ugc_list):
        raise ValueError("共创挑战列表存在重复项")
    for code in ugc_list:
        verify_ugc_code(code)

    if route_builds == 0 and len(ugc_list) == 0:
        raise ValueError("没有可复核的改造方案或共创挑战，请先在实战工坊完成至少一项再导出")
    return route_builds, len(ugc_list)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("receipt", type=Path)
    path = parser.parse_args().receipt
    try:
        if path.stat().st_size > 12_000_000:
            raise ValueError("记录过大")
        data = json.loads(path.read_text(encoding="utf-8"))
        if not isinstance(data, dict):
            raise ValueError("记录格式错误")
        builds_count, ugc_count = verify(data)
    except (OSError, ValueError, RecursionError) as err:
        parser.exit(1, f"未通过复核 · {err}\n")
    print(
        f"已独立复算 {builds_count} 个改造达标组合、{ugc_count} 张共创挑战卡。"
        "仅验证组合可行性、纪录一致性与校验和，不验证身份、独立性或学习效果。"
    )

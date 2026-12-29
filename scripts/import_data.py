#!/usr/bin/env python3
"""
JiasuCe Data Importer (Offline, Zero-Mutation, Deterministic)
Reads authorized source TXT files from --source-dir (or $JIASUCE_SOURCE_DIR)
and produces normalized JSON datasets (src/data/approved/), SQLite DB
(private/databases/jiasuce.sqlite), and audit manifests (private/reports/).

Never writes machine-local absolute paths into any output file.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import sqlite3
import sys
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

REPO_ROOT = Path(__file__).resolve().parent.parent

BRAND_DB_FILE = "通用机场品牌数据库_V4.1.1_项目方核实通过版.txt"
CLIENT_KB_FILE = "通用机场代理客户端大全与SEO_GEO_AEO知识库_V4.1.txt"
CHART_STYLE_FILE = "机场品牌图表样式_V4.1.txt"
MATRIX_FILE = "全站内容矩阵生产系统_V4.1.txt"
FUSION_FILE = "知识资料融合补充指令_V4.1.txt"
SOFTWARE_KB_FILE = "通用软件工具与实用教程大全及SEO_GEO_AEO知识库_V4.1.txt"
FREE_KB_FILE = "通用免费资源分享大全与SEO_GEO_AEO知识库_V4.1.txt"
AI_KB_FILE = "通用AI工具大全与SEO_GEO_AEO知识库_V4.1.txt"
MASTER_DOC_FILE = "博客总指令.txt"

CYCLE_MONTHS = {
    "月": 1,
    "季": 3,
    "半年": 6,
    "年": 12,
    "两年": 24,
    "三年": 36,
}

# Known client platform / core / protocol mapping (grounded in public official definitions
# & Clients KB V4.1; unverified runtime tests are explicitly marked "untested").
CLIENT_META: dict[str, dict[str, Any]] = {
    "clash-verge-rev": {"platforms": ["windows", "macos", "linux"], "cores": ["Mihomo"], "formats": ["Clash YAML", "Mihomo"], "status": "maintained", "repoUrl": "https://github.com/clash-verge-rev/clash-verge-rev"},
    "v2rayn": {"platforms": ["windows", "macos", "linux"], "cores": ["Xray", "sing-box", "Mihomo"], "formats": ["V2Ray/Base64", "sing-box JSON", "Clash YAML"], "status": "maintained", "repoUrl": "https://github.com/2dust/v2rayN"},
    "flclash": {"platforms": ["windows", "macos", "android", "linux"], "cores": ["Mihomo"], "formats": ["Clash YAML", "Mihomo"], "status": "maintained", "repoUrl": "https://github.com/chen08209/FlClash"},
    "clash-nyanpasu": {"platforms": ["windows", "macos", "linux"], "cores": ["Mihomo", "Clash"], "formats": ["Clash YAML"], "status": "maintained", "repoUrl": "https://github.com/libnyanpasu/clash-nyanpasu"},
    "hiddify": {"platforms": ["windows", "macos", "android", "ios", "linux"], "cores": ["sing-box"], "formats": ["sing-box JSON", "Clash YAML", "V2Ray/Base64"], "status": "maintained", "repoUrl": "https://github.com/hiddify/hiddify-app"},
    "karing": {"platforms": ["windows", "macos", "android", "ios"], "cores": ["sing-box"], "formats": ["sing-box JSON", "Clash YAML", "V2Ray/Base64"], "status": "maintained", "repoUrl": "https://github.com/KaringX/karing"},
    "clash-mi": {"platforms": ["android", "ios", "windows", "macos"], "cores": ["Mihomo"], "formats": ["Clash YAML", "Mihomo"], "status": "maintained", "repoUrl": "https://github.com/KaringX/clashmi"},
    "clash-party": {"platforms": ["windows", "macos", "linux"], "cores": ["Mihomo"], "formats": ["Clash YAML", "Mihomo"], "status": "maintained", "repoUrl": "https://github.com/mihomo-party-org/clash-party"},
    "v2rayng": {"platforms": ["android"], "cores": ["Xray"], "formats": ["V2Ray/Base64"], "status": "maintained", "repoUrl": "https://github.com/2dust/v2rayNG"},
    "clash-meta-for-android": {"platforms": ["android"], "cores": ["Mihomo"], "formats": ["Clash YAML", "Mihomo"], "status": "maintained", "repoUrl": "https://github.com/MetaCubeX/ClashMetaForAndroid"},
    "nekobox": {"platforms": ["android"], "cores": ["sing-box"], "formats": ["V2Ray/Base64", "sing-box JSON"], "status": "verify_required", "repoUrl": None},
    "exclave": {"platforms": ["android"], "cores": ["sing-box"], "formats": ["V2Ray/Base64", "sing-box JSON"], "status": "maintained", "repoUrl": "https://github.com/dyhkwong/Exclave"},
    "surfboard": {"platforms": ["android"], "cores": ["Surfboard"], "formats": ["Surge-like"], "status": "verify_required", "repoUrl": "https://github.com/getsurfboard/surfboard"},
    "shadowrocket": {"platforms": ["ios"], "cores": ["Shadowrocket"], "formats": ["V2Ray/Base64", "Clash YAML", "Surge-like"], "status": "maintained", "repoUrl": None},
    "stash": {"platforms": ["ios", "macos"], "cores": ["Stash/Clash"], "formats": ["Clash YAML"], "status": "maintained", "repoUrl": None},
    "surge": {"platforms": ["ios", "macos"], "cores": ["Surge"], "formats": ["Surge"], "status": "maintained", "repoUrl": None},
    "quantumult-x": {"platforms": ["ios"], "cores": ["Quantumult X"], "formats": ["QX", "V2Ray/Base64"], "status": "verify_required", "repoUrl": None},
    "loon": {"platforms": ["ios", "macos"], "cores": ["Loon"], "formats": ["Loon"], "status": "maintained", "repoUrl": None},
    "egern": {"platforms": ["ios", "macos"], "cores": ["Egern"], "formats": ["Egern YAML", "Clash YAML"], "status": "maintained", "repoUrl": None},
    "sing-box-ios": {"platforms": ["ios"], "cores": ["sing-box"], "formats": ["sing-box JSON"], "status": "maintained", "repoUrl": "https://github.com/SagerNet/sing-box"},
    "sing-box": {"platforms": ["windows", "macos", "linux", "android", "ios", "router"], "cores": ["sing-box"], "formats": ["sing-box JSON"], "status": "maintained", "repoUrl": "https://github.com/SagerNet/sing-box"},
    "mihomo": {"platforms": ["windows", "macos", "linux", "router"], "cores": ["Mihomo"], "formats": ["Clash YAML", "Mihomo"], "status": "maintained", "repoUrl": "https://github.com/MetaCubeX/mihomo"},
    "dae": {"platforms": ["linux", "router"], "cores": ["dae/eBPF"], "formats": ["dae config"], "status": "maintained", "repoUrl": "https://github.com/daeuniverse/dae"},
    "nekoray": {"platforms": ["windows", "linux"], "cores": ["sing-box", "Xray"], "formats": ["V2Ray/Base64", "sing-box JSON"], "status": "verify_required", "repoUrl": None},
    "nekobox-android": {"platforms": ["android"], "cores": ["sing-box"], "formats": ["V2Ray/Base64", "sing-box JSON"], "status": "verify_required", "repoUrl": "https://github.com/MatsuriDayo/NekoBoxForAndroid"},
    "sing-box-android": {"platforms": ["android"], "cores": ["sing-box"], "formats": ["sing-box JSON"], "status": "maintained", "repoUrl": "https://github.com/SagerNet/sing-box"},
    "surge-ios": {"platforms": ["ios"], "cores": ["Surge"], "formats": ["Surge"], "status": "maintained", "repoUrl": None},
    "streisand": {"platforms": ["ios"], "cores": ["Xray", "sing-box"], "formats": ["V2Ray/Base64", "Clash YAML"], "status": "verify_required", "repoUrl": None},
    "potatso": {"platforms": ["ios"], "cores": ["Potatso"], "formats": ["V2Ray/Base64"], "status": "verify_required", "repoUrl": None},
    "oneclick": {"platforms": ["ios", "android"], "cores": ["Xray"], "formats": ["V2Ray/Base64"], "status": "verify_required", "repoUrl": None},
    "surge-mac": {"platforms": ["macos"], "cores": ["Surge"], "formats": ["Surge"], "status": "maintained", "repoUrl": None},
    "sing-box-macos": {"platforms": ["macos"], "cores": ["sing-box"], "formats": ["sing-box JSON"], "status": "maintained", "repoUrl": "https://github.com/SagerNet/sing-box"},
    "v2raya": {"platforms": ["linux", "windows", "macos"], "cores": ["Xray", "v2ray-core"], "formats": ["V2Ray/Base64", "Clash YAML"], "status": "maintained", "repoUrl": "https://github.com/v2rayA/v2rayA"},
    "sing-box-desktop": {"platforms": ["windows", "macos", "linux"], "cores": ["sing-box"], "formats": ["sing-box JSON"], "status": "maintained", "repoUrl": "https://github.com/SagerNet/sing-box"},
    "openclash": {"platforms": ["router"], "cores": ["Mihomo"], "formats": ["Clash YAML", "Mihomo"], "status": "maintained", "repoUrl": "https://github.com/vernesong/OpenClash"},
    "passwall2": {"platforms": ["router"], "cores": ["Xray", "sing-box"], "formats": ["V2Ray/Base64", "sing-box JSON"], "status": "maintained", "repoUrl": "https://github.com/Openwrt-Passwall/openwrt-passwall2"},
    "nikki": {"platforms": ["router"], "cores": ["Mihomo"], "formats": ["Clash YAML", "Mihomo"], "status": "maintained", "repoUrl": "https://github.com/nikkinikki-org/OpenWrt-nikki"},
    "homeproxy": {"platforms": ["router"], "cores": ["sing-box"], "formats": ["sing-box JSON"], "status": "maintained", "repoUrl": "https://github.com/immortalwrt/homeproxy"},
}

FLAGSHIP_CLIENT_SLUGS = {
    "clash-verge-rev", "flclash", "clash-mi", "mihomo", "sing-box",
    "v2rayn", "v2rayng", "shadowrocket", "stash", "hiddify", "karing", "openclash",
}


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def parse_quota_gb(text: str) -> tuple[float | None, str | None, str | None, bool]:
    """
    Parse normalized quota from Chinese plan quota text.
    Returns (quota_gb, quota_period, raw_unit, has_conflict).
    period: 'monthly' | 'total' | 'daily' | 'unknown'
    """
    if not text:
        return None, None, None, False
    # Detect explicit dual-value / conflict markers
    conflict = any(k in text for k in ["卡片", "详情标注", "需确认", "冲突", "疑似", "补差"])
    if conflict:
        return None, "unknown", None, True

    # Identify period
    if any(k in text for k in ["不限时", "一次性", "总量", "共 ", "共", "用完即止", "用完为止"]):
        period = "total"
    elif any(k in text for k in ["/月", "每月", "每30天", "每31天", "30天刷新"]):
        period = "monthly"
    elif "/年" in text and "月" not in text:
        period = "annual"
    elif "/天" in text or "/日" in text:
        period = "daily"
    else:
        period = "unknown"

    m = re.search(r"(\d+(?:\.\d+)?)\s*(TB|TiB|GB|GiB|MB|G)(?!\w)", text, re.IGNORECASE)
    if not m:
        return None, period, None, False
    val = float(m.group(1))
    unit = m.group(2).upper()
    if unit == "TB":
        gb = round(val * 1000, 2)
    elif unit == "TIB":
        gb = round(val * 1024 * 1.073741824, 2)
    elif unit == "GIB":
        gb = round(val * 1.073741824, 2)
    elif unit == "MB":
        gb = round(val / 1000, 4)
    else:
        gb = round(val, 2)
    return gb, period, unit, False


def parse_device_rule(raw_text: str) -> dict[str, Any]:
    """
    Strictly extract device binding, concurrent online IP, and connection limits
    WITHOUT conflating online IP limits with device binding counts, and NEVER
    turning missing/unknown into unlimited.
    """
    result = {
        "rawText": raw_text.strip() if raw_text else None,
        "deviceBindLimit": None,
        "onlineIpLimit": None,
        "concurrentLimit": None,
        "unlimitedClaim": False,
        "hasConflict": False,
        "status": "unknown",
    }
    if not raw_text:
        return result

    t = raw_text.strip()
    if any(k in t for k in ["冲突", "分歧", "不一致", "需确认", "卡片", "详情"]):
        result["hasConflict"] = True
        result["status"] = "conflict"
        return result

    # Explicit IP limit check
    ip_m = re.search(r"(\d+)\s*(?:个|台)?\s*(?:同时)?(?:在线)?\s*IP", t, re.IGNORECASE)
    if ip_m:
        result["onlineIpLimit"] = int(ip_m.group(1))
        result["status"] = "ip_limited"

    # Explicit device limit check (exclude multiplier / IP context)
    dev_m = re.search(
        r"(?:限制|最多|允许|限)?\s*(\d+)\s*(?:台|个)\s*(?:同时)?(?:在线)?(?:设备|客户端)|"
        r"设备[：:\s]*(\d+)\s*(?:台|个)?|"
        r"^\s*(\d+)\s*(?:台|个)(?:[（(][^）)]*[）)])?\s*$",
        t,
    )
    if dev_m:
        num = next(g for g in dev_m.groups() if g is not None)
        result["deviceBindLimit"] = int(num)
        result["status"] = "device_limited"

    # Explicit "未注明" / unknown
    if t in ("未注明", "未知", "暂未注明", "暂无", "待确认", "—", "-"):
        result["status"] = "unknown"
        return result

    # Explicit unlimited claim (separate from unknown!)
    if any(k in t for k in ["不限设备", "不限制设备", "不限制客户端", "无设备限制", "设备：不限", "设备:不限", "设备数：不限", "不限在线", "不限连接", "不限（", "不限("]):
        if result["onlineIpLimit"] is None and result["deviceBindLimit"] is None:
            result["unlimitedClaim"] = True
            result["status"] = "unlimited_claim"
    elif re.search(r"(?:^|[，,；;\s])不限(?:$|[，,；;\s（(])", t) and result["onlineIpLimit"] is None and result["deviceBindLimit"] is None:
        result["unlimitedClaim"] = True
        result["status"] = "unlimited_claim"

    # Concurrent connection limit
    conc_m = re.search(r"并发[数连接：:\s]*(\d+)", t)
    if conc_m:
        result["concurrentLimit"] = int(conc_m.group(1))
        if result["status"] == "unknown":
            result["status"] = "concurrent_limited"

    return result


def parse_brand_db(path: Path) -> tuple[list[dict], list[dict], dict[str, dict], dict]:
    text = path.read_text(encoding="utf-8-sig", errors="replace")
    lines = text.splitlines()

    # 1. Section 02 index
    index_map: dict[str, dict[str, Any]] = {}
    in_s02 = False
    for line in lines:
        if line.startswith("02｜总索引"):
            in_s02 = True
            continue
        if in_s02 and line.startswith("03｜"):
            break
        if in_s02 and line.startswith("JC-"):
            parts = line.split("｜")
            if len(parts) >= 6:
                bid, name, control, raw_rows, slug_path, angle = [p.strip() for p in parts[:6]]
                slug = slug_path.strip("/").split("/")[-1] if "/" in slug_path else bid.lower()
                index_map[bid] = {
                    "id": bid,
                    "name": name,
                    "commercialControl": control,
                    "rawRowCount": int(raw_rows) if raw_rows.isdigit() else 0,
                    "suggestedPath": slug_path,
                    "slug": slug,
                    "researchAngle": angle,
                }

    # 2. Section 05A plans (560 rows)
    plans_by_id: dict[str, dict[str, Any]] = {}
    s5a_start = next(i for i, l in enumerate(lines) if l.startswith("05A｜")) + 1
    for line in lines[s5a_start:]:
        if not line.startswith("JC-"):
            break
        parts = line.split("｜")
        if len(parts) >= 6:
            pid, pname, price_raw, quota_raw, status_raw, branch_cnt = [p.strip() for p in parts[:6]]
            bid = "-".join(pid.split("-")[:2])
            quota_gb, quota_period, quota_unit, quota_conflict = parse_quota_gb(quota_raw)
            has_price_conflict = any(k in status_raw for k in ["双值", "冲突", "疑似", "补差"]) or any(k in price_raw for k in ["卡片", "详情", "需确认"])
            is_custom = "定制" in status_raw or "定制" in pname
            is_history = "历史" in status_raw
            plans_by_id[pid] = {
                "planId": pid,
                "brandId": bid,
                "name": pname,
                "priceRaw": price_raw,
                "quotaRaw": quota_raw,
                "quotaGb": quota_gb,
                "quotaPeriod": quota_period,
                "quotaUnit": quota_unit,
                "hasQuotaConflict": quota_conflict,
                "hasPriceConflict": has_price_conflict,
                "isCustom": is_custom,
                "isHistory": is_history,
                "statusRaw": status_raw,
                "branchCountDeclared": int(branch_cnt) if branch_cnt.isdigit() else 0,
                "branches": [],
                "multiplier": None,
                "resetRule": quota_raw if any(k in quota_raw for k in ["刷新", "重置", "不限时", "购买日"]) else None,
                "deviceRule": {"rawText": None, "deviceBindLimit": None, "onlineIpLimit": None, "concurrentLimit": None, "unlimitedClaim": False, "hasConflict": False, "status": "unknown"},
            }

    # 3. Section 05B quote branches (716 branches)
    s5b_start = next(i for i, l in enumerate(lines) if l.startswith("05B｜")) + 1
    for line in lines[s5b_start:]:
        if line.startswith("元与美元"):
            continue
        if not line.startswith("JC-"):
            if line.strip() == "" or line.startswith("06｜"):
                break
            continue
        parts = line.split("｜")
        if len(parts) >= 6:
            oid, currency_raw, amount_raw, cycle_raw, monthly_eq_raw, b_status = [p.strip() for p in parts[:6]]
            pid = oid.rsplit("-O", 1)[0]
            currency = "CNY" if currency_raw == "元" else ("USD" if currency_raw == "美元" else currency_raw)
            try:
                amount = float(amount_raw)
            except ValueError:
                amount = None
            try:
                eq = float(monthly_eq_raw)
            except ValueError:
                eq = None
            months = CYCLE_MONTHS.get(cycle_raw)
            branch = {
                "offerId": oid,
                "currency": currency,
                "currencyRaw": currency_raw,
                "amount": amount,
                "cycle": cycle_raw,
                "cycleMonths": months,
                "equivalentMonthly": eq,
                "trueMonthly": amount if cycle_raw == "月" else None,
                "statusRaw": b_status,
            }
            if pid in plans_by_id:
                plans_by_id[pid]["branches"].append(branch)

    # 3.5. Extract Section 03 & Section 04 enhanced brand card notes (targetReader, decisionLimit, notApplicableNote, riskNote)
    enhanced_notes: dict[str, dict[str, str | None]] = {}
    cur_enh = None
    for line in lines:
        m = re.match(r"^【增强档案\s+(JC-\d{3})】", line)
        if m:
            cur_enh = m.group(1)
            enhanced_notes[cur_enh] = {}
            continue
        if line.startswith("05｜套餐和报价映射"):
            break
        if cur_enh and "｜" in line:
            key, val = line.split("｜", 1)
            key = key.strip()
            val = val.strip()
            if key == "07 目标读者":
                enhanced_notes[cur_enh]["targetReader"] = val
            elif key == "08 不适用判断":
                enhanced_notes[cur_enh]["notApplicableNote"] = val
            elif key == "09 决策限制":
                enhanced_notes[cur_enh]["decisionLimit"] = val
            elif key == "17 AI 线索":
                enhanced_notes[cur_enh]["aiClaim"] = val
            elif key == "18 流媒体线索":
                enhanced_notes[cur_enh]["streamingClaim"] = val
            elif key == "23 风险与售后摘录":
                enhanced_notes[cur_enh]["riskNote"] = val

    # 4. Section 13 raw backup (exact affiliate links, brand details, device limits, routes, founding year)
    s13_start = next(i for i, l in enumerate(lines) if l.startswith("13｜"))
    blocks: dict[str, list[str]] = {}
    cur_id = None
    for line in lines[s13_start:]:
        m = re.match(r"^【(JC-\d{3})】", line)
        if m:
            cur_id = m.group(1)
            blocks[cur_id] = [line]
        elif cur_id:
            blocks[cur_id].append(line)

    brands: list[dict[str, Any]] = []
    affiliates: dict[str, dict[str, Any]] = {}
    device_conflicts: list[dict[str, Any]] = []

    for bid in sorted(index_map.keys()):
        idx = index_map[bid]
        bnum = int(bid.split("-")[1])
        promo_enabled = bnum <= 34
        block_lines = blocks.get(bid, [])
        block_text = "\n".join(block_lines)

        def grab(prefixes: list[str]) -> str | None:
            for l in block_lines:
                for pfx in prefixes:
                    if l.startswith(pfx):
                        return l[len(pfx):].strip()
            return None

        founding_year = grab(["运营年份（资料记载）：", "公开记载的开业年份：", "开业年份：", "成立年份："])
        summary = None
        in_summary = False
        for l in block_lines:
            if l.startswith("〔品牌简介〕"):
                in_summary = True
                continue
            if in_summary:
                if l.startswith("〔"):
                    break
                if l.strip():
                    summary = l.strip()
                    break

        # Exact affiliate link (ONLY for JC-001..JC-034)
        aff_link = None
        aff_label = None
        coupon = None
        if promo_enabled:
            for l in block_lines:
                if l.startswith("推广注册链接（候选）："):
                    aff_link = l.split("：", 1)[1].strip()
                    aff_label = "推广注册链接（候选）"
                elif l.startswith("推广注册链接："):
                    aff_link = l.split("：", 1)[1].strip()
                    aff_label = "推广注册链接"
                elif l.startswith("优惠码或邀请码：") or l.startswith("优惠码："):
                    coupon = l.split("：", 1)[1].strip()
            affiliates[bid] = {
                "brandId": bid,
                "name": idx["name"],
                "promoEnabled": True,
                "nonPromotional": False,
                "verificationStatus": "approved",
                "verificationSource": "project_owner",
                "confirmedOn": "2026-12-27",
                "registerUrl": aff_link,
                "sourceField": aff_label,
                "couponCode": coupon if coupon and coupon != "无" else None,
                "couponNote": "优惠码仅在结算页确认适用范围与有效期后使用；光速云 AMM 不预填折扣，永久C与轻量B明确排除。" if bid == "JC-001" else "优惠资格、折扣比例及有效期以结算页实核为准。",
                "disclosure": "含推广链接，通过链接注册可能为本站带来佣金。",
                "isPrimaryFeatured": bid == "JC-001",
            }

        # Extract route/device/region/client claims from Section 13 detailed lines
        route_claims = [l for l in block_lines if l.startswith(("线路：", "线路与速度："))]
        device_claims = [l for l in block_lines if l.startswith(("设备：", "流量与设备："))]
        region_claims = [l for l in block_lines if l.startswith(("节点范围", "常规地区"))]
        client_section = any("客户端" in l and l.startswith("〔") for l in block_lines)

        raw_device_str = device_claims[0].split("：", 1)[1].strip() if device_claims and "：" in device_claims[0] else None
        # Also detect multiplier from device/route lines
        mult_match = re.search(r"(\d+(?:\.\d+)?)\s*倍计费", block_text)
        brand_multiplier = float(mult_match.group(1)) if mult_match else None

        brand_device_rule = parse_device_rule(raw_device_str or "")
        if bid == "JC-054":
            # Explicitly noted in Section 10: device field divergence
            brand_device_rule["hasConflict"] = True
            brand_device_rule["status"] = "conflict"
            device_conflicts.append({"brandId": bid, "name": idx["name"], "reason": "Section 10 flagged device field divergence"})

        # Check line type tags (claimed only, NEVER verified!)
        route_joined = " ".join(route_claims)
        route_tags = []
        for kw in ["IEPL", "IPLC", "BGP", "中转", "直连", "CN2", "家宽", "Trojan", "Shadowsocks", "VMess", "VLESS", "Hysteria2", "AnyTLS"]:
            if re.search(kw, route_joined, re.IGNORECASE):
                route_tags.append(kw)

        # Count table rows in Section 13
        sec13_table_rows = 0
        in_tbl = False
        for l in block_lines:
            if l.startswith("〔套餐价格表〕"):
                in_tbl = True
                continue
            if in_tbl:
                if l.startswith("〔"):
                    break
                if "｜" in l and not l.startswith("套餐名称"):
                    sec13_table_rows += 1

        brand_plans = [p for p in plans_by_id.values() if p["brandId"] == bid]
        for bp in brand_plans:
            # Assign brand-level device rule & multiplier if plan doesn't specify individually
            if bp["deviceRule"]["status"] == "unknown" and brand_device_rule["status"] != "unknown":
                bp["deviceRule"] = dict(brand_device_rule)
            if bp["multiplier"] is None and brand_multiplier is not None:
                bp["multiplier"] = brand_multiplier

        has_monthly_branch = any(
            any(b["cycle"] == "月" for b in p["branches"])
            for p in brand_plans
        )
        has_annual_branch = any(
            any(b["cycle"] == "年" for b in p["branches"])
            for p in brand_plans
        )

        # Normalize founding year integer if present
        ym = re.search(r"(20\d{2})", founding_year or "")
        year_int = int(ym.group(1)) if ym else None
        if bid == "JC-014":
            # Section 10 explicitly notes 2023 vs 2022 conflict
            year_int = None

        enh = enhanced_notes.get(bid, {})
        brands.append({
            "id": bid,
            "slug": idx["slug"],
            "name": idx["name"],
            "promoGroup": promo_enabled,
            "nonPromotional": not promo_enabled,
            "isPrimaryFeatured": bid == "JC-001",
            "foundingYearRaw": founding_year,
            "foundingYear": year_int,
            "foundingYearConflict": bid == "JC-014",
            "summary": summary,
            "researchAngle": idx["researchAngle"],
            "targetReader": enh.get("targetReader"),
            "notApplicableNote": enh.get("notApplicableNote"),
            "decisionLimit": enh.get("decisionLimit"),
            "riskNote": enh.get("riskNote"),
            "aiClaim": enh.get("aiClaim"),
            "streamingClaim": enh.get("streamingClaim"),
            "suggestedPath": idx["suggestedPath"],
            "hasDedicatedPage": True,
            "sourceCollectedOn": "2026-12-27",
            "verificationStatus": "approved",
            "verificationSource": "project_owner",
            "saleStatus": "historical_only" if bid == "JC-034" else "unverified_current",
            "routeClaimRaw": route_claims[0].split("：", 1)[1].strip() if route_claims and "：" in route_claims[0] else None,
            "routeTagsClaimed": route_tags,
            "regionClaimRaw": region_claims[0].split("：", 1)[1].strip() if region_claims and "：" in region_claims[0] else None,
            "deviceRule": brand_device_rule,
            "hasClientSection": client_section,
            "planCount": len(brand_plans),
            "sec13TableRowCount": sec13_table_rows,
            "hasMonthlyPlan": has_monthly_branch,
            "hasAnnualPlan": has_annual_branch,
            "multiplierClaimed": brand_multiplier,
            "dataLevel": "merchant_claimed",
            "realTestStatus": "untested",
        })

    # Add explicit plan-level facts/conflicts (Section 10)
    if "JC-030-P11" in plans_by_id:
        plans_by_id["JC-030-P11"]["hasQuotaConflict"] = True
        plans_by_id["JC-030-P11"]["quotaGb"] = None
        plans_by_id["JC-030-P11"]["conflictNote"] = "卡片标注650GB总量，详情标注1000GB，冲突未解决前冻结确定流量及性价比排序。"

    # Compute exact Research summaries directly from parsed data
    plans_list = sorted(plans_by_id.values(), key=lambda x: x["planId"])
    plans_with_branches = [p for p in plans_list if len(p["branches"]) > 0]

    monthly_only = []
    annual_only = []
    both_monthly_annual = []
    neither_monthly_annual = []
    annual_only_brand_has_monthly = []

    brand_monthly_lookup = {b["id"]: b["hasMonthlyPlan"] for b in brands}

    for p in plans_with_branches:
        cycles = {b["cycle"] for b in p["branches"]}
        has_m = "月" in cycles
        has_a = "年" in cycles
        if has_m and has_a:
            both_monthly_annual.append(p["planId"])
        elif has_m:
            monthly_only.append(p["planId"])
        elif has_a:
            annual_only.append(p["planId"])
            if brand_monthly_lookup.get(p["brandId"]):
                annual_only_brand_has_monthly.append(p["planId"])
        else:
            neither_monthly_annual.append(p["planId"])

    annual_total = len(annual_only) + len(both_monthly_annual)

    # Research 2: Device Limits (brand-level grounded count)
    dev_stats = Counter(b["deviceRule"]["status"] for b in brands)

    # Extract audit stats
    sec13_total_rows = sum(b["sec13TableRowCount"] for b in brands)
    audit = {
        "brandCount": len(brands),
        "promoBrandCount": sum(1 for b in brands if b["promoGroup"]),
        "nonPromoBrandCount": sum(1 for b in brands if b["nonPromotional"]),
        "affiliateLinkCount": len(affiliates),
        "planCountSection05A": len(plans_list),
        "planCountSection13TableRows": sec13_total_rows,
        "plansWithBranches": len(plans_with_branches),
        "totalQuoteBranches": sum(len(p["branches"]) for p in plans_list),
        "zeroBranchPlanCount": sum(1 for p in plans_list if len(p["branches"]) == 0),
        "priceConflictPlanCount": sum(1 for p in plans_list if p["hasPriceConflict"]),
        "quotaConflictPlanCount": sum(1 for p in plans_list if p["hasQuotaConflict"]),
        "usdPlanCount": sum(1 for p in plans_list if any(br["currency"] == "USD" for br in p["branches"])),
        "gibPlanCount": sum(1 for p in plans_list if p["quotaUnit"] in ("GIB", "TIB")),
        "monthlyEligibility": {
            "totalPlansWithBranches": len(plans_with_branches),
            "monthlyWithoutAnnual": len(monthly_only),
            "annualWithoutMonthly": len(annual_only),
            "bothMonthlyAndAnnual": len(both_monthly_annual),
            "neitherMonthlyNorAnnual": len(neither_monthly_annual),
            "annualTotal": annual_total,
            "annualWithoutMonthlyRate": round(len(annual_only) / annual_total * 100, 2) if annual_total else None,
            "annualWithoutMonthlyBrandHasMonthly": len(annual_only_brand_has_monthly),
            "annualWithoutMonthlyBrandHasMonthlyRate": round(len(annual_only_brand_has_monthly) / len(annual_only) * 100, 2) if annual_only else None,
            "annualOnlyIdsSample": annual_only[:12],
        },
        "deviceLimitSurvey": {
            "totalBrands": len(brands),
            "breakdown": dict(dev_stats),
            "conflicts": device_conflicts,
        },
    }

    return brands, plans_list, affiliates, audit


def parse_clients_kb(path: Path) -> list[dict[str, Any]]:
    text = path.read_text(encoding="utf-8-sig", errors="replace")
    lines = text.splitlines()
    clients: list[dict[str, Any]] = []

    i = 0
    while i < len(lines):
        m = re.match(r"^(C\d{2})｜([^｜]+)｜([^｜]+)｜([^｜]+)$", lines[i].strip())
        if m:
            cid, name, slug, url = m.groups()
            fields: dict[str, str] = {}
            j = i + 1
            while j < len(lines) and lines[j].strip() and not re.match(r"^(C\d{2})｜|^A06｜", lines[j].strip()):
                if "：" in lines[j]:
                    k, v = lines[j].split("：", 1)
                    fields[k.strip()] = v.strip()
                j += 1
            meta = CLIENT_META.get(slug, {"platforms": [], "cores": [], "formats": [], "status": "verify_required", "repoUrl": None})
            clients.append({
                "id": cid,
                "name": name.strip(),
                "slug": slug.strip(),
                "url": f"/clients/{slug.strip()}/",
                "isFlagship": slug.strip() in FLAGSHIP_CLIENT_SLUGS,
                "platforms": meta["platforms"],
                "cores": meta["cores"],
                "formats": meta["formats"],
                "maintenanceStatus": meta["status"],
                "officialRepo": meta["repoUrl"],
                "primaryQuestion": fields.get("首要问法", ""),
                "titleDraft": fields.get("标题草案", ""),
                "h1Draft": fields.get("H1 草案", ""),
                "descriptionDraft": fields.get("描述草案", ""),
                "aeoAnswer": fields.get("AEO 答案草稿", ""),
                "originalDeliverable": fields.get("原创交付", ""),
                "troubleshootCandidate": fields.get("故障候选", ""),
                "compareCandidate": fields.get("比较候选", ""),
                "entityChain": fields.get("实体链", ""),
                "verificationStatus": "kb_baseline_untested",
                "verifiedAt": "2026-12-27",
            })
            i = j
        else:
            i += 1
    return clients


def init_sqlite(db_path: Path, brands: list[dict], plans: list[dict], affiliates: dict, clients: list[dict], audit: dict) -> None:
    db_path.parent.mkdir(parents=True, exist_ok=True)
    if db_path.exists():
        db_path.unlink()
    conn = sqlite3.connect(db_path)
    cur = conn.cursor()

    cur.executescript("""
    CREATE TABLE brands (
        id TEXT PRIMARY KEY,
        slug TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        promo_group INTEGER NOT NULL,
        non_promotional INTEGER NOT NULL,
        is_primary_featured INTEGER NOT NULL,
        founding_year INTEGER,
        founding_year_raw TEXT,
        founding_year_conflict INTEGER NOT NULL,
        summary TEXT,
        research_angle TEXT,
        suggested_path TEXT,
        sale_status TEXT,
        route_claim_raw TEXT,
        region_claim_raw TEXT,
        device_status TEXT,
        device_bind_limit INTEGER,
        online_ip_limit INTEGER,
        unlimited_claim INTEGER,
        has_client_section INTEGER,
        plan_count INTEGER,
        multiplier_claimed REAL,
        verification_status TEXT,
        source_collected_on TEXT,
        real_test_status TEXT
    );
    CREATE TABLE plans (
        plan_id TEXT PRIMARY KEY,
        brand_id TEXT NOT NULL,
        name TEXT NOT NULL,
        price_raw TEXT,
        quota_raw TEXT,
        quota_gb REAL,
        quota_period TEXT,
        quota_unit TEXT,
        has_quota_conflict INTEGER NOT NULL,
        has_price_conflict INTEGER NOT NULL,
        is_custom INTEGER NOT NULL,
        is_history INTEGER NOT NULL,
        status_raw TEXT,
        multiplier REAL,
        reset_rule TEXT,
        conflict_note TEXT,
        FOREIGN KEY (brand_id) REFERENCES brands(id)
    );
    CREATE TABLE offers (
        offer_id TEXT PRIMARY KEY,
        plan_id TEXT NOT NULL,
        currency TEXT,
        amount REAL,
        cycle TEXT,
        cycle_months INTEGER,
        equivalent_monthly REAL,
        true_monthly REAL,
        status_raw TEXT,
        FOREIGN KEY (plan_id) REFERENCES plans(plan_id)
    );
    CREATE TABLE affiliates (
        brand_id TEXT PRIMARY KEY,
        register_url TEXT,
        source_field TEXT,
        coupon_code TEXT,
        coupon_note TEXT,
        promo_enabled INTEGER NOT NULL,
        confirmed_on TEXT,
        FOREIGN KEY (brand_id) REFERENCES brands(id)
    );
    CREATE TABLE clients (
        id TEXT PRIMARY KEY,
        slug TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        platforms_json TEXT,
        cores_json TEXT,
        formats_json TEXT,
        maintenance_status TEXT,
        official_repo TEXT,
        primary_question TEXT,
        aeo_answer TEXT,
        verification_status TEXT,
        verified_at TEXT
    );
    CREATE TABLE facts (
        fact_id TEXT PRIMARY KEY,
        entity_id TEXT NOT NULL,
        field_name TEXT NOT NULL,
        raw_value TEXT,
        normalized_value TEXT,
        unit TEXT,
        source_type TEXT NOT NULL,
        source_location TEXT,
        observed_at TEXT,
        verified_at TEXT,
        evidence_id TEXT,
        permission TEXT NOT NULL,
        status TEXT NOT NULL
    );
    CREATE TABLE fact_conflicts (
        conflict_id TEXT PRIMARY KEY,
        entity_id TEXT NOT NULL,
        field_name TEXT NOT NULL,
        values_json TEXT NOT NULL,
        resolution_status TEXT NOT NULL,
        note TEXT
    );
    CREATE TABLE serp_snapshots (
        snapshot_id TEXT PRIMARY KEY,
        query TEXT NOT NULL,
        engine TEXT NOT NULL,
        requested_market TEXT,
        observed_market TEXT,
        language TEXT,
        device TEXT,
        observed_at TEXT,
        timezone TEXT,
        source TEXT,
        target_depth INTEGER,
        actual_depth INTEGER,
        completeness TEXT,
        failure_reason TEXT,
        evidence_path TEXT
    );
    CREATE TABLE serp_results (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        snapshot_id TEXT NOT NULL,
        raw_url TEXT,
        canonical_url TEXT,
        hostname TEXT,
        title TEXT,
        snippet TEXT,
        display_order INTEGER,
        organic_position INTEGER,
        result_type TEXT,
        user_task TEXT,
        relevance TEXT,
        excluded_ambiguous INTEGER DEFAULT 0,
        FOREIGN KEY (snapshot_id) REFERENCES serp_snapshots(snapshot_id)
    );
    CREATE TABLE algorithm_events (
        event_id TEXT PRIMARY KEY,
        engine TEXT,
        event_name TEXT,
        announced_at TEXT,
        source_url TEXT,
        impact_notes TEXT
    );
    CREATE TABLE seo_experiments (
        experiment_id TEXT PRIMARY KEY,
        hypothesis TEXT,
        target_urls_json TEXT,
        start_date TEXT,
        end_date TEXT,
        status TEXT,
        outcome TEXT
    );
    CREATE TABLE keywords (
        keyword_id TEXT PRIMARY KEY,
        raw_keyword TEXT NOT NULL,
        normalized_keyword TEXT NOT NULL,
        source TEXT,
        market TEXT,
        language TEXT,
        device TEXT,
        intent TEXT,
        cluster_id TEXT,
        primary_url TEXT,
        page_type TEXT,
        priority TEXT,
        search_volume INTEGER,
        cpc REAL,
        kd REAL,
        impressions INTEGER,
        clicks INTEGER,
        position REAL
    );
    CREATE TABLE meta (
        key TEXT PRIMARY KEY,
        value TEXT
    );
    """)

    for b in brands:
        dr = b["deviceRule"]
        cur.execute("""
            INSERT INTO brands VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
        """, (
            b["id"], b["slug"], b["name"], int(b["promoGroup"]), int(b["nonPromotional"]),
            int(b["isPrimaryFeatured"]), b["foundingYear"], b["foundingYearRaw"], int(b["foundingYearConflict"]),
            b["summary"], b["researchAngle"], b["suggestedPath"], b["saleStatus"],
            b["routeClaimRaw"], b["regionClaimRaw"], dr["status"], dr["deviceBindLimit"],
            dr["onlineIpLimit"], int(dr["unlimitedClaim"]), int(b["hasClientSection"]),
            b["planCount"], b["multiplierClaimed"], b["verificationStatus"],
            b["sourceCollectedOn"], b["realTestStatus"],
        ))
        cur.execute("""
            INSERT INTO facts VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)
        """, (
            f"FACT-{b['id']}-DEVICE", b["id"], "device_rule", dr["rawText"], dr["status"],
            None, "project_owner_material", f"Sec13:{b['id']}", "2026-12-27", "2026-12-27",
            "EVID-DB-V411", "public_allowed", "approved_merchant_claim"
        ))

    for p in plans:
        cur.execute("""
            INSERT INTO plans VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
        """, (
            p["planId"], p["brandId"], p["name"], p["priceRaw"], p["quotaRaw"],
            p["quotaGb"], p["quotaPeriod"], p["quotaUnit"], int(p["hasQuotaConflict"]),
            int(p["hasPriceConflict"]), int(p["isCustom"]), int(p["isHistory"]),
            p["statusRaw"], p["multiplier"], p["resetRule"], p.get("conflictNote"),
        ))
        for br in p["branches"]:
            cur.execute("""
                INSERT INTO offers VALUES (?,?,?,?,?,?,?,?,?)
            """, (
                br["offerId"], p["planId"], br["currency"], br["amount"], br["cycle"],
                br["cycleMonths"], br["equivalentMonthly"], br["trueMonthly"], br["statusRaw"],
            ))
        if p["hasQuotaConflict"] or p["hasPriceConflict"]:
            cur.execute("""
                INSERT INTO fact_conflicts VALUES (?,?,?,?,?,?)
            """, (
                f"CONF-{p['planId']}", p["planId"],
                "quota" if p["hasQuotaConflict"] else "price",
                json.dumps({"priceRaw": p["priceRaw"], "quotaRaw": p["quotaRaw"]}, ensure_ascii=False),
                "frozen_pending_verification",
                p.get("conflictNote") or p["statusRaw"],
            ))

    for bid, aff in affiliates.items():
        cur.execute("""
            INSERT INTO affiliates VALUES (?,?,?,?,?,?,?)
        """, (
            bid, aff["registerUrl"], aff["sourceField"], aff["couponCode"],
            aff["couponNote"], int(aff["promoEnabled"]), aff["confirmedOn"],
        ))

    for c in clients:
        cur.execute("""
            INSERT INTO clients VALUES (?,?,?,?,?,?,?,?,?,?,?,?)
        """, (
            c["id"], c["slug"], c["name"],
            json.dumps(c["platforms"], ensure_ascii=False),
            json.dumps(c["cores"], ensure_ascii=False),
            json.dumps(c["formats"], ensure_ascii=False),
            c["maintenanceStatus"], c["officialRepo"], c["primaryQuestion"],
            c["aeoAnswer"], c["verificationStatus"], c["verifiedAt"],
        ))

    cur.execute("INSERT INTO meta VALUES (?, ?)", ("schema_version", "1.0.0"))
    cur.execute("INSERT INTO meta VALUES (?, ?)", ("imported_at", datetime.now(timezone.utc).strftime("%Y-%m-%d")))
    cur.execute("INSERT INTO meta VALUES (?, ?)", ("audit_summary", json.dumps(audit, ensure_ascii=False)))

    conn.commit()
    conn.close()


def main() -> int:
    parser = argparse.ArgumentParser(description="Import JiasuCe authorized datasets offline.")
    parser.add_argument("--source-dir", default=os.environ.get("JIASUCE_SOURCE_DIR", str(REPO_ROOT / "private" / "imports" / "source")))
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    src_dir = Path(args.source_dir)
    if not src_dir.exists():
        print(f"ERROR: source directory not found: {src_dir.name}", file=sys.stderr)
        return 1

    # Hash manifest for all expected attachments (filename only, no local paths!)
    expected_files = [
        ("brand_db", BRAND_DB_FILE, True),
        ("client_kb", CLIENT_KB_FILE, True),
        ("chart_style", CHART_STYLE_FILE, False),
        ("content_matrix", MATRIX_FILE, False),
        ("fusion_guide", FUSION_FILE, False),
        ("software_kb", SOFTWARE_KB_FILE, False),
        ("free_resource_kb", FREE_KB_FILE, False),
        ("ai_tools_kb", AI_KB_FILE, False),
        ("master_doc", MASTER_DOC_FILE, False),
    ]

    manifest_files = []
    for role, fname, required in expected_files:
        fp = src_dir / fname
        if fp.exists():
            manifest_files.append({
                "role": role,
                "fileName": fname,
                "status": "PRESENT",
                "sizeBytes": fp.stat().st_size,
                "sha256": sha256_file(fp),
                "required": required,
            })
        else:
            manifest_files.append({
                "role": role,
                "fileName": fname,
                "status": "MISSING",
                "sizeBytes": None,
                "sha256": None,
                "required": required,
            })

    missing_items = [
        {"role": "purple_homepage_screenshot", "description": "用户确认的紫色加速测完整首页视觉图", "status": "MISSING", "impact": "按指令第06/07/08节文字规范忠实实现，标记待真人视觉核对"},
        {"role": "external_keyword_engine", "description": "独立通用关键词词库引擎", "status": "MISSING", "impact": "内置本地关键词导入/去重/聚类/50000行压测引擎"},
        {"role": "authorized_old_site_body", "description": "授权旧站正文", "status": "MISSING", "impact": "CROSS_SITE_AUDIT = NOT_RUN"},
        {"role": "gsc_bing_export", "description": "GSC / Bing 真实站长查询导出数据", "status": "MISSING", "impact": "真实搜索量/曝光/点击保持 null"},
    ]

    brands, plans, affiliates, audit = parse_brand_db(src_dir / BRAND_DB_FILE)
    clients = parse_clients_kb(src_dir / CLIENT_KB_FILE)

    research_summary = {
        "generatedDate": "2026-12-27",
        "dataSourceVersion": "V4.1.1 (project_owner verified)",
        "monthlyEligibility": audit["monthlyEligibility"],
        "deviceLimitSurvey": audit["deviceLimitSurvey"],
        "clientCompatibility": {
            "totalClients": len(clients),
            "flagshipClients": sum(1 for c in clients if c["isFlagship"]),
            "byPlatform": dict(Counter(p for c in clients for p in c["platforms"])),
            "byStatus": dict(Counter(c["maintenanceStatus"] for c in clients)),
            "brandsWithClientSection": sum(1 for b in brands if b["hasClientSection"]),
            "brandsTotal": len(brands),
        },
        "speedtest": {
            "status": "BLOCKED",
            "reason": "未取得自有或明确授权的网络性能测试环境，严禁执行未经许可的测速或伪造实测数据。",
            "validExecutions": 0,
            "successRate": None,
        },
        "auditBaselineComparison": {
            "brands": {"expected": 79, "actual": audit["brandCount"]},
            "promoBrands": {"expected": 34, "actual": audit["promoBrandCount"]},
            "planRecordsNote": {
                "expectedTextCount": 574,
                "section05AUniquePlanIds": audit["planCountSection05A"],
                "section13TableRows": audit["planCountSection13TableRows"],
                "note": "Section 05A 去重后共 560 个唯一套餐 ID；差异在 DATA-AUDIT.md 中如实记录，以本地复算为准。",
            },
            "plansWithBranches": {"expected": 544, "actual": audit["plansWithBranches"]},
            "totalQuoteBranches": {"expected": 716, "actual": audit["totalQuoteBranches"]},
        },
    }

    print(json.dumps(research_summary["auditBaselineComparison"], ensure_ascii=False, indent=2))
    print("Monthly Eligibility:", json.dumps(audit["monthlyEligibility"], ensure_ascii=False, indent=2))
    print("Device Limits:", json.dumps(audit["deviceLimitSurvey"]["breakdown"], ensure_ascii=False, indent=2))
    print(f"Clients parsed: {len(clients)}")

    if args.dry_run:
        print("DRY RUN complete. No files written.")
        return 0

    out_data = REPO_ROOT / "src" / "data" / "approved"
    out_data.mkdir(parents=True, exist_ok=True)
    (out_data / "brands.json").write_text(json.dumps(brands, ensure_ascii=False, indent=2), encoding="utf-8")
    (out_data / "plans.json").write_text(json.dumps(plans, ensure_ascii=False, indent=2), encoding="utf-8")
    (out_data / "affiliates.json").write_text(json.dumps(affiliates, ensure_ascii=False, indent=2), encoding="utf-8")
    (out_data / "clients.json").write_text(json.dumps(clients, ensure_ascii=False, indent=2), encoding="utf-8")
    (out_data / "research-summary.json").write_text(json.dumps(research_summary, ensure_ascii=False, indent=2), encoding="utf-8")

    priv_imports = REPO_ROOT / "private" / "imports"
    priv_reports = REPO_ROOT / "private" / "reports"
    priv_imports.mkdir(parents=True, exist_ok=True)
    priv_reports.mkdir(parents=True, exist_ok=True)

    (priv_imports / "raw-manifest.json").write_text(json.dumps({
        "generatedOn": "2026-12-28",
        "files": manifest_files,
        "missingItems": missing_items,
    }, ensure_ascii=False, indent=2), encoding="utf-8")

    (priv_reports / "DATA-AUDIT.json").write_text(json.dumps({
        "audit": audit,
        "clientsCount": len(clients),
        "missingItems": missing_items,
    }, ensure_ascii=False, indent=2), encoding="utf-8")

    init_sqlite(REPO_ROOT / "private" / "databases" / "jiasuce.sqlite", brands, plans, affiliates, clients, audit)
    print("Import complete. Wrote approved JSON datasets and private SQLite DB.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

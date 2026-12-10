#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""从代理商商城抓取产品与价格，生成 products.json。

数据源：云喜互联的 ResellerClub SuperSite 2 店面（客户可见价）。
输出：products.json（供官网前端读取）
"""
import json
import re
import sys
import time
import urllib.request
from datetime import datetime, timezone

BASE = "https://yx.supersite2.china.myorderbox.com"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"

PAGES = {
    "hosting": "/reseller-hosting.php",
    "ssl": "/digital-certificate",
    "servers": "/dedicated-servers.php",
    "email": "/business-email",
    "backup": "/acronis-backup",
}


def fetch(path, timeout=60, retries=3):
    import http.client
    last = ""
    for i in range(retries):
        try:
            req = urllib.request.Request(BASE + path, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return r.read().decode("utf-8", "ignore")
        except http.client.IncompleteRead as e:
            partial = e.partial.decode("utf-8", "ignore")
            if len(partial) > 20000:
                return partial  # 表格已完整解析，尾部截断可容忍
            last = f"IncompleteRead {len(partial)}B"
        except Exception as e:
            last = str(e)
        time.sleep(2)
    raise RuntimeError(last)


def clean(html):
    txt = re.sub(r"<[^>]+>", " ", html)
    txt = txt.replace("&nbsp;", " ").replace("&amp;", "&").replace("&#165;", "¥")
    return re.sub(r"\s+", " ", txt).strip()


PRICE_RE = re.compile(r"¥\s*([\d,]+(?:\.\d{1,2})?)")


def num(s):
    return float(s.replace(",", ""))


# ---------- 域名价格表 ----------
def parse_domains(html):
    domains = []
    for row in re.findall(r"<tr[^>]*>(.*?)</tr>", html, re.S):
        cells = [clean(c) for c in re.findall(r"<t[dh][^>]*>(.*?)</t[dh]>", row, re.S)]
        if len(cells) < 2:
            continue
        tld = cells[0].strip().lower()
        if not re.fullmatch(r"\.[a-z0-9\-\.]{2,20}", tld):
            continue
        prices = []
        for c in cells[1:]:
            m = PRICE_RE.search(c)
            prices.append(num(m.group(1)) if m else None)
        while len(prices) < 5:
            prices.append(None)
        domains.append(
            {
                "tld": tld,
                "y1": prices[0],
                "y2": prices[1],
                "y3": prices[2],
                "y5": prices[3],
                "y10": prices[4],
            }
        )
    # 去重
    seen, out = set(), []
    for d in domains:
        if d["tld"] in seen:
            continue
        seen.add(d["tld"])
        out.append(d)
    return out


# ---------- 通用套餐卡片 ----------
def parse_plans(html):
    plans = []
    for block in re.split(r'<li[^>]*class="[^"]*p-name[^"]*"', html)[1:]:
        chunk = block[:6000]
        title = ""
        m = re.search(r'class="pl-title"[^>]*>(.*?)</span>', chunk, re.S)
        if m:
            title = clean(m.group(1))
        if not title:
            m = re.search(r'class="p-name"[^>]*>(.*?)</li>', chunk, re.S)
            title = clean(m.group(1)) if m else ""
        price = None
        dur = ""
        m = re.search(r'class="p-pricing"[^>]*>(.*?)</li>', chunk, re.S)
        if m:
            seg = clean(m.group(1))
            pm = PRICE_RE.search(seg)
            price = num(pm.group(1)) if pm else None
            dm = re.search(r"(/\s*\S+)$", seg)
            dur = dm.group(1) if dm else ""
        feats = [clean(f) for f in re.findall(r'class="p-feat"[^>]*>(.*?)</li>', chunk, re.S)]
        feats = [f for f in feats if f]
        if title or price:
            plans.append({"name": title, "price": price, "unit": dur, "features": feats[:8]})
    return plans


# ---------- SSL 套餐 ----------
def parse_ssl(html):
    out = []
    for chunk in re.split(r'<div class="plan-block', html)[1:]:
        chunk = chunk[:4000]
        m = re.search(r"<h2[^>]*>(.*?)</h2>", chunk, re.S)
        name = clean(re.sub(r'<span class="plans-new-tag".*?</span>', "", m.group(1))) if m else ""
        pm = re.search(r'<div class="price">(.*?)</div>', chunk, re.S)
        price, unit = None, ""
        if pm:
            seg = clean(pm.group(1))
            q = PRICE_RE.search(seg)
            price = num(q.group(1)) if q else None
            um = re.search(r"(/\s*\S+)$", seg)
            unit = um.group(1) if um else ""
        feats = [clean(f) for f in re.findall(r'<li>(.*?)</li>', chunk, re.S)][:8]
        if name and price:
            out.append({"name": name, "price": price, "unit": unit, "features": feats})
    return out


# ---------- 独立服务器 ----------
def parse_servers(html):
    out = []
    for m in re.finditer(r'class="price-value">([\d,]+(?:\.\d{1,2})?)', html):
        price = num(m.group(1))
        out.append({"name": "独立服务器（起价）", "price": price, "unit": "/mo", "features": []})
    return out


# ---------- 企业邮箱起价 ----------
def parse_email(html):
    out = []
    for m in re.finditer(r'仅需</span><sup>\s*¥\s*</sup><span>([\d.,]+)</span>\s*(/\S+)', html):
        out.append({"name": "企业邮箱 Lite", "price": num(m.group(1)), "unit": clean(m.group(2)), "features": []})
    if not out:
        m = re.search(r"仅需[^¥]{0,40}¥[^0-9]{0,10}([\d.,]+)", html)
        if m:
            out.append({"name": "企业邮箱 Lite", "price": num(m.group(1)), "unit": "/账号/月", "features": []})
    return out


# ---------- 主机多周期价格 ----------
def parse_terms(html):
    terms = {}
    for m in re.finditer(r"(\d+)\s*(年份|年|月份|月)\s*@\s*¥\s*([\d,]+(?:\.\d{1,2})?)/月", html):
        key = f"{m.group(1)}{'年' if '年' in m.group(2) else '月'}"
        terms.setdefault(key, num(m.group(3)))
    return terms


def load_prev(path):
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return {}


def merge(prev, new):
    """按品类合并：新数据可用则替换，否则保留旧数据，避免坏数据覆盖。"""
    out = dict(new)
    for k in ("domains", "hosting", "ssl", "servers", "email", "backup"):
        newv = new.get(k) or []
        oldv = prev.get(k) or []
        ok = len(newv) > 0
        if ok and k in ("hosting", "ssl", "servers", "email", "backup"):
            ok = all(it.get("price") is not None for it in newv)
        if ok and k == "domains":
            ok = len(newv) >= 200
        if not ok and oldv:
            out[k] = oldv
    if prev.get("hosting_terms") and not new.get("hosting_terms"):
        out["hosting_terms"] = prev["hosting_terms"]
    return out


def main():
    out_path = sys.argv[1] if len(sys.argv) > 1 else "products.json"
    prev = load_prev(out_path)
    data = {
        "synced_at": datetime.now(timezone.utc).astimezone().isoformat(timespec="seconds"),
        "source": BASE,
        "currency": "CNY",
    }

    html = fetch("/domain-registration/domain-registration-price.php", timeout=60)
    data["domains"] = parse_domains(html)

    for key, path in PAGES.items():
        try:
            page = fetch(path)
            if key == "ssl":
                plans = parse_ssl(page)
            elif key == "servers":
                plans = parse_servers(page)
            elif key == "email":
                plans = parse_email(page)
            else:
                plans = parse_plans(page)
            if plans:
                data[key] = plans
            if key == "hosting":
                terms = parse_terms(page)
                if terms:
                    data["hosting_terms"] = terms
        except Exception as e:  # 单页失败不影响整体
            data.setdefault("errors", []).append(f"{key}: {e}")

    data = merge(prev, data)

    # 兜底校验：合并后仍无有效域名价格则视为失败，保留原文件
    good = [d for d in data.get("domains", []) if d.get("y1")]
    if len(good) < 100:
        print(f"校验失败：有效域名价格仅 {len(good)} 条，未写入")
        sys.exit(2)
    data["domains"] = good

    out = out_path
    with open(out, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)

    summary = {k: (len(v) if isinstance(v, list) else v) for k, v in data.items() if k != "domains"}
    print(f"域后缀 {len(data['domains'])} 个 |", json.dumps(summary, ensure_ascii=False))


if __name__ == "__main__":
    main()
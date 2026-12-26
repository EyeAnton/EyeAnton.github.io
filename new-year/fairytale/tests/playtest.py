"""Тест на проходимость лендинга сказки: N «игроков» × сети × телефоны.

Запуск:  python tests/playtest.py [--url URL] [--repeat 1] [--par 5] [--out DIR]
Никуда не пишет: Umami / пиксель VK / мессенджеры блокируются (попытки только считаются).
"""
import argparse, asyncio, json, os, random, re, time
from pathlib import Path
from playwright.async_api import async_playwright

URL = "https://eyeanton.github.io/new-year/fairytale/?utm_source=qa"
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
NETS = {  # down/up в байтах/с, latency мс
    "wifi": None,
    "4g": (9_000_000 / 8, 3_000_000 / 8, 60),
    "3g": (1_600_000 / 8, 750_000 / 8, 300),
    "bad3g": (400_000 / 8, 200_000 / 8, 800),
}
VK_UA = " VKAndroidApp/8.80-15000 (Android 13; SDK 33; arm64-v8a; ru)"
DEVICES = ["Pixel 7", "iPhone 13"]
PERSONAS = ["impatient", "quick_order", "price", "video", "book"]
BLOCK = re.compile(r"umami\.is|vk\.com/rtrg|top-fwz1\.mail\.ru|top\.mail\.ru|vk-pixel|mc\.yandex")
LOCAL = None
EXTERNAL = re.compile(r"^(https?://)?(t\.me|wa\.me|api\.whatsapp|vk\.me|vk\.com/write|mailto:)")

JS_ORDER_VISIBLE = """() => {
  const els=[...document.querySelectorAll('a,button')].filter(e=>/заказ|хочу/i.test(e.textContent||''));
  return els.some(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);
    return r.width>0&&r.height>0&&r.top<innerHeight&&r.bottom>0&&s.visibility!=='hidden'&&s.display!=='none'&&+s.opacity>0.1});}"""
JS_PRICE_VISIBLE = """() => {
  const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
  while(n=w.nextNode()){if(!/\\d\\s?\\d{3}\\s?₽|₽/.test(n.textContent))continue;
    const p=n.parentElement;if(!p)continue;const r=p.getBoundingClientRect(),s=getComputedStyle(p);
    if(r.height>0&&r.top<innerHeight&&r.bottom>0&&s.visibility!=='hidden'&&s.display!=='none')return true}return false}"""


async def run_one(pw_browser, pw, idx, persona, net, device, url, outdir):
    ctx = await pw_browser.new_context(**{**pw.devices[device],
        "user_agent": pw.devices[device]["user_agent"] + VK_UA, "locale": "ru-RU"})
    page = await ctx.new_page()
    r = {"id": idx, "persona": persona, "net": net, "device": device, "steps": [], "blocked_tracking": 0,
         "external_links": [], "bytes": 0, "errors": []}
    async def route(rt):
        u = rt.request.url
        if BLOCK.search(u):
            if "umami.is" in u and "t_umami" not in r: r["t_umami"] = round(time.time() - t0, 1)
            r["blocked_tracking"] += 1; return await rt.abort()
        if EXTERNAL.search(u):
            r["external_links"].append(u); return await rt.abort()
        if LOCAL and u.startswith("https://eyeanton.github.io/new-year/fairytale/"):
            rel = u.split("eyeanton.github.io/", 1)[1].split("?")[0].split("#")[0]
            p = LOCAL / rel
            if p.is_dir(): p = p / "index.html"
            if p.is_file(): return await rt.fulfill(path=str(p))
        await rt.continue_()
    await ctx.route("**/*", route)
    page.on("response", lambda resp: r.__setitem__("bytes", r["bytes"] + int(resp.headers.get("content-length") or 0)))
    page.on("pageerror", lambda e: r["errors"].append(str(e)[:200]))
    cdp = await ctx.new_cdp_session(page)
    await cdp.send("Network.enable")
    if NETS[net]:
        d, u, lat = NETS[net]
        await cdp.send("Network.emulateNetworkConditions", {"offline": False, "latency": lat,
            "downloadThroughput": d, "uploadThroughput": u})
    t0 = time.time()  # переопределяется ниже, route читает через замыкание
    el =lambda: round(time.time() - t0, 1)
    def step(s): r["steps"].append(f"{el()}s {s}")
    try:
        await page.goto(url, wait_until="commit", timeout=60000)
        await page.wait_for_selector("h1", timeout=45000); r["t_h1"] = el(); step("видно заголовок")
        try:
            await page.wait_for_load_state("load", timeout=60000); r["t_load"] = el()
        except Exception:
            r["t_load"] = None; step("страница не догрузилась за 60 с")
        r["order_on_first_screen"] = await page.evaluate(JS_ORDER_VISIBLE)
        r["price_on_first_screen"] = await page.evaluate(JS_PRICE_VISIBLE)
        await page.screenshot(path=str(outdir / f"{idx:02d}_{persona}_{net}_first.png"))

        async def scroll_until(js, limit=20):
            for i in range(limit + 1):
                if await page.evaluate(js): return i
                await page.mouse.wheel(0, 700); await page.wait_for_timeout(random.randint(500, 1200))
            return None

        if persona == "impatient":
            wait = random.choice([3, 6, 10]); await page.wait_for_timeout(wait * 1000)
            r["saw_order"] = await page.evaluate(JS_ORDER_VISIBLE); r["result"] = f"ушёл через {wait} с"
        elif persona in ("quick_order", "price"):
            js = JS_ORDER_VISIBLE if persona == "quick_order" else JS_PRICE_VISIBLE
            sw = await scroll_until(js); r["swipes_to_goal"] = sw; r["t_goal"] = el() if sw is not None else None
            step(f"цель видна после {sw} свайпов" if sw is not None else "цель не найдена за 20 свайпов")
            if persona == "quick_order" and sw is not None:
                btn = page.locator("a,button", has_text=re.compile("заказ|хочу", re.I)).filter(visible=True).first
                await btn.click(timeout=5000); await page.wait_for_timeout(1500)
                links = await page.eval_on_selector_all("dialog[open] a, [role=dialog] a, .order-dialog a",
                    "els=>els.filter(e=>e.offsetParent).map(e=>e.href)")
                r["contact_links"] = links; step(f"окно заказа, ссылок контакта: {len(links)}")
                if links:
                    await page.locator("dialog[open] a, [role=dialog] a").filter(visible=True).first.click(timeout=5000)
                    await page.wait_for_timeout(800); r["result"] = "дошёл до контакта"
                else:
                    r["result"] = "окно без контактов"
            else:
                r["result"] = "увидел цену" if sw is not None else "не нашёл"
            await page.screenshot(path=str(outdir / f"{idx:02d}_{persona}_{net}_goal.png"))
        elif persona == "video":
            s = page.locator("[data-sample=video]").first
            await s.scroll_into_view_if_needed(timeout=10000); await s.click(timeout=10000); step("нажал пример видео")
            t1 = time.time(); started = None
            for _ in range(60):
                st = await page.evaluate("()=>{const v=[...document.querySelectorAll('video')].filter(v=>v.offsetParent&&v.getBoundingClientRect().width>200)[0];return v?{t:v.currentTime,d:v.duration||0,rs:v.readyState}:null}")
                if st and st["t"] > 0.3 and started is None:
                    started = round(time.time() - t1, 1); step(f"видео пошло через {started} с")
                if st and started is not None and time.time() - t1 > started + 20: break
                await page.wait_for_timeout(500)
            r["video_start_s"] = started; r["video_progress"] = st
            r["result"] = "видео не запустилось за 30 с" if started is None else f"видео стартовало за {started} с"
            await page.screenshot(path=str(outdir / f"{idx:02d}_{persona}_{net}_goal.png"))
        elif persona == "book":
            s = page.locator("[data-sample=book]").first
            await s.scroll_into_view_if_needed(timeout=10000); await s.click(timeout=10000); step("открыл книгу")
            await page.wait_for_timeout(3000)
            flips = 0; t1 = time.time()
            while time.time() - t1 < 30:
                vw = page.viewport_size["width"]; vh = page.viewport_size["height"]
                await page.mouse.move(vw * 0.85, vh * 0.5); await page.mouse.down()
                await page.mouse.move(vw * 0.15, vh * 0.5, steps=8); await page.mouse.up()
                nxt = page.locator("button[aria-label*='лед' i], button:has-text('›'), .next").filter(visible=True)
                if await nxt.count(): await nxt.first.click(timeout=3000)
                flips += 1; await page.wait_for_timeout(1500)
            r["flip_attempts_30s"] = flips
            r["book_text"] = (await page.evaluate("()=>{const m=document.body.innerText.match(/\\b(\\d{1,2})\\s*\\/\\s*(\\d{1,2})\\b/);return m?m[0]:null}"))
            r["result"] = f"листал 30 с, счётчик: {r['book_text']}"
            await page.screenshot(path=str(outdir / f"{idx:02d}_{persona}_{net}_goal.png"))
    except Exception as e:
        r["result"] = r.get("result") or f"сбой: {str(e).splitlines()[0][:150]}"
        try: await page.screenshot(path=str(outdir / f"{idx:02d}_{persona}_{net}_fail.png"))
        except Exception: pass
    r["t_total"] = el()
    await ctx.close()
    print(f"[{idx:02d}] {persona:11s} {net:6s} {device:9s} → {r.get('result')}", flush=True)
    return r


async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--url", default=URL); ap.add_argument("--repeat", type=int, default=1)
    ap.add_argument("--par", type=int, default=5); ap.add_argument("--out", default="tests/playtest_out")
    ap.add_argument("--local", help="корень репо portfolio: подменить файлы сайта локальными на боевом адресе")
    a = ap.parse_args()
    global LOCAL
    LOCAL = Path(a.local) if a.local else None
    out = Path(a.out); out.mkdir(parents=True, exist_ok=True)
    jobs = []
    for rep in range(a.repeat):
        for p in PERSONAS:
            for n in NETS:
                jobs.append((p, n, DEVICES[(len(jobs)) % 2]))
    sem = asyncio.Semaphore(a.par)
    async with async_playwright() as pw:
        br = await pw.chromium.launch(executable_path=CHROME, headless=True)
        async def go(i, j):
            async with sem: return await run_one(br, pw, i, *j, a.url, out)
        res = await asyncio.gather(*(go(i + 1, j) for i, j in enumerate(jobs)))
        await br.close()
    (out / "results.json").write_text(json.dumps(res, ensure_ascii=False, indent=1), encoding="utf-8")
    print("saved", out / "results.json")

asyncio.run(main())

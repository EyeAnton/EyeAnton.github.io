/* Specific holiday funnel. Umami website ID is public analytics configuration, not an API credential. */
(() => {
  "use strict";
  const domain = "eyeanton.github.io", origin = "https://" + domain;
  const endpoint = "https://gateway.umami.is/api/send";
  const website = "c7016449-23fb-422e-8d42-2d091fd1db03";
  const paths = new Map([
    ["/new-year/", "catalog"], ["/new-year/index.html", "catalog"],
    ["/new-year/en/", "catalog"], ["/new-year/en/index.html", "catalog"],
    ["/new-year/free/", "free"], ["/new-year/free/index.html", "free"],
  ]);
  const tags = new Map([
    ["utm_source", ["email", "partner_email", "newsletter", "direct", "telegram", "whatsapp", "instagram", "facebook", "linkedin", "vk", "partner", "qr", "qa"]],
    ["utm_medium", ["email", "social", "message", "referral", "qr", "test"]],
    ["utm_campaign", ["eyeframe_holiday_2026", "eyeframe_newyear_2026", "new_year_2026"]],
    ["utm_content", ["ru", "en", "fairy_tale", "catalog", "free"]],
  ]);
  const loc = new URL(window.location.href);
  const page = paths.get(loc.pathname);
  const optedOut = () => {
    if (navigator.globalPrivacyControl === true ||
      [navigator.doNotTrack, navigator.msDoNotTrack, window.doNotTrack].some(value => value === true || value === 1 || value === "1" || value === "yes")) return true;
    try { return localStorage.getItem("umami.disabled") !== null; } catch { return false; }
  };
  if (loc.origin !== origin || !page || loc.searchParams.has("edit") || optedOut() || window.eyeFrameHolidayMetrics) return;
  const safeTags = new URLSearchParams();
  for (const [key, allowed] of tags) {
    const values = loc.searchParams.getAll(key);
    if (values.length === 1 && allowed.includes(values[0])) safeTags.set(key, values[0]);
  }
  const canonicalPath = page === "free" ? "/new-year/free/" : (
    loc.pathname.startsWith("/new-year/en/") ? "/new-year/en/" : "/new-year/");
  const clean = new URL(canonicalPath, origin);
  clean.search = safeTags.toString();
  const title = page === "free" ? "EyeFrame Holiday Free" : "EyeFrame Holiday Catalog";
  const lang = () => {
    const label = (document.documentElement.lang || (canonicalPath === "/new-year/en/" ? "en" : "ru")).toLowerCase();
    return ["en", "ka", "hy", "ru"].includes(label) ? label : "ru";
  };
  const fire = name => {
    if (optedOut()) return;
    const payload = { website, hostname: domain, url: clean.href, title, language: lang(), referrer: "" };
    if (name) payload.name = name;
    fetch(endpoint, {
      method: "POST", credentials: "omit", referrerPolicy: "no-referrer", keepalive: true,
      headers: { "Content-Type": "application/json", "x-umami-website-id": website, "x-umami-hostname": domain },
      body: JSON.stringify({ type: "event", payload }),
    }).catch(() => {});
  };
  let freeCount = 0, lastDownloaded = 0, landed = false;
  const once = new Set();
  function landing() {
    if (landed || document.visibilityState === "hidden") return;
    landed = true;
    fire();
    fire(page === "free" ? "ny_free_visit" : "ny_catalog_visit");
  }
  window.eyeFrameHolidayMetrics = Object.freeze({
    freeRendered() {
      if (page !== "free") return;
      ++freeCount;
      fire("ny_free_render");
    },
  });
  function click(event) {
    if (!event.isTrusted || (event.type === "auxclick" && event.button !== 1)) return;
    const a = event.target?.closest?.("a[href]");
    if (!a) return;
    if (page === "free" && a.id === "download" && !a.hidden && freeCount > lastDownloaded && a.href.startsWith("blob:")) {
      lastDownloaded = freeCount;
      fire("ny_free_download_click");
    } else if (page === "catalog") {
      const n = a.id === "tg" ? "ny_order_telegram_click" : (a.id === "wa" ? "ny_order_whatsapp_click" : null);
      if (n && !once.has(n)) { once.add(n); fire(n); }
    }
  }
  if (page === "catalog" && safeTags.size) {
    for (const a of document.querySelectorAll(".hero a[href]")) {
      const href = new URL(a.href, origin);
      if (href.origin !== origin || href.pathname !== "/new-year/free/") continue;
      for (const [key, value] of safeTags) href.searchParams.set(key, value);
      a.href = href.href;
    }
  }
  if (page === "catalog") {
    for (const id of ["teaser", "story"]) {
      document.getElementById(id)?.addEventListener("playing", event => {
        if (!event.isTrusted || document.visibilityState === "hidden" || once.has(id)) return;
        once.add(id);
        fire(id === "teaser" ? "ny_teaser_play" : "ny_story_play");
      });
    }
  }
  document.addEventListener("click", click, { capture: true, passive: true });
  document.addEventListener("auxclick", click, { capture: true, passive: true });
  document.addEventListener("visibilitychange", landing);
  landing();
})();

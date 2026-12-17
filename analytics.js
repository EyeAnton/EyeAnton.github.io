/* Portfolio metrics only. Use the public Website ID from Umami, never an API credential. */
(() => {
  "use strict";

  const WEBSITE_ID = "c7016449-23fb-422e-8d42-2d091fd1db03"; // Public portfolio Website ID.
  const DOMAIN = "eyeanton.github.io";
  const TRACKER = "https://cloud.umami.is/script.js";
  const INGEST = "https://gateway.umami.is";
  const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
  const TITLES = new Map([
    ["/", "Portfolio"],
    ["/index.html", "Portfolio"],
    ["/projects.html", "Portfolio projects"],
    ["/project.html", "Portfolio project"],
    ["/contact.html", "Portfolio contact"],
  ]);
  const CAMPAIGN = new Map([
    ["utm_source", ["agency_outreach"]],
    ["utm_medium", ["email", "intake"]],
    ["utm_campaign", ["creative_2026_12", "creative_2026_12_w2"]],
    ["utm_content", ["a", "b"]],
  ]);
  const EVENTS = new Set(["contact_telegram", "contact_email"]);

  function privacyPreference() {
    return navigator.globalPrivacyControl === true ||
      [navigator.doNotTrack, window.doNotTrack, navigator.msDoNotTrack]
        .some(value => value === "1" || value === 1 || value === "yes");
  }

  function currentPage() {
    const url = new URL(window.location.href);
    if (url.origin !== `https://${DOMAIN}` || !TITLES.has(url.pathname) ||
        url.searchParams.has("edit") || privacyPreference()) return null;

    const clean = new URL(url.pathname === "/index.html" ? "/" : url.pathname, url.origin);
    for (const [key, allowed] of CAMPAIGN) {
      const values = url.searchParams.getAll(key);
      if (values.length === 1 && allowed.includes(values[0])) clean.searchParams.set(key, values[0]);
    }
    return { url: clean.toString(), title: TITLES.get(url.pathname) };
  }

  // Disabled by default. The project and contact URLs can include arbitrary text;
  // only the fixed, campaign-level query values above may leave the browser.
  if (!UUID.test(WEBSITE_ID) || !currentPage() || window.umami || window.portfolioBeforeAnalytics) return;

  window.portfolioBeforeAnalytics = (type, payload) => {
    const page = currentPage();
    if (!page || type !== "event" || !payload ||
        (payload.name != null && !EVENTS.has(payload.name))) return false;

    const safe = {
      website: WEBSITE_ID,
      hostname: DOMAIN,
      url: page.url,
      title: page.title,
      referrer: "",
    };
    if (payload.name) safe.name = payload.name;
    return safe;
  };

  const script = document.createElement("script");
  script.src = TRACKER;
  script.async = true;
  script.referrerPolicy = "no-referrer";
  script.dataset.websiteId = WEBSITE_ID;
  script.dataset.hostUrl = INGEST;
  script.dataset.domains = DOMAIN;
  script.dataset.autoTrack = "false";
  script.dataset.doNotTrack = "true";
  script.dataset.excludeHash = "true";
  script.dataset.fetchCredentials = "omit";
  script.dataset.beforeSend = "portfolioBeforeAnalytics";
  script.addEventListener("load", () => {
    window.umami?.track();
  }, { once: true });
  document.head.append(script);

  function trackContact(event) {
    if (!event.isTrusted || (event.type === "auxclick" && event.button !== 1)) return;
    const a = event.target?.closest?.("a[href]");
    if (!a || !window.umami) return;
    let url;
    try { url = new URL(a.href, window.location.href); } catch { return; }
    if (url.protocol === "mailto:") {
      window.umami.track("contact_email");
    } else if (url.protocol === "tg:" ||
      (url.protocol === "https:" && ["t.me", "telegram.me", "www.telegram.me"].includes(url.hostname))) {
      window.umami.track("contact_telegram");
    }
  }

  // Observe, but do not delay navigation or read click destinations into events.
  document.addEventListener("click", trackContact, { capture: true, passive: true });
  document.addEventListener("auxclick", trackContact, { capture: true, passive: true });
})();

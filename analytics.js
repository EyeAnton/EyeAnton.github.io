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
  // These case routes are counted in the portfolio property, not the fairytale property.
  // Explicit paths only: aliases resolve to the same canonical pageview, no new named events.
  const PAGEVIEW_ONLY = new Map([
    ["/game-lab/", "Game Lab"],
    ["/game-lab/workflow/", "Game Lab · AI Creative Technologist"],
    ["/game-lab/ai-art/", "Game Lab · AI Artist"],
    ["/game-lab/motion/", "Game Lab · Motion Designer"],
    ["/ad-lab/", "Ad Lab · Zooplus"],
  ]);
  for (const [route, title] of PAGEVIEW_ONLY) {
    TITLES.set(route, title);
    TITLES.set(route + "index.html", title);
  }
  const canonicalPath = path => path.endsWith("/index.html") ? path.slice(0, -"index.html".length) : path;
  const pageviewOnly = () => PAGEVIEW_ONLY.has(canonicalPath(window.location.pathname));
  const CAMPAIGN = new Map([
    ["utm_source", ["agency_outreach"]],
    ["utm_medium", ["email", "intake"]],
    ["utm_campaign", ["creative_2026_12", "creative_2026_12_w2"]],
    ["utm_content", ["a", "b"]],
  ]);
  // A warm outreach link carries a random, per-message code, not a visitor ID.
  // The private contact mapping lives outside this public repository. Accept only
  // the complete intended tuple; apply it only to contact-link landing pageviews.
  const OUTREACH_CAMPAIGN = /^(?:warm_newyear_20270102|qa_warm_20270102)$/;
  const OUTREACH_CONTENT = /^[a-f0-9]{16}_(?:portfolio|pricing)$/;
  function outreachParams(url) {
    const single = key => {
      const values = url.searchParams.getAll(key);
      return values.length === 1 ? values[0] : "";
    };
    const source = single("utm_source"), medium = single("utm_medium");
    const campaign = single("utm_campaign"), content = single("utm_content");
    const portfolio = ["/", "/index.html"].includes(url.pathname);
    // No pricing route currently approved/published; add its exact route here
    // once verified. Do not claim that any URL with a pricing suffix is priced.
    const target = portfolio && content.endsWith("_portfolio");
    if (!target || source !== "agency_outreach" || !["email", "telegram"].includes(medium) ||
        !OUTREACH_CAMPAIGN.test(campaign) || !OUTREACH_CONTENT.test(content) ||
        (campaign === "qa_warm_20270102" && content !== "0000000000000000_portfolio") ||
        (campaign === "warm_newyear_20270102" && content.startsWith("0000000000000000_"))) return null;
    return {utm_source:source, utm_medium:medium, utm_campaign:campaign, utm_content:content};
  }
  const BLOCKS = new Map([
    ["skills", "section_view_skills"],
    ["soft_skills", "section_view_soft_skills"],
    ["video", "section_view_video"],
    ["projects", "section_view_projects"],
    ["tools", "section_view_tools"],
    ["experience", "section_view_experience"],
    ["contact", "section_view_contact"],
  ]);
  const ACTIONS = new Map([
    ["video_brief", "video_brief_click"],
    ["video_gifts_case", "video_gifts_case_click"],
    ["video_novels_case", "video_novels_case_click"],
  ]);
  const VIDEO_TILES = new Map([
    ["anticafe", "video_tile_anticafe_click"],
    ["fairy", "video_tile_fairy_click"],
    ["santa", "video_tile_santa_click"],
    ["maiden", "video_tile_maiden_click"],
    ["sheep", "video_tile_sheep_click"],
  ]);
  const VIDEO_PLAY = "video_sample_play";
  const CONTACT = new Set(["contact_telegram", "contact_email"]);
  const HOME_EVENTS = new Set([...BLOCKS.values(), ...ACTIONS.values(), ...VIDEO_TILES.values(), VIDEO_PLAY]);

  function homePage() {
    return ["/", "/index.html"].includes(window.location.pathname);
  }

  function privacyPreference() {
    return navigator.globalPrivacyControl === true ||
      [navigator.doNotTrack, window.doNotTrack, navigator.msDoNotTrack]
        .some(value => value === "1" || value === 1 || value === "yes");
  }

  function currentPage(pageview = true) {
    const url = new URL(window.location.href);
    if (url.origin !== `https://${DOMAIN}` || !TITLES.has(url.pathname) ||
        url.searchParams.has("edit") || privacyPreference()) return null;

    const clean = new URL(canonicalPath(url.pathname), url.origin);
    const outreach = outreachParams(url);
    if (outreach && pageview) {
      for (const [key, value] of Object.entries(outreach)) clean.searchParams.set(key, value);
    } else if (!outreach) for (const [key, allowed] of CAMPAIGN) {
      const values = url.searchParams.getAll(key);
      if (values.length === 1 && allowed.includes(values[0])) clean.searchParams.set(key, values[0]);
    }
    return { url: clean.toString(), title: TITLES.get(url.pathname) };
  }

  // Disabled by default. The project and contact URLs can include arbitrary text;
  // only the fixed, campaign-level query values above may leave the browser.
  if (!UUID.test(WEBSITE_ID) || !currentPage() || window.umami || window.portfolioBeforeAnalytics) return;

  window.portfolioBeforeAnalytics = (type, payload) => {
    const page = currentPage(payload?.name == null);
    if (!page || type !== "event" || !payload ||
        (payload.name != null && (pageviewOnly() || (!CONTACT.has(payload.name) && !(homePage() && HOME_EVENTS.has(payload.name)))))) return false;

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
  // Deduplicate this bounded set per document, never using storage or a visitor identifier.
  const seen = new Set();
  const pending = new Set();
  function trackHomeOnce(name) {
    if (!homePage() || !currentPage() || seen.has(name)) return;
    seen.add(name);
    if (window.umami) window.umami.track(name);
    else pending.add(name);
  }
  script.addEventListener("load", () => {
    if (!window.umami) return;
    window.umami.track();
    for (const name of pending) window.umami.track(name);
    pending.clear();
  }, { once: true });
  document.head.append(script);

  function trackContact(event) {
    if (!event.isTrusted || (event.type === "auxclick" && event.button !== 1)) return;
    const a = event.target?.closest?.("a[href]");
    if (!a) return;
    const action = ACTIONS.get(a.dataset?.actionMetric) || VIDEO_TILES.get(a.dataset?.videoTile);
    if (action && a.closest?.("#generative-video")) trackHomeOnce(action);
    if (!window.umami) return;
    let url;
    try { url = new URL(a.href, window.location.href); } catch { return; }
    if (url.protocol === "mailto:") {
      window.umami.track("contact_email");
    } else if (url.protocol === "tg:" ||
      (url.protocol === "https:" && ["t.me", "telegram.me", "www.telegram.me"].includes(url.hostname))) {
      window.umami.track("contact_telegram");
    }
  }

  if (homePage()) {
    const poster = document.getElementById("generative-video-sample");
    poster?.addEventListener("playing", event => {
      if (event.isTrusted && document.visibilityState !== "hidden") trackHomeOnce(VIDEO_PLAY);
    });
    if (window.IntersectionObserver) {
      const headlines = [...document.querySelectorAll("[data-block-metric]")].filter(headline => BLOCKS.has(headline.dataset.blockMetric));
      const measured = new Set();
      const observer = new window.IntersectionObserver(entries => {
        if (document.visibilityState === "hidden") return;
        for (const entry of entries) {
          if (!entry.isIntersecting || entry.intersectionRatio < 0.5 || measured.has(entry.target)) continue;
          measured.add(entry.target);
          observer.unobserve(entry.target);
          trackHomeOnce(BLOCKS.get(entry.target.dataset.blockMetric));
        }
      }, { threshold: 0.5 });
      const observeVisibleHeadlines = () => {
        if (document.visibilityState === "hidden") return;
        for (const headline of headlines) if (!measured.has(headline)) observer.observe(headline);
      };
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "hidden") observer.disconnect();
        else observeVisibleHeadlines();
      });
      observeVisibleHeadlines();
    }
  }

  // Observe, but do not delay navigation or read click destinations into events.
  if (!pageviewOnly()) {
    document.addEventListener("click", trackContact, { capture: true, passive: true });
    document.addEventListener("auxclick", trackContact, { capture: true, passive: true });
  }
})();

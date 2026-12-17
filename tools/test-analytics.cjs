"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "..", "analytics.js"), "utf8");
const tracker = process.argv[2] && fs.readFileSync(process.argv[2], "utf8");
const testId = "d27fb332-057d-4a22-9099-251b3816c835"; // fixture only; never sent.
const campaign = "utm_source=agency_outreach&utm_medium=email&utm_campaign=creative_2026_12&utm_content=a";

function browser(url, { active = true, gpc = false, dnt = null, useTracker = false, defer = false } = {}) {
  const listeners = new Map();
  const load = new Map();
  const requests = [];
  const events = [];
  const scripts = [];
  const blocks = ["skills", "soft_skills", "video", "projects", "tools", "experience", "contact", "injected"].map(blockMetric => ({ dataset: { blockMetric } }));
  const observed = new Set();
  let observer;
  const sampleListeners = new Map();
  const document = {
    visibilityState: "visible",
    getElementById: id => id === "generative-video-sample" ? { addEventListener: (name, fn) => sampleListeners.set(name, fn) } : null,
    querySelectorAll: sel => sel === "[data-block-metric]" ? blocks : [],
    title: "Sensitive fixture title",
    referrer: "https://other.example/u/secret?email=x@example.test",
    readyState: "complete",
    currentScript: null,
    createElement: () => ({
      dataset: {},
      addEventListener: (event, fn) => load.set(event, fn),
      getAttribute(name) {
        return this.dataset[name.replace(/^data-/, "").replace(/-([a-z])/g, (_, c) => c.toUpperCase())] ?? null;
      },
    }),
    head: { append: script => scripts.push(script) },
    addEventListener: (event, fn) => listeners.set(event, fn),
  };
  const window = {
    document,
    IntersectionObserver: class {
      constructor(fn, opts) {
        assert.equal(opts.threshold, 0.5);
        observer = fn;
      }
      observe(node) { observed.add(node); }
      unobserve(node) { observed.delete(node); }
      disconnect() { observed.clear(); }
    },
    navigator: { language: "en", globalPrivacyControl: gpc, doNotTrack: dnt },
    location: new URL(url),
    screen: { width: 800, height: 600 },
    history: { pushState: () => {}, replaceState: () => {} },
    localStorage: { getItem: () => null },
    addEventListener: () => {},
  };
  window.top = window;
  const context = vm.createContext({
    window, document, navigator: window.navigator, URL, Set, Map, setTimeout, TextEncoder,
    fetch: async (url, options) => {
      requests.push({ url, body: JSON.parse(options.body), credentials: options.credentials });
      return { json: async () => ({ cache: "fixture" }), ok: true };
    },
  });
  const configuredId = /^  const WEBSITE_ID = "[^"]*";/m;
  assert.match(source, configuredId);
  vm.runInContext(source.replace(configuredId, `  const WEBSITE_ID = "${active ? testId : ""}";`), context);
  function start() {
    if (!scripts.length) return;
    if (useTracker) {
      assert.ok(tracker, "download the vendor script and pass its local filename");
      document.currentScript = scripts[0];
      vm.runInContext(tracker, context);
    } else {
      window.umami = { track: (event) => events.push(event) };
    }
    load.get("load")();
  }
  if (!defer) start();
  return {
    events, requests, scripts, window, start,
    policy: what => {
      document.visibilityState = what;
      listeners.get("visibilitychange")?.();
    },
    view: (block, ratio) => {
      const target = blocks.find(b => b.dataset.blockMetric === block);
      if (observed.has(target)) observer([{ target, isIntersecting: ratio > 0, intersectionRatio: ratio }]);
    },
    play: isTrusted => sampleListeners.get("playing")?.({ isTrusted }),
    click: (href, { type = "click", button = 0, isTrusted = true, actionMetric, videoTile, inSection = true } = {}) => listeners.get(type)?.({
      isTrusted, type, button, target: {
        closest: () => ({ href, dataset: { actionMetric, videoTile }, closest: sel => sel === "#generative-video" && inSection }),
      },
    }),
  };
}

(async () => {
  const root = "https://eyeanton.github.io/";
  for (const [url, opts] of [
    [root, { active: false }],
    [root, { gpc: true }],
    [root, { dnt: "1" }],
    [root + "?edit", {}],
    [root + "admin.html", {}],
    ["https://eyeanton.github.io.example.test/", {}],
    ["http://localhost:8000/", {}],
  ]) {
    const a = browser(url, opts);
    assert.equal(a.scripts.length, 0, `tracking must be off for ${url}/${JSON.stringify(opts)}`);
  }

  const p = `${root}project.html?id=Sensitive_project&email=x%40example.test&${campaign}#private`;
  const b = browser(p);
  assert.equal(b.scripts.length, 1);
  assert.equal(b.scripts[0].dataset.autoTrack, "false");
  assert.equal(b.scripts[0].referrerPolicy, "no-referrer");
  assert.deepEqual(b.events, [undefined]);
  let safe = b.window.portfolioBeforeAnalytics("event", {
    url: p, website: "wrong", referrer: "https://private.example/path", id: "x@example.test",
    data: { email: "x@example.test" }, title: "private",
  });
  assert.equal(safe.url, `${root}project.html?${campaign}`);
  assert.deepEqual(Object.keys(safe).sort(), ["hostname", "referrer", "title", "url", "website"]);
  assert.equal(safe.website, testId);
  assert.equal(safe.referrer, "");
  assert.equal(b.window.portfolioBeforeAnalytics("identify", { id: "a" }), false);
  assert.equal(b.window.portfolioBeforeAnalytics("event", { name: "different" }), false);
  b.click("mailto:sensitive@example.test?subject=Private");
  b.click("https://t.me/Sensitive_target?start=private");
  b.click("https://telegram.me/Sensitive_target", { type: "auxclick", button: 1 });
  b.click("https://t.me/Sensitive_target", { type: "auxclick", button: 2 });
  b.click("https://t.me/Sensitive_target", { isTrusted: false });
  b.click("https://t.me.example.test/Fake");
  b.click("https://www.behance.net/");
  assert.deepEqual(b.events, [undefined, "contact_email", "contact_telegram", "contact_telegram"]);

  const c = browser(root + "contact.html?utm_source=agency_outreach&utm_medium=intake&utm_campaign=creative_2026_12&utm_content=a&utm_content=b&client=private");
  safe = c.window.portfolioBeforeAnalytics("event", { name: "contact_telegram" });
  assert.equal(safe.url, root + "contact.html?utm_source=agency_outreach&utm_medium=intake&utm_campaign=creative_2026_12");
  assert.equal(safe.name, "contact_telegram");
  assert.equal(safe.data, undefined);

  for (const medium of ["email", "intake"]) {
    for (const variant of ["a", "b"]) {
      const wave2 = `utm_source=agency_outreach&utm_medium=${medium}&utm_campaign=creative_2026_12_w2&utm_content=${variant}`;
      const d = browser(root + "?" + wave2 + "&recipient=private#private");
      assert.equal(d.window.portfolioBeforeAnalytics("event", {}).url, root + "?" + wave2);
    }
  }
  const invalid = browser(root + "?utm_source=personal&utm_medium=unknown&utm_campaign=creative_2026_12_w3&utm_content=private");
  assert.equal(invalid.window.portfolioBeforeAnalytics("event", {}).url, root);

  const how = browser(root + "?utm_content=b&private=secret#private", { defer: true });
  how.view("video", 0.25);
  how.view("injected", 0.99);
  how.policy("hidden");
  how.view("projects", 0.9);
  how.play(true);
  how.policy("visible");
  how.view("skills", 0.5);
  how.view("soft_skills", 0.67);
  how.view("video", 0.5);
  how.view("video", 1);
  how.view("projects", 0.6);
  how.view("tools", 0.65);
  how.view("experience", 0.7);
  how.view("contact", 0.7);
  how.play(false);
  how.play(true);
  how.play(true);
  how.click("/contact.html?secret=example", { actionMetric: "video_brief", inSection: false });
  how.click("/contact.html?secret=example", { actionMetric: "video_brief", isTrusted: false });
  how.click("/contact.html?secret=example", { actionMetric: "video_brief" });
  how.click("/contact.html?secret=example", { actionMetric: "video_brief" });
  how.click("/project.html?id=private", { actionMetric: "video_novels_case", type: "auxclick", button: 1 });
  how.click("/project.html?id=private", { actionMetric: "video_gifts_case" });
  how.click("/project.html?id=private", { actionMetric: "video_private" });
  how.click("/assets/video/santa.mp4?another_private=123", { videoTile: "santa", isTrusted: false });
  how.click("/assets/video/santa.mp4?another_private=123", { videoTile: "santa" });
  how.click("/assets/video/santa.mp4", { videoTile: "santa" });
  how.click("/assets/video/private.mp4", { videoTile: "private" });
  how.click("/assets/video/sheep.mp4", { videoTile: "sheep", inSection: false });
  how.click("/assets/video/maiden.mp4", { videoTile: "maiden", type: "auxclick", button: 1 });
  how.start();
  assert.deepEqual(how.events, [
    undefined, "section_view_skills", "section_view_soft_skills", "section_view_video", "section_view_projects",
    "section_view_tools", "section_view_experience", "section_view_contact",
    "video_sample_play", "video_brief_click", "video_novels_case_click", "video_gifts_case_click",
    "video_tile_santa_click", "video_tile_maiden_click",
  ]);
  assert.equal(b.window.portfolioBeforeAnalytics("event", { name: "section_view_video" }), false);

  if (tracker) {
    const v = browser(p, { useTracker: true });
    await new Promise(resolve => setImmediate(resolve));
    v.click("mailto:x@example.test");
    v.click("https://t.me/Private_target");
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(v.requests.map(x => x.body.payload.name), [undefined, "contact_email", "contact_telegram"]);
    const landing = browser(root + "?private=secret&" + campaign + "#private", { useTracker: true });
    landing.view("video", 0.9);
    landing.click("/contact.html?private=secret", { actionMetric: "video_brief" });
    landing.click("/assets/video/sheep.mp4?private=secret", { videoTile: "sheep" });
    landing.play(true);
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(landing.requests.map(x => x.body.payload.name), [undefined, "section_view_video", "video_brief_click", "video_tile_sheep_click", "video_sample_play"]);
    for (const { body } of landing.requests) {
      assert.equal(body.payload.url, root + "?" + campaign);
      assert.equal(body.payload.data, undefined);
      assert.equal(body.payload.referrer, "");
    }
    for (const { url, body, credentials } of v.requests) {
      assert.equal(url, "https://gateway.umami.is/api/send");
      assert.equal(credentials, "omit");
      assert.equal(body.type, "event");
      assert.equal(body.payload.url, `${root}project.html?${campaign}`);
      assert.equal(body.payload.website, testId);
      assert.equal(body.payload.id, undefined);
      assert.equal(body.payload.data, undefined);
      assert.equal(body.payload.referrer, "");
    }
  }
  console.log(tracker ? "Analytics privacy, attribution and event payload verified (official tracker, offline transport)." : "Analytics privacy and event rules verified.");
})().catch(error => { console.error(error); process.exitCode = 1; });

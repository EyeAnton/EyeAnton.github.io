"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "..", "analytics.js"), "utf8");
const tracker = process.argv[2] && fs.readFileSync(process.argv[2], "utf8");
const testId = "d27fb332-057d-4a22-9099-251b3816c835"; // fixture only; never sent.
const campaign = "utm_source=agency_outreach&utm_medium=email&utm_campaign=creative_2026_12&utm_content=a";

function browser(url, { active = true, gpc = false, dnt = null, useTracker = false } = {}) {
  const listeners = new Map();
  const load = new Map();
  const requests = [];
  const events = [];
  const scripts = [];
  const document = {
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
  if (scripts.length) {
    if (useTracker) {
      assert.ok(tracker, "download the vendor script and pass its local filename");
      document.currentScript = scripts[0];
      vm.runInContext(tracker, context);
    } else {
      window.umami = { track: (event) => events.push(event) };
    }
    load.get("load")();
  }
  return {
    events, requests, scripts, window,
    click: (href, { type = "click", button = 0, isTrusted = true } = {}) => listeners.get(type)?.({
      isTrusted, type, button, target: { closest: () => ({ href }) },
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

  if (tracker) {
    const v = browser(p, { useTracker: true });
    await new Promise(resolve => setImmediate(resolve));
    v.click("mailto:x@example.test");
    v.click("https://t.me/Private_target");
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(v.requests.map(x => x.body.payload.name), [undefined, "contact_email", "contact_telegram"]);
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

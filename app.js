// Portfolio rendering.
// Content: site.json (texts RU/EN, home blocks order/visibility, profile: skills, stack, experience, contacts)
// and projects.json (projects). Both are edited in admin.html; the home page also has a visual editor there.
// project.cover: { shot: "path", pos: "center top" } | { gifts: [...] } | { glyph: "Text", tint: "#hex", sub: {ru, en} }
// project.links: page = section of this site, live = working site, code = public repo. visible: false hides it.
// project.home: true puts it into "Selected work" on the main page.
// project.page: [content blocks] — the project's own page project.html?id=<id> (cards link to it when not empty).
// project.head: { eyebrow, lead, accent (part of the title in gradient), ctas: [{label, href}], cloud: [images] } — its hero.
// Content block: { id, type (see BLOCK_HTML), visible, w: "half" (project pages), anchor, eyebrow/title/text (section head), items, ... };
// localized fields are {ru, en}. Custom home blocks are the same objects in site.json → blocks (they have a type).
// Pages: <body data-page="home|projects|project|contact">. admin.html and design-system.html have no data-page
// and only reuse cardHTML / coverHTML (after loadSite()).

let CATEGORIES = [];
let PROJECTS = [];
let SITE = null;
let PROFILE = { channels: [], skills: [], stack: [[], []], soft: { ru: [], en: [] }, experience: [], cv: {} };

// Strings come from site.json (applySite); only the plural helpers live in code.
const UI = {
  ru: {
    projects: (n) => `${n} ${plural(n, "проект", "проекта", "проектов")}`,
  },
  en: {
    projects: (n) => `${n} ${n === 1 ? "project" : "projects"}`,
  },
};

function applySite(site) {
  SITE = site;
  PROFILE = site.profile;
  const caseParams = new URLSearchParams(location.search);
  if (document.body.dataset.page === "project" && caseParams.get("id") === "emotions-club" && caseParams.get("from") === "game-lab") {
    const role = "AI-Creative-Technologist";
    PROFILE = { ...PROFILE, guestSessionKey: "gameLabGuest:emotions-club:" + role, cv: Object.fromEntries(
      ["ru", "en"].map(l => [l, "/game-lab/cv/Anton-Egorov-" + role + "-" + l.toUpperCase() + ".pdf"])
    ) };
  }
  for (const l of ["ru", "en"]) Object.assign(UI[l], site.text[l]);
}
// site.links["блок:ключ"] — where a button leads ("top:ключ" — header and footer): "#якорь" of the home page, a page or a URL.
// site.pages.<page> = false — the page is switched off: links to it go to its home anchor, the page itself redirects there.
// site.navHidden — header tabs taken off (keys nav.*).
const PAGE_ANCHOR = { projects: "#work", contact: "#contact" };
const offPage = (href) => {
  const m = /^(projects|contact)\.html$/.exec(href || "");
  return m && SITE?.pages?.[m[1]] === false ? PAGE_ANCHOR[m[1]] : null;
};
const linkHref = (v) => (v.startsWith("#") && PAGE !== "home" ? "./" + v : v);
function applyLinks() {
  document.querySelectorAll("a[data-i18n]").forEach((a) => {
    if (a.dataset.href0 == null) a.dataset.href0 = a.getAttribute("href") || "";
    const blk = a.closest("[data-block]")?.dataset.block || "top";
    const set = SITE?.links?.[`${blk}:${a.dataset.i18n}`];
    a.setAttribute("href", linkHref(set || offPage(a.dataset.href0) || a.dataset.href0));
    if (set) { // an outside address opens in a new tab, an anchor / page of the site — in this one
      if (/^https?:/.test(set)) { a.target = "_blank"; a.rel = "noopener"; } else a.removeAttribute("target");
    }
    if (a.closest(".top nav")) a.hidden = (SITE?.navHidden || []).includes(a.dataset.i18n);
  });
}
const loadSite = () => fetch("site.json", { cache: "no-cache" }).then((r) => r.json()).then(applySite);

const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch {} },
};

let lang = store.get("lang") || ((navigator.language || "ru").toLowerCase().startsWith("ru") ? "ru" : "en");
let filter = (location.hash.match(/^#cat=(\w+)/) || [])[1] || "all";

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const PAGE = document.body.dataset.page;

// Visual editor: the home / project page inside admin.html's iframe (?edit), driven by window.parent.siteEditor.
const EDITOR = (() => {
  if (!["home", "project"].includes(PAGE) || !new URLSearchParams(location.search).has("edit") || window.parent === window) return null;
  try { return window.parent.siteEditor || null; } catch { return null; }
})();

// AGENT — the third position of the RUS / ENG switch (or a #agent link): the page shows llms.txt instead of the layout
let agent = !EDITOR && !!PAGE && (location.hash === "#agent" || store.get("view") === "agent");
if (agent) lang = "en";

function plural(n, one, few, many) {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}
const num = (i) => String(i + 1).padStart(2, "0");

// picture cover settings from the admin (cover.fit / pos / zoom / bg / pad) → CSS variables on .cover;
// unset = the page default (style.css: catalog fills the frame, home fits the whole picture)
const COVER_FITS = ["contain", "cover", "fill", "none", "scale-down"];
function coverStyle(c) {
  const v = [];
  if (COVER_FITS.includes(c.fit)) v.push(`--fit:${c.fit}`);
  if (/^\d{1,3}% \d{1,3}%$/.test(c.pos || "")) v.push(`--pos:${c.pos}`);
  if (+c.zoom > 0 && +c.zoom !== 1) v.push(`--z:${+c.zoom}`);
  if (/^#[0-9a-f]{6}$/i.test(c.bg || "")) v.push(`--cbg:${c.bg}`);
  if (+c.pad > 0) v.push(`--pad:${+c.pad}px`);
  return v.length ? ` style="${v.join(";")}"` : "";
}

function coverHTML(p) {
  const c = p.cover;
  if (c.gifts) {
    return `<div class="cover gifts">${c.gifts.map((k) =>
      `<img src="assets/gifts/${k}.webp" alt="" loading="lazy">`).join("")}</div>`;
  }
  if (c.shot) {
    return `<div class="cover"${coverStyle(c)}><img class="shot" src="${esc(c.shot)}" alt="${esc(p.title[lang])}" loading="lazy"></div>`;
  }
  return `<div class="cover type" style="--tint:${c.tint}">
    <span class="glyph">${esc(c.glyph || "")}</span>
    ${c.sub ? `<span class="glyph-sub">${esc(c.sub[lang])}</span>` : ""}
  </div>`;
}

function badgeHTML(p) {
  const t = UI[lang];
  return p.links.live
    ? `<span class="badge live">${esc(t.online)}</span>`
    : p.private ? `<span class="badge">${esc(t.private)}</span>` : "";
}

// a section of this site (links.page) wins; otherwise the project's own page, once it has blocks
const pageURL = (p) => p.links.page || (p.page?.length ? `project.html?id=${encodeURIComponent(p.id)}` : "");

function linksHTML(p, onOwnPage) {
  const t = UI[lang];
  const page = onOwnPage ? "" : pageURL(p);
  return [
    page && `<a class="btn" href="${esc(page)}">${esc(t.page)} →</a>`,
    p.links.live && `<a class="btn" href="${p.links.live}" target="_blank" rel="noopener">${esc(t.live)} ↗</a>`,
    PROFILE.showCode && p.links.code && `<a class="btn ghost" href="${p.links.code}" target="_blank" rel="noopener">${esc(t.code)}</a>`,
    PROFILE.showCode && p.links.code2 && `<a class="btn ghost" href="${p.links.code2}" target="_blank" rel="noopener">${esc(t.code2)}</a>`,
  ].filter(Boolean).join("");
}

// the whole card leads to the case page, not only its button (setupCardLinks)
const hrefAttr = (p) => (pageURL(p) && !EDITOR ? ` data-href="${esc(pageURL(p))}"` : "");
function setupCardLinks() {
  document.addEventListener("click", (e) => {
    const card = e.target.closest("[data-href]");
    if (!card || e.target.closest("a, button, input, label, [data-tip]") || getSelection().toString()) return;
    if (e.ctrlKey || e.metaKey || e.button === 1) open(card.dataset.href, "_blank");
    else location.href = card.dataset.href;
  });
}

// Home covers you can try right on the card: a «Try ▶» pill (a real button, so the card link above ignores it).
// gifts — the gift overlay of gifts.js (hover: one gift plays on the cover); novel — the novel window of novel.js,
// loaded on demand (hover: a line from the first novel); sticker — the sticker generator (links.page sticker.html or
// the sticker-creator project): «Upload your photo» → preview on the cover → «Create stickers» (stickerGo; hover: the glyph sways).
// No data / asset — just the pill, nothing breaks.
const TRY_TXT = {
  ru: { try: "Попробовать", tryL: (t) => `Попробовать: ${t}`, open: "Открыть кейс",
    pick: "Загрузи своё фото", go: "Создать стикеры", drop: "Убрать фото", photo: "Твоё фото",
    bad: "Не получилось открыть фото — попробуй JPEG или PNG.", big: "Фото слишком большое — выбери поменьше.",
    popup: "Браузер не открыл вкладку — разреши всплывающие окна для сайта." },
  en: { try: "Try it", tryL: (t) => `Try it: ${t}`, open: "Open the case",
    pick: "Upload your photo", go: "Create stickers", drop: "Remove photo", photo: "Your photo",
    bad: "Couldn’t open the photo — try a JPEG or PNG.", big: "The photo is too large — pick a smaller one.",
    popup: "The browser blocked the new tab — allow pop-ups for this site." },
};
const tryHover = () => matchMedia("(hover: hover) and (pointer: fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches;
const novelBlock = (p) => p.page?.find((b) => b.type === "novel" && b.src && b.visible !== false);
function tryKind(p) {
  if (EDITOR) return "";
  if (p.cover?.gifts?.length) return window.Gifts ? "gifts" : "";
  if (novelBlock(p)) return "novel";
  if (p.id === "sticker-creator" || /(^|\/)sticker\.html$/.test(p.links?.page || "")) return "sticker";
  return "";
}
function tryHTML(p, kind) {
  const t = TRY_TXT[lang] || TRY_TXT.en;
  if (kind === "sticker") return stickerTryHTML(p, t);
  return `<button class="btn small try-btn" type="button" data-try-id="${esc(p.id)}" aria-label="${esc(t.tryL(p.title[lang]))}">${esc(t.try)} ▶</button>`;
}

// sticker: the photo is re-encoded in the browser (canvas → JPEG: no EXIF/GPS, XMP or PNG text chunks) and stays only in
// this tab's memory — nothing is saved or sent until «Create stickers». Then sticker.html opens in a new tab and asks for it
// (postMessage «sc:want», same origin); sticker.html hands it to the generator iframe (exact targetOrigin, see sticker.html).
const STICKER_PAGE = "sticker.html";
const STICKER_MAX = 10 * 1024 * 1024, STICKER_SIDE = 2048;
let stickerPhoto = null, stickerWin = null; // { name, blob, url } · the tab that may ask for it
function stickerTryHTML(p, t) {
  const has = !!stickerPhoto;
  return `<div class="try-photo"${has ? "" : " hidden"}><img alt="${esc(t.photo)}"${has ? ` src="${stickerPhoto.url}"` : ""}></div>
    <div class="try-sticker" data-try-id="${esc(p.id)}">
      <p class="try-err" role="alert" hidden></p>
      <label class="btn small try-btn try-pick" data-try-id="${esc(p.id)}"${has ? " hidden" : ""}>${esc(t.pick)}<input type="file" accept="image/*" hidden></label>
      <button class="btn small try-go" type="button"${has ? "" : " hidden"}>${esc(t.go)} ▶</button>
      <button class="btn small quiet try-drop" type="button" aria-label="${esc(t.drop)}" title="${esc(t.drop)}"${has ? "" : " hidden"}>×</button>
    </div>`;
}
// any image the browser can draw → JPEG Blob, long side ≤ STICKER_SIDE; only pixels survive the canvas
async function cleanPhoto(file) {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const k = Math.min(1, STICKER_SIDE / Math.max(bmp.width, bmp.height));
  const c = Object.assign(document.createElement("canvas"), { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close?.();
  const blob = await new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.9));
  if (!blob) throw new Error("toBlob");
  return blob;
}
function stickerState(box) {
  const media = box.closest(".show-media"), has = !!stickerPhoto, img = media.querySelector(".try-photo img");
  media.querySelector(".try-photo").hidden = !has;
  if (has) img.src = stickerPhoto.url; else img.removeAttribute("src");
  box.querySelector(".try-pick").hidden = has;
  box.querySelector(".try-go").hidden = box.querySelector(".try-drop").hidden = !has;
  media.classList.toggle("has-photo", has);
}
const stickerErr = (box, text) => { const e = box.querySelector(".try-err"); e.textContent = text || ""; e.hidden = !text; };
function stickerDrop() {
  if (stickerPhoto) URL.revokeObjectURL(stickerPhoto.url);
  stickerPhoto = null;
  for (const b of document.querySelectorAll(".try-sticker")) stickerState(b);
}
async function stickerPick(input) {
  const box = input.closest(".try-sticker"), t = TRY_TXT[lang] || TRY_TXT.en, file = input.files[0];
  input.value = "";
  if (!file) return;
  stickerErr(box, "");
  let blob;
  try { blob = await cleanPhoto(file); } catch { return stickerErr(box, t.bad); }
  if (blob.size > STICKER_MAX) return stickerErr(box, t.big);
  stickerDrop();
  stickerPhoto = { name: "photo.jpg", blob, url: URL.createObjectURL(blob) };
  for (const b of document.querySelectorAll(".try-sticker")) stickerState(b);
  box.querySelector(".try-go").focus();
}
function stickerGo(box) {
  if (!stickerPhoto) return;
  stickerWin = window.open(`${STICKER_PAGE}#photo`, "_blank"); // in the click itself, or the browser blocks it
  stickerErr(box, stickerWin ? "" : (TRY_TXT[lang] || TRY_TXT.en).popup);
}
// sticker.html (opened above) asks for the photo when it is ready; only that tab, only this origin
addEventListener("message", (e) => {
  if (e.origin !== location.origin || !stickerWin || e.source !== stickerWin || e.data?.type !== "sc:want" || !stickerPhoto) return;
  stickerWin.postMessage({ type: "sc:photo", name: stickerPhoto.name, blob: stickerPhoto.blob }, location.origin);
});

// gifts: on hover the tiles dim and one gift of the cover (the next one each time) plays over them
function giftPeek(media, keys) {
  const webkit = /AppleWebKit/.test(navigator.userAgent) && !/(Chrome|Chromium|Edg)\//.test(navigator.userAgent);
  let i = 0, node = null;
  media.dataset.key = keys[0];
  media.addEventListener("mouseenter", () => {
    if (!tryHover() || node) return;
    const key = (media.dataset.key = keys[i++ % keys.length]);
    const mine = (node = document.createElement(webkit ? "img" : "video"));
    Gifts.warmUp().then((d) => {
      const g = d.items.find((x) => x.key === key), src = webkit ? g?.preview_webp_safari : g?.preview_webm;
      if (node !== mine || !src) return;
      mine.className = "gift-anim try-anim";
      if (webkit) mine.alt = "";
      else Object.assign(mine, { muted: true, loop: true, playsInline: true, autoplay: true });
      mine.addEventListener(webkit ? "load" : "playing", () => node === mine && media.classList.add("peek"), { once: true });
      mine.src = src;
      media.querySelector(".cover").append(mine);
    });
  });
  media.addEventListener("mouseleave", () => {
    const old = node;
    node = null;
    media.classList.remove("peek");
    if (old) setTimeout(() => { old.pause?.(); old.remove(); }, 350);
  });
}

// novel: on hover a frame of the first suggested novel with its first line, as in the player
let peekLine = null;
function novelLine(src) {
  const get = (u) => fetch(u).then((r) => (r.ok ? r.json() : Promise.reject(r.status)));
  return (peekLine ||= get(src).then((lib) => {
    const base = src.replace(/[^/]*$/, "");
    const n = lib.screens ? { src: src.slice(base.length) } : (lib.novels || []).filter((x) => x.free).sort((a, b) => a.minutes - b.minutes)[0];
    if (!n) return null;
    const url = base + n.src, dir = url.replace(/[^/]*$/, "");
    return (lib.screens ? Promise.resolve(lib) : get(url)).then((nv) => {
      const s = Object.values(nv.screens || {}).find((x) => x.t === "dialog" && x.who && nv.chars?.[x.who]?.name && x.text?.replace(/[.…!?\s]/g, "").length > 12);
      return s ? { bg: s.bg ? dir + s.bg : "", name: nv.chars[s.who].name, text: s.text } : null;
    });
  }).catch(() => null));
}
function novelPeek(media, src) {
  media.addEventListener("mouseenter", () => {
    if (!tryHover() || media.querySelector(".try-peek")) return media.classList.add("peek");
    novelLine(src).then((l) => {
      if (!l || media.querySelector(".try-peek")) return;
      media.querySelector(".cover").insertAdjacentHTML("beforeend", `<div class="try-peek" aria-hidden="true">
        ${l.bg ? `<img src="${esc(l.bg)}" alt="">` : ""}<p><b>${esc(l.name)}</b>${esc(l.text)}</p></div>`);
      if (media.matches(":hover")) requestAnimationFrame(() => media.classList.add("peek"));
    });
  });
  media.addEventListener("mouseleave", () => media.classList.remove("peek"));
}

// novel.js / novel.css live on project.html; the home page loads them on the first «Try»
let novelJs = null;
const loadNovel = () => (window.Novel ? Promise.resolve() : (novelJs ||= new Promise((ok, fail) => {
  const css = Object.assign(document.createElement("link"), { rel: "stylesheet", href: "novel.css" });
  const js = Object.assign(document.createElement("script"), { src: "novel.js", onload: ok, onerror: fail });
  document.head.append(css, js);
})));
function openNovel(p, btn) {
  const t = TRY_TXT[lang] || TRY_TXT.en, src = imgSrc(novelBlock(p).src), page = pageURL(p);
  const fallback = () => page && (location.href = page);
  btn.disabled = true;
  loadNovel().then(() => {
    // an invisible novel block, kept in <body>: render() → Novel.mount(document) finds it again after a language switch
    let host = $("#nvHome");
    if (!host) {
      host = Object.assign(document.createElement("div"), { id: "nvHome", hidden: true });
      document.body.append(host); // folded, the window leaves no square in the corner here (style.css, «try» covers)
    }
    if (host.firstElementChild?.dataset.src !== src) host.innerHTML = `<div class="nv" data-src="${esc(src)}"></div>`;
    let link = $(".nv-case");
    if (!link) document.body.append(link = Object.assign(document.createElement("a"), { className: "btn small nv-case" }));
    link.href = page;
    link.textContent = `${t.open} →`;
    link.hidden = !page;
    Novel.mount(document, { lang });
    let tries = 0;
    const wait = () => {
      if ($(".nv-dock")) { btn.disabled = false; return Novel.open(); }
      if (++tries > 60) { btn.disabled = false; return fallback(); }
      setTimeout(wait, 100);
    };
    wait();
  }, () => { btn.disabled = false; fallback(); });
}

function setupTryCovers() {
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".try-btn");
    const p = btn && PROJECTS.find((x) => x.id === btn.dataset.tryId);
    if (!p) return;
    const kind = btn.closest("[data-try]")?.dataset.try;
    if (kind === "gifts") Gifts.play(btn.closest("[data-key]")?.dataset.key || p.cover.gifts[0], { returnFocus: btn });
    else if (kind === "novel") openNovel(p, btn);
  });
  document.addEventListener("click", (e) => {
    const box = e.target.closest(".try-sticker");
    if (!box) return;
    if (e.target.closest(".try-go")) stickerGo(box);
    else if (e.target.closest(".try-drop")) { stickerDrop(); box.querySelector(".try-pick").focus?.(); }
  });
  document.addEventListener("change", (e) => {
    if (e.target.matches(".try-pick input[type=file]")) stickerPick(e.target);
  });
}

const tagsHTML = (tags) => `<div class="tags" data-gap="card.tags">${tags.map((x) => `<span class="tag">${esc(x)}</span>`).join("")}</div>`;

// What a project card shows, the same on the home page and in the catalog. site.card (admin → «Избранные проекты»):
// { year: right|below|hide (default right), hide: ["desc", "tags", "links"], order: ["title", "desc", "tags", "links"] }
const CARD_PARTS = ["title", "desc", "tags", "links"];
function cardParts(p) {
  const c = SITE?.card || {}, year = c.year || "right", badge = badgeHTML(p);
  const meta = (attr = "") => (year === "hide" && !badge ? "" : `<div class="meta"${attr}>${year === "hide" ? "" : `<span>${p.year}</span>`}${badge}</div>`);
  const title = `<h3>${esc(p.title[lang])}</h3>`;
  const links = linksHTML(p);
  const html = {
    title: year === "right" ? `<div class="card-head" data-gap="card.title">${title}${meta()}</div>`
      : title.replace("<h3>", '<h3 data-gap="card.title">') + meta(' data-gap="card.year"'),
    desc: `<p data-gap="card.desc">${esc(p.desc[lang])}</p>`,
    tags: tagsHTML(p.tags),
    links: links ? `<div class="links" data-gap="card.links">${links}</div>` : "",
  };
  const order = [...(c.order || []).filter((k) => CARD_PARTS.includes(k)), ...CARD_PARTS.filter((k) => !c.order?.includes(k))];
  return order.filter((k) => !c.hide?.includes(k)).map((k) => html[k]).join("\n");
}

function cardHTML(p, i) {
  return `<article class="card${p.featured ? " featured" : ""}"${hrefAttr(p)} style="animation-delay:${i * 40}ms">
    ${coverHTML(p)}
    <div class="body">
      ${cardParts(p)}
      ${p.note ? `<div class="note">${esc(p.note[lang])}</div>` : ""}
    </div>
  </article>`;
}

/* ---------------- shared bits ---------------- */

function statsHTML() {
  const t = UI[lang];
  const live = PROJECTS.filter((p) => p.links.live).length;
  const years = new Date().getFullYear() - PROFILE.since;
  return [[`${years}+`, t.sYears], [PROJECTS.length, t.sProjects], [live, t.sLive]]
    .map(([n, l], i) => `<div class="stat reveal" style="--d:${i * 90}ms"><b>${n}</b><span>${esc(l)}</span></div>`).join("");
}

// skill groups: title, text, tools — rows line up across cards (subgrid)
function areasHTML(compact) {
  return PROFILE.skills.map((g, i) => `<div class="area reveal" style="--d:${i * 80}ms">
      <h3>${esc(g.title[lang])}</h3>
      <p>${esc(g.d[lang])}</p>
      ${tagsHTML(compact ? g.tools.slice(0, 4) : g.tools)}
    </div>`).join("");
}

const softHTML = () => PROFILE.soft[lang].map((x) => `<span class="tag">${esc(x)}</span>`).join("");

function expHTML() {
  return PROFILE.experience.map((e, i) => `<article class="exp-item reveal" style="--d:${i * 60}ms">
      <div class="exp-when">${esc(e.when[lang])}</div>
      <div class="exp-body">
        <h3>${esc(e.role)}${e.org ? ` <span>· ${esc(e.org)}</span>` : ""}</h3>
        <ul>${e.points[lang].map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      </div>
    </article>`).join("");
}

/* ---------------- content blocks (project pages, custom home blocks) ---------------- */
// Markup follows the Visual Novels case (styles: case.css, cs-*). Any block may carry a section head —
// eyebrow / title / text, centred; a block without one sits tight under the block above.

// a localized field; an untranslated one falls back to the other language on the site (the editor shows it empty)
const L = (o) => (o && typeof o === "object" ? o[lang] || (EDITOR ? "" : o[lang === "ru" ? "en" : "ru"]) || "" : o ?? "");
const imgSrc = (s) => (EDITOR?.src ? EDITOR.src(s) : s); // the editor swaps not yet published uploads for data URLs
const getIn = (o, path) => path.split(".").reduce((x, k) => (x == null ? x : x[k]), o);

// an editable text: data-f = path inside the block, data-raw = not localized.
// Empty: hidden on the site; in the editor a placeholder, but only when the key exists in the block.
function fld(b, path, tag, ph, raw, cls) {
  const v = getIn(b, path);
  const val = raw ? (v ?? "") : L(v);
  if (!val && (!EDITOR || v === undefined)) return "";
  return `<${tag}${cls ? ` class="${cls}"` : ""} data-f="${path}"${raw ? " data-raw" : ""} data-ph="${ph}">${esc(val)}</${tag}>`;
}

const empty = (what) => (EDITOR ? `<div class="cb-empty">${what} — в панели справа</div>` : "");
const imgHTML = (s, alt = "") => (s ? `<img src="${esc(imgSrc(s))}" alt="${esc(alt)}" loading="lazy">` : empty("Загрузите картинку"));
// muted loops that play only while on screen (watchVideos)
const loopHTML = (it) => it.src
  ? `<video muted loop playsinline preload="none" data-play${it.poster ? ` poster="${esc(imgSrc(it.poster))}"` : ""} src="${esc(imgSrc(it.src))}"></video>`
  : empty("Укажите видео");
// code panels: plain text; <k>key</k>, <s>string</s>, <i>comment</i> are kept as highlighting
const codeHTML = (s) => esc(s).replace(/&lt;(\/?)([ksi])&gt;/g, "<$1$2>");
const ext = (href) => (/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : "");
// a block with its own head stands fine with no items: the placeholder is only for a block that is still empty
const hasHead = (b) => ["eyebrow", "title", "text"].some((k) => b[k]?.ru || b[k]?.en);
const each = (b, f) => (b.items || []).map((it, i) => f(it, i, `items.${i}`)).join("") || (hasHead(b) ? "" : empty("Добавьте пункты"));
const btns = (b, path = "items") => (getIn(b, path) || []).filter((it) => EDITOR || it.href).map((it, i) =>
  `<a class="btn${i ? " ghost" : ""}" href="${esc(it.href || "#")}"${ext(it.href || "")}>${fld(b, `${path}.${i}.label`, "span", "Кнопка") || esc(it.href)}</a>`).join("");

function videoHTML(src) {
  if (!src) return empty("Вставьте ссылку на видео");
  const yt = src.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/);
  const vm = src.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  const embed = yt ? `https://www.youtube-nocookie.com/embed/${yt[1]}` : vm ? `https://player.vimeo.com/video/${vm[1]}` : "";
  return `<div class="pb-video">${embed
    ? `<iframe src="${embed}" title="Video" loading="lazy" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`
    : `<video src="${esc(imgSrc(src))}" muted loop playsinline controls data-play></video>`}</div>`;
}

const BLOCK_HTML = {
  text: () => "",
  facts: (b) => `<dl class="cs-meta surface">${each(b, (it, i, p) =>
    `<div>${fld(b, `${p}.k`, "dt", "Поле")}${fld(b, `${p}.v`, "dd", "Значение")}</div>`)}</dl>`,
  stats: (b) => `<div class="stats">${each(b, (it, i, p) =>
    `<div class="stat reveal" style="--d:${i * 80}ms">${statNum(b, `${p}.n`)}${fld(b, `${p}.label`, "span", "подпись")}</div>`)}</div>`,
  cards: (b) => `<div class="cs-cards">${each(b, (it, i, p) => `<article class="cs-card surface reveal" style="--d:${i * 80}ms">
    <span class="cs-num">${num(i)}</span>${fld(b, `${p}.t`, "h3", "Заголовок")}${fld(b, `${p}.d`, "p", "Текст")}</article>`)}</div>`,
  flow: (b) => `<ol class="cs-flow">${each(b, (it, i, p) =>
    `<li class="reveal" style="--d:${i * 60}ms">${fld(b, `${p}.t`, "b", "Шаг")}${fld(b, `${p}.d`, "span", "Описание")}</li>`)}</ol>`,
  code: (b) => `<div class="cs-code reveal">${each(b, (it, i, p) =>
    `<div class="surface">${fld(b, `${p}.label`, "p", "Подпись", false, "cs-label")}<pre>${codeHTML(it.code || "")}</pre></div>`)}</div>`,
  strip: (b) => `<div class="cs-strip reveal" tabindex="0">${each(b, (it, i, p) => `<figure>${imgHTML(it.src)}
    <figcaption>${fld(b, `${p}.t`, "b", "Подпись") || "<b>&nbsp;</b>"}${fld(b, `${p}.c`, "code", "файл", true)}</figcaption></figure>`)}</div>
    ${fld(b, "hint", "p", "Подсказка", false, "cs-hint")}`,
  cast: (b) => `<div class="cs-cast reveal">${each(b, (it, i, p) => `<figure>${imgHTML(it.src, L(it.t))}
    <figcaption>${fld(b, `${p}.t`, "b", "Имя")}${fld(b, `${p}.d`, "span", "Роль")}${fld(b, `${p}.c`, "code", "файл", true)}</figcaption></figure>`)}</div>`,
  pair: (b) => `<div class="cs-pair reveal">${each(b, (it, i, p) =>
    `<figure>${imgHTML(it.src)}${fld(b, `${p}.cap`, "figcaption", "Подпись")}</figure>`)}</div>`,
  lineups: (b) => `<div class="cs-casts">${each(b, (it, i, p) => `<article class="cs-lineup reveal">${fld(b, `${p}.t`, "h3", "Название")}
    <div>${(it.images || []).map((s) => imgHTML(s)).join("")}</div></article>`)}</div>`,
  covers: (b) => `<div class="cs-covers">${each(b, (it, i, p) =>
    `<figure class="reveal">${imgHTML(it.src, L(it.t))}${fld(b, `${p}.t`, "figcaption", "Название")}</figure>`)}</div>`,
  // phoneSrc: a 9:16 promo in a phone to the left of the covers, as tall as their grid
  vcovers: (b) => {
    const grid = `<div class="cs-vcovers">${each(b, (it, i, p) =>
      `<figure class="reveal">${loopHTML(it)}${fld(b, `${p}.t`, "figcaption", "Название")}</figure>`)}</div>`;
    return b.phoneSrc ? `<div class="cs-promo"><div class="cs-phone reveal">${loopHTML({ src: b.phoneSrc, poster: b.phonePoster })}</div>${grid}</div>` : grid;
  },
  phones: (b) => `<div class="cs-phones">${each(b, (it) => `<div class="cs-phone reveal">${loopHTML(it)}</div>`)}</div>`,
  results: (b) => `<ul class="cs-results">${each(b, (it, i, p) =>
    `<li class="surface reveal" style="--d:${i * 80}ms">${fld(b, `${p}.t`, "b", "Итог")}${fld(b, `${p}.d`, "span", "Описание")}</li>`)}</ul>`,
  image: (b) => `<figure class="pb-img reveal">${imgHTML(b.src)}${fld(b, "caption", "figcaption", "Подпись")}</figure>`,
  gallery: (b) => `<div class="pb-gal reveal" style="--cols:${+b.cols || 3}">${(b.images || []).map((s) => imgHTML(s)).join("") || empty("Добавьте картинки")}</div>
    ${fld(b, "caption", "p", "Подпись", false, "pb-cap")}`,
  video: (b) => videoHTML(b.src) + fld(b, "caption", "p", "Подпись", false, "pb-cap"),
  quote: (b) => `<blockquote class="pb-quote reveal">${fld(b, "quote", "p", "Цитата")}${fld(b, "who", "cite", "Автор")}</blockquote>`,
  links: (b) => `<div class="pb-links reveal">${btns(b)}</div>`,
  // playable visual novel (novel.js / novel.css): src — novel.json made by build_novel.py of the emotions-club repo
  novel: (b) => (b.src ? `<div class="nv reveal" data-src="${esc(imgSrc(b.src))}"></div>` : empty("Укажите путь к novel.json")),

  // ---- the Virtual Gifts case (styles: gifts.css, gc-*; the three interactive ones are run by gifts.js) ----
  points: (b) => `<div class="gc-cols">${each(b, (it, i, p) => `<article class="gc-point surface reveal" style="--d:${i * 80}ms">
    <span class="gc-num">${num(i)}</span>${fld(b, `${p}.t`, "h3", "Заголовок")}${fld(b, `${p}.d`, "p", "Текст")}</article>`)}</div>`,
  specs: (b) => `<div class="gc-cols">${each(b, (it, i, p) => `<article class="gc-tech surface reveal" style="--d:${i * 80}ms">
    ${fld(b, `${p}.k`, "p", "Где", false, "gc-tech-k")}${fld(b, `${p}.t`, "h3", "Формат")}${fld(b, `${p}.d`, "p", "Текст")}</article>`)}</div>`,
  split: (b) => `<div class="gc-split"><div class="gc-split-text reveal">
      ${fld(b, "eyebrow", "p", "Надзаголовок", false, "eyebrow")}${fld(b, "title", "h2", "Заголовок", false, "t-h2")}${fld(b, "text", "p", "Текст")}
      <ul class="gc-rules">${each(b, (it, i, p) => fld(b, `${p}.t`, "li", "Правило"))}</ul></div>
    <div class="gc-board surface-glow reveal" style="--d:120ms">${(b.images || []).map((s) => imgHTML(s)).join("") || empty("Добавьте картинки")}</div></div>`,
  rail: (b) => `<ol class="gc-pipe" style="--n:${(b.items || []).length || 1}"${b.stop ? ` data-stop="${esc(b.stop.replace(/^#/, ""))}"` : ""}>${each(b, (it, i, p) => `<li class="reveal" style="--d:${i * 60}ms"${it.anchor ? ` data-anchor="${esc(it.anchor.replace(/^#/, ""))}"` : ""}>
    <span class="gc-step">${num(i)}</span>${fld(b, `${p}.t`, "b", "Шаг")}${fld(b, `${p}.d`, "span", "Описание")}</li>`)}</ol>`,
  // a story told as an equation: source → idea → frames, frame + prompt = video. What an item is follows from what it
  // holds (files, text, srcs, src); an item with nothing to show is a frame in the editor, on the site it drops out with its sign
  chain: (b) => {
    const out = [];
    (b.items || []).forEach((it, i) => {
      const body = chainBody(b, it, `items.${i}`);
      if (!body) return;
      const fly = it.icon && it.thumb ? `<img class="gc-link-fly" src="${esc(imgSrc(it.thumb))}" alt="">` : "";
      out.push(`${out.length && it.op ? `<span class="gc-op">${esc(it.op)}${fly}</span>` : ""}<figure class="gc-link reveal" style="--d:${i * 60}ms">${body}${fld(b, `items.${i}.label`, "figcaption", "Подпись")}</figure>`);
    });
    return `<div class="gc-chain">${out.join("") || empty("Добавьте звенья")}</div>${(b.items || []).some((it) => it.files) ? PLATFORM_ICONS : ""}`;
  },
  export: (b) => {
    let tile = -1;
    const files = (b.items || []).filter((it) => it.fmt);
    const row = (t, path, attrs, cls = "") => `<div class="gc-x-row${cls}"${attrs}>${fld(b, path, "b", "Шаг")}<div class="gc-x-bar"><i></i></div></div>`;
    return `<div class="gc-x" data-keys="${esc((b.keys || []).join(","))}">
      <div class="gc-x-src">
        <div class="gc-x-preview">${b.src ? `<video muted loop playsinline preload="auto" src="${esc(imgSrc(SAFARI && b.mov ? b.mov : b.src))}"></video>` : empty("Укажите видео")}</div>
        <div class="gc-x-mov"><span class="gc-file"><em>${esc(b.source || "MOV")}</em></span></div>
      </div>
      <div class="gc-x-script" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m6 8 4 4-4 4M12 17h6"/></svg></div>
      <div class="gc-x-bars">${(b.items || []).map((it, i) => row(it.t, `items.${i}.t`, it.fmt ? ` data-tile="${++tile}"` : "")).join("")}${row(b.pack, "pack", "", " last")}</div>
      <div class="gc-x-out"><div class="gc-x-dir"><div class="gc-x-tiles">${files.map((it, i) => `<div class="gc-x-tile" style="--o:${i - (files.length - 1) / 2}" title="${esc(it.name || "")}"><span class="gc-file"><em>${esc(it.fmt)}</em></span></div>`).join("")}</div></div><code class="gc-x-folder">${esc(b.folder || "")}</code></div>
    </div>`;
  },
  // a closed gift box (the hero's layers): scrolling down opens it, as a click does on the home page (setupScrollBoxes)
  unbox: (b) => `<div class="pb-box"><button class="unbox reveal" type="button" data-auto="${esc(b.id)}" data-keys="${esc((b.gifts || []).join(","))}">
      <img class="unbox-l" src="assets/unbox/box_bottom.png" alt="" width="180" height="180">
      <img class="unbox-gift" alt="" width="360" height="295">
      <img class="unbox-l" src="assets/unbox/box_hole.png" alt="" width="180" height="180">
      <img class="unbox-l unbox-lid" src="assets/unbox/box_top.png" alt="" width="180" height="180">
    </button></div>`,
  list2: (b) => `<ul class="gc-results">${each(b, (it, i, p) =>
    `<li class="reveal" style="--d:${i * 80}ms">${fld(b, `${p}.t`, "b", "Итог")}${fld(b, `${p}.d`, "span", "Описание")}</li>`)}</ul>`,
  lanes: (b) => `<div class="gc-alpha surface reveal"><div class="gc-alpha-head">
      ${fld(b, "eyebrow", "p", "Надзаголовок", false, "eyebrow")}${fld(b, "title", "h3", "Заголовок")}${fld(b, "text", "p", "Текст")}</div>
    <div class="gc-lanes">${each(b, (it, i, p) => {
      const st = ["bad", "fix"].includes(it.state) ? it.state : "ok";
      const icons = (it.icons || "").split(",").map((x) => x.trim()).filter(Boolean)
        .map((x) => `<svg><use href="#i-${esc(x)}"/></svg>`).join("");
      const codec = fld(b, `${p}.codec`, "b", "Формат");
      return `<div class="gc-lane${st === "ok" ? "" : " " + st}">
        <div class="gc-plat"><span class="gc-icons">${icons}</span><span>${fld(b, `${p}.plat`, "b", "Платформа")}${fld(b, `${p}.platSub`, "small", "браузеры")}</span></div>
        <span class="gc-to">→</span>
        <div class="gc-codec">${st === "bad" ? codec.replace(/^<b([^>]*)>([\s\S]*)<\/b>$/, "<b$1><s>$2</s></b>") : codec}${fld(b, `${p}.codecSub`, "small", "пояснение")}</div>
        <span class="gc-to">→</span>
        <div class="gc-out"><span class="${st === "bad" ? "gc-blk" : "gc-chk"}">${it.img ? `<img src="${esc(imgSrc(it.img))}" alt="">` : ""}</span><i class="${st === "bad" ? "no" : "ok"}">${st === "bad" ? "✕" : "✓"}</i></div>
      </div>`;
    })}</div></div>${PLATFORM_ICONS}`,
  "gifts-showcase": (b) => `<div class="gc-devices reveal" ${giftsData(b)} data-keys="${esc((b.keys || []).join(","))}" data-hires="${esc((b.hires || []).join(","))}">
      <div class="gc-laptop" aria-hidden="true"><div class="gc-lid"><div class="gc-screen gc-web">
        <div class="gc-bar"><i></i><i></i><i></i><span></span></div>
        <div class="gc-app">
          <aside class="gc-side">${fld(b, "matches", "p", "Пары", false, "gc-side-h")}
            <div class="gc-row on"><span class="gc-av a1">M</span><span><b>Mia</b>${fld(b, "prev", "small", "отправила подарок")}</span></div>
            <div class="gc-row"><span class="gc-av a2">L</span><span><b>Leo</b><small>See you Friday?</small></span></div>
            <div class="gc-row"><span class="gc-av a3">S</span><span><b>Sofia</b><small>Haha, same 😄</small></span></div>
            <div class="gc-row"><span class="gc-av a4">D</span><span><b>Daniel</b><small>New match</small></span></div>
          </aside>
          <div class="gc-thread">
            <div class="gc-thread-h"><span class="gc-av a1">M</span><span><b>Mia, 27</b><small>online</small></span><i class="gc-like">♥</i></div>
            <div class="gc-msgs">${giftChat(b)}</div>
            <div class="gc-input"><span>Message…</span><i></i></div>
          </div>
        </div>
        <div class="gc-fx"><video class="gc-fx-v gift-anim" muted playsinline preload="auto"></video></div>
      </div></div><div class="gc-base"></div></div>
      ${giftPhone(b)}
    </div><div class="gc-pick" role="tablist" aria-label="Gift"></div>`,
  "gifts-process": (b) => `<div class="gc-proc reveal" ${giftsData(b)} data-keys="${esc((b.keys || []).join(","))}"
      data-picked="${esc(L(b.picked))}" data-note="${esc(L(b.note))}">
      <div class="gc-pick gc-proc-tabs" role="tablist" aria-label="Gift"></div>
      <ol class="gc-steps">${each(b, (it, i, p) => `<li class="gc-st">
        <div class="gc-st-h"><span class="gc-step">${num(i)}</span><div>${fld(b, `${p}.t`, "b", "Шаг")}${fld(b, `${p}.d`, "small", "Описание")}</div></div>
        <div class="gc-st-c">${i === 4 ? `<div class="gc-devices gc-mini">${giftPhone(b)}</div>` : ""}</div></li>`)}</ol></div>`,
  "gifts-catalog": (b) => `<div class="gc-catalog" ${giftsData(b)} data-keys="${esc((b.keys || []).join(","))}" aria-busy="true"></div>`,
};

// gift widgets read their data from the gift-catalog repo (block.base, "/gift-catalog/" by default)
const giftsData = (b) => `data-gifts="${b.type.slice(6)}" data-base="${esc(b.base || "/gift-catalog/")}"`;
const giftChat = (b) => `${fld(b, "match", "p", "Надпись в чате", false, "gc-match")}
  <p class="gc-m in">Hi! Loved your photos from Lisbon 🌊</p><p class="gc-m out">Thanks! You've been there too?</p>
  <p class="gc-m in">Last summer. Best pastel de nata ever</p>
  <p class="gc-m in gc-gift-msg">🎁 <span>Mia sent you <b class="gc-gift-name">a gift</b></span></p>`;
const giftPhone = (b) => `<div class="gc-phone" aria-hidden="true"><div class="gc-screen gc-mob">
  <div class="gc-status"><span>9:41</span><i class="gc-notch"></i><span>●●●</span></div>
  <div class="gc-thread-h"><i class="gc-back"></i><span class="gc-av a1">M</span><span><b>Mia, 27</b><small>online</small></span><i class="gc-like">♥</i></div>
  <div class="gc-msgs">${giftChat(b)}</div>
  <div class="gc-input"><span>Message…</span><i></i></div>
  <div class="gc-fx"><video class="gc-fx-v gift-anim" muted playsinline preload="auto"></video></div></div></div>`;
// lanes block: icon names "win", "android", "apple"
const PLATFORM_ICONS = `<svg class="defs" aria-hidden="true" focusable="false">
  <symbol id="i-win" viewBox="0 0 24 24"><path fill="currentColor" d="M3 5.6 10.4 4.5v7.1H3zM11.4 4.4 21 3v8.6h-9.6zM3 12.6h7.4v7L3 18.4zM11.4 12.6H21V21l-9.6-1.4z"/></symbol>
  <symbol id="i-android" viewBox="0 0 24 24"><path fill="currentColor" d="M4.5 17.5a7.5 7.5 0 0 1 15 0z"/><path d="M7.6 10.2 6 7.6M16.4 10.2 18 7.6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="9" cy="14" r="1" fill="#050a18"/><circle cx="15" cy="14" r="1" fill="#050a18"/></symbol>
  <symbol id="i-apple" viewBox="0 0 24 24"><path fill="currentColor" d="M16.4 12.7c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.2-2.8.9-3.5.9-.7 0-1.8-.8-3-.8C6.9 7.5 5 9 5 12.1c0 1.9.7 3.9 1.6 5.2.8 1.1 1.5 2.1 2.5 2.1s1.3-.6 2.6-.6 1.6.6 2.6.6c1.1 0 1.7-1 2.4-2 .8-1.1 1.1-2.2 1.1-2.3 0 0-2.3-.9-2.4-3.4zM14.3 5.9c.6-.7.9-1.6.8-2.5-.8 0-1.7.5-2.3 1.2-.5.6-.9 1.5-.8 2.4.9.1 1.7-.4 2.3-1.1z"/></symbol>
</svg>`;
// a stats number; on the site a unit after a space is set small ("1540 px")
function statNum(b, path) {
  const v = String(getIn(b, path) ?? "");
  const m = !EDITOR && v.match(/^(.*\d)\s+([^\d\s]+)$/);
  return m ? `<b>${esc(m[1])}&nbsp;<small>${esc(m[2])}</small></b>` : fld(b, path, "b", "42", true);
}
// blocks that lay out their own heading (not the centred section head)
const SAFARI = /^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent); // the only one that needs HEVC for alpha
function chainBody(b, it, p) {
  if (it.icon === "ae") return `<div class="gc-link-media gc-link-ae"><b aria-hidden="true">Ae</b></div>`;
  if (it.files) {
    const rows = it.files.split("\n").map((l) => l.split("|").map((x) => x.trim())).filter((r) => r.join(""));
    return `<ul class="gc-files">${rows.map(([icons, name]) => `<li><code>${esc(name ?? icons)}</code><span class="gc-icons">${name === undefined ? "" : icons.split(",").map((x) => x.trim()).filter(Boolean)
      .map((x) => `<svg><use href="#i-${esc(x)}"/></svg>`).join("")}</span></li>`).join("")}</ul>`;
  }
  if (it.text) return fld(b, `${p}.text`, "p", "Текст", false, "gc-link-text");
  if (it.src && it.green) return `<div class="gc-link-media green"><video muted loop playsinline preload="none" data-play${it.to ? ` data-from="${esc(it.from || 0)}" data-to="${esc(it.to)}"` : ""} src="${esc(imgSrc(SAFARI && it.mov ? it.mov : it.src))}"></video></div>`;
  if (it.srcs?.length) return `<div class="gc-link-frames">${it.srcs.map((s) => imgHTML(s)).join("")}</div>`;
  if (it.src && /\.(webm|mp4|mov)$/i.test(it.src)) {
    return `<div class="gc-link-media${it.mov ? " alpha" : ""}"><video muted loop playsinline preload="none" data-play src="${esc(imgSrc(SAFARI && it.mov ? it.mov : it.src))}"></video></div>`;
  }
  if (it.src) return `<div class="gc-link-media">${imgHTML(it.src)}</div>`;
  return EDITOR ? `<div class="gc-link-media">${empty("Укажите файл")}</div>` : "";
}
const OWN_HEAD = new Set(["split", "lanes"]);

const headHTML = (b) => {
  const h = fld(b, "eyebrow", "p", "Надзаголовок", false, "eyebrow") + fld(b, "title", "h2", "Заголовок") + fld(b, "text", "p", "Текст");
  return h ? `<div class="sec-head reveal">${h}</div>` : "";
};

// "next": the closing CTA (like the site's contact section) — full bleed on project pages
function nextHTML(b) {
  return `<div class="beams" aria-hidden="true"></div>${fld(b, "eyebrow", "p", "Надзаголовок", false, "eyebrow reveal")}
    ${fld(b, "title", "h2", "Заголовок", false, "reveal")}${fld(b, "text", "p", "Текст", false, "reveal")}
    <div class="contact-links reveal">${btns(b)}</div>`;
}

// home: a section like the built-in ones; project page: a cell of the two-column grid (w: "half")
function blockHTML(b, home) {
  const off = EDITOR && b.visible === false ? " block-off" : "";
  const attrs = `data-block="${esc(b.id)}"${b.anchor ? ` id="${esc(b.anchor)}"` : ""}`;
  if (b.type === "next") {
    return home ? `<section class="contact cb-home${off}" ${attrs}>${nextHTML(b)}</section>`
      : `<div class="pb pb-next-wrap${off}" ${attrs}><section class="contact pb-next">${nextHTML(b)}</section></div>`;
  }
  const own = OWN_HEAD.has(b.type);
  const head = own ? "" : headHTML(b);
  const body = (BLOCK_HTML[b.type] || (() => ""))(b);
  const tight = own ? b.type === "lanes" : !head; // the lanes callout continues the section above
  return home ? `<section class="block cb-home${off}" ${attrs}>${head}${body}</section>`
    : `<div class="pb pb-${b.type}${b.w === "half" ? " half" : ""}${tight ? " tight" : ""}${off}" ${attrs}>${head}${body}</div>`;
}
const blocksHTML = (list, home) => (list || []).filter((b) => EDITOR || b.visible !== false).map((b) => blockHTML(b, home)).join("");

const vio = "IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches
  ? new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause())), { threshold: 0.4 })
  : null;
const watchVideos = () => document.querySelectorAll("video[data-play]").forEach((v) => vio?.observe(v));

/* ---------------- pages ---------------- */

// order and visibility of the home sections come from site.json → blocks;
// custom blocks (the ones with a type) are rebuilt from it on every render
function arrangeBlocks() {
  const main = $("main");
  main.querySelectorAll(".cb-home").forEach((el) => el.remove());
  for (const b of SITE.blocks || []) {
    if (b.type) {
      if (EDITOR || b.visible !== false) main.insertAdjacentHTML("beforeend", blockHTML(b, true));
      continue;
    }
    const el = main.querySelector(`[data-block="${b.id}"]`);
    if (!el) continue;
    main.appendChild(el);
    if (EDITOR) el.classList.toggle("block-off", b.visible === false); // the editor shows hidden blocks dimmed
    else el.hidden = b.visible === false;
  }
}

function renderHome() {
  arrangeBlocks();
  $("#stats").innerHTML = statsHTML();
  $("#areas").innerHTML = areasHTML(false);

  let picks = PROJECTS.filter((p) => p.home);
  if (!picks.length) picks = PROJECTS.slice(0, 4);
  $("#showcase").innerHTML = picks.map((p) => {
    const kind = tryKind(p);
    return `<article class="show reveal"${hrefAttr(p)}>
      <div class="show-media${kind === "sticker" && stickerPhoto ? " has-photo" : ""}"${kind ? ` data-try="${kind}"` : ""}>${coverHTML(p)}${kind ? tryHTML(p, kind) : ""}</div>
      <div class="show-body">
        ${cardParts(p)}
      </div>
    </article>`;
  }).join("");
  for (const m of document.querySelectorAll("#showcase [data-try]")) {
    const p = PROJECTS.find((x) => x.id === m.querySelector(".try-btn").dataset.tryId);
    if (m.dataset.try === "novel") novelPeek(m, imgSrc(novelBlock(p).src));
  }

  // stack ticker: the curated profile.stack rows (not raw project tags — those include libraries),
  // repeated 4× so a short row still covers wide screens; the -50% keyframe loops over two copies
  // profile.stackInfo.<lang>: lines "Name — short description" → tooltip on click
  const info = {};
  for (const l of PROFILE.stackInfo?.[lang] || []) {
    const [k, ...v] = l.split(" — ");
    if (v.length) info[k.trim().toLowerCase()] = v.join(" — ").trim();
  }
  const row = (list) => list.map((x) => {
    const tip = info[x.toLowerCase()];
    return tip ? `<span data-tip="${esc(tip)}" tabindex="0">${esc(x)}</span>` : `<span>${esc(x)}</span>`;
  }).join("").repeat(4);
  $("#stack").innerHTML = `<div class="marquee-row">${row(PROFILE.stack[0] || [])}</div>
    <div class="marquee-row rev">${row(PROFILE.stack[1] || [])}</div>`;

  $("#soft").innerHTML = softHTML();
  $("#exp").innerHTML = expHTML();
}

function renderProjects() {
  $("#filters").innerHTML = CATEGORIES.map((c) => {
    const n = c.id === "all" ? PROJECTS.length : PROJECTS.filter((p) => p.cat === c.id).length;
    if (!n) return "";
    return `<button class="chip" role="tab" data-cat="${c.id}" aria-selected="${c.id === filter}">${c[lang]}<small>${n}</small></button>`;
  }).join("");
  const list = PROJECTS.filter((p) => filter === "all" || p.cat === filter);
  $("#grid").innerHTML = list.map(cardHTML).join("");
}

// project.html?id=<id>: a case page like Visual Novels — hero (project.head + the card's title / text / links),
// then project.page blocks. A "next" block replaces the default contact section at the bottom.
function renderProject() {
  const t = UI[lang];
  const id = new URLSearchParams(location.search).get("id");
  const p = EDITOR ? EDITOR.project() : PROJECTS.find((x) => x.id === id);
  const crumb = `<a class="cs-crumb" href="${linkHref(offPage("projects.html") || "projects.html")}">${esc(t["proj.back"])}</a>`;
  if (!p) {
    $("#projHead").innerHTML = `${crumb}<h1>${lang === "ru" ? "Проект не найден" : "Project not found"}</h1>`;
    $("#projBlocks").innerHTML = "";
    return;
  }
  document.title = `${p.title[lang]} — Anton Egorov`;
  const h = p.head || {};
  if (EDITOR) p.head = { eyebrow: {}, lead: {}, ...h }; // a copy: show the placeholders

  // the "accent" part of the title gets the brand gradient (Visual <Novels>)
  let title = esc(L(p.title));
  if (h.accent && title.includes(esc(h.accent))) title = title.replace(esc(h.accent), `<span class="t-grad">${esc(h.accent)}</span>`);
  const lead = fld(p, L(h.lead) || (EDITOR && !L(p.desc)) ? "head.lead" : "desc", "p", "Лид", false, "lead");
  const ctas = btns(p, "head.ctas") + linksHTML(p, true);
  // head.gifts (keys from gifts.json of the gift-catalog repo): the belt shows their stills, a click plays the gift (gifts.js)
  const giftKeys = h.gifts || [];
  const cloudImg = giftKeys.length
    ? (copy) => giftKeys.map((k) => `<img src="/gift-catalog/assets/thumbs/${esc(k)}.webp" alt="" data-k="${esc(k)}"${copy ? ` aria-hidden="true"` : ` role="button" tabindex="0"`}>`).join("")
    : () => (h.cloud || []).map((s) => `<img src="${esc(imgSrc(s))}" alt="">`).join("");
  const cloud = cloudImg(false);
  const zoom = +(h.zoom ?? 1.45) > 1 ? +(h.zoom ?? 1.45) : 0; // hover zoom of the cloud; 0 = off
  $("#projHead").innerHTML = `<div class="aurora" aria-hidden="true"></div>${crumb}
    ${fld(p, "head.eyebrow", "p", "Надзаголовок", false, "eyebrow")}
    <h1 data-f="title" data-ph="Название">${title}</h1>
    ${lead}
    ${ctas ? `<div class="hero-cta">${ctas}</div>` : ""}
    ${cloud ? `<div class="cs-cloud${zoom ? " zoom" : ""}${h.cloudStyle === "cutout" ? " cutout" : ""}"${zoom ? ` style="--zoom:${zoom}"` : ""}${giftKeys.length
      ? ` data-gifts="strip" data-base="/gift-catalog/"` : ` aria-hidden="true"`}><div class="cs-cloud-track">${cloud + cloudImg(true)}</div></div>`
      : `<div class="show-media cs-hero-cover">${coverHTML(p)}</div>`}`;
  $("#projBlocks").innerHTML = blocksHTML(p.page, false);
  $("#projContact").hidden = (p.page || []).some((b) => b.type === "next" && (EDITOR || b.visible !== false));
}

let cvAvailable = {};
function renderContact() {
  const t = UI[lang];
  const cvBtn = (k, label) => cvAvailable[k]
    ? `<a class="btn${k === "en" ? " ghost" : ""}" href="${PROFILE.cv[k]}" download="Anton-Egorov-CV-${k.toUpperCase()}.pdf">${esc(label)} ↓</a>` : "";
  const btns = cvBtn("ru", t.cvRu) + cvBtn("en", t.cvEn);
  $("#cvLinks").innerHTML = btns || `<span class="btn quiet" aria-disabled="true">${esc(t["cv.soon"])}</span>`;
  $("#channels").innerHTML = PROFILE.channels.filter((c) => c.href).map((c) =>
    `<a class="channel" href="${esc(c.href)}" target="_blank" rel="noopener">
      <span>${esc(c.name)}</span><b>${esc(c.handle)}</b><i>↗</i>
    </a>`).join("");
  $("#areas").innerHTML = areasHTML(true);
}

/* ---------------- block style (site.json / project.page → block.style) ---------------- */
// { bg: card|band|glow|accent, space: 0|s|l, pt, pb (px, instead of space), align: left|center, w: narrow|wide, h: s|l,
//   accent: blue|teal|white, anim: false, gaps: { "<text key>": px added to the distance below that text } }
// set as data-s-* attributes on the [data-block] element (rules: end of style.css); built-in home sections stay
// in the DOM between renders, so every pass clears what the previous one set
const STYLE_KEYS = ["bg", "space", "pt", "pb", "align", "w", "h", "accent", "anim"];

// Distance below a text (style.gaps). The key is the same for every copy of a text in a block: list items share one
// (items.2.t → items.*.t), so all the cards of a block stay alike. Above 600px the value is exact, narrower it shrinks
// down to 60% — the same rule as pt/pb in style.css.
const gapKey = (el) => el.dataset.gap || el.dataset.f?.replace(/\.\d+\./g, ".*.") || el.dataset.i18n;
const gapScale = () => Math.min(1, Math.max(.6, innerWidth / 600));
const nextShown = (el) => {
  let n = el.nextElementSibling;
  while (n && (n.matches(".edit-bar, .edit-add") || getComputedStyle(n).display === "none")) n = n.nextElementSibling;
  return n;
};
function setGap(el, delta) {
  el.style.marginBottom = el.style.display = "";
  el.toggleAttribute("data-gapped", !!delta);
  if (!delta) return;
  const cs = getComputedStyle(el);
  if (cs.display === "none") return;
  if (cs.display === "inline") el.style.display = "inline-block"; // margins don't move inline text
  const mb = parseFloat(cs.marginBottom) || 0, d = delta * gapScale(), next = nextShown(el);
  if (/flex|grid/.test(getComputedStyle(el.parentElement).display)) { el.style.marginBottom = `${mb + d}px`; return; }
  // plain flow: the margin collapses with the next element's top margin, so aim at the distance itself
  const mt = next ? parseFloat(getComputedStyle(next).marginTop) || 0 : 0, want = Math.max(mb, mt) + d;
  el.style.marginBottom = `${want >= mt ? want : want - mt}px`;
}
let gapStyles = new Map();
function applyGaps() {
  document.querySelectorAll("[data-gapped]").forEach((el) => setGap(el, 0));
  document.querySelectorAll("main [data-block]").forEach((blk) => {
    const gaps = gapStyles.get(blk.dataset.block)?.gaps;
    if (!gaps) return;
    blk.querySelectorAll("[data-gap], [data-f], [data-i18n]").forEach((el) => {
      if (gaps[gapKey(el)] && el.closest("[data-block]") === blk) setGap(el, gaps[gapKey(el)]);
    });
  });
}
let gapResize = 0;
addEventListener("resize", () => { clearTimeout(gapResize); gapResize = setTimeout(applyGaps, 150); });

function styleBlocks(list) {
  const by = new Map((list || []).map((b) => [b.id, b.style]));
  gapStyles = by;
  document.querySelectorAll("main [data-block]").forEach((el) => {
    const st = by.get(el.dataset.block) || {};
    for (const k of STYLE_KEYS) {
      const v = st[k];
      if (v === undefined || v === "") el.removeAttribute(`data-s-${k}`);
      else el.setAttribute(`data-s-${k}`, String(v));
    }
    for (const k of ["pt", "pb"]) {
      if (st[k] === undefined) el.style.removeProperty(`--s-${k}`);
      else el.style.setProperty(`--s-${k}`, st[k]);
    }
    if (st.anim === false) el.querySelectorAll(".reveal").forEach((r) => r.classList.add("in"));
  });
  applyGaps();
}

/* ---------------- reveal on scroll ---------------- */

const io = "IntersectionObserver" in window
  ? new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -8% 0px", threshold: 0.12 })
  : null;
let firstRender = !EDITOR;
function watchReveal() {
  document.querySelectorAll(".reveal:not(.in)").forEach((el) => {
    // after a language switch (or in the editor) the content is rebuilt; don't replay the entrance
    if (!io || !firstRender) el.classList.add("in"); else io.observe(el);
  });
  firstRender = false;
}

function render() {
  const t = UI[lang];
  document.documentElement.lang = lang;
  const gone = new Set(SITE?.hiddenText || []); // home texts deleted in the editor: "block:key"
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const v = t[el.dataset.i18n];
    if (v != null && el !== document.activeElement) el.textContent = v;
    const blk = el.closest("[data-block]");
    el.hidden = !!blk && gone.has(`${blk.dataset.block}:${el.dataset.i18n}`);
  });
  document.documentElement.classList.add("i18n-ready");
  applyLinks();
  if (PAGE === "home") pickHeroGift();
  $("#lang").dataset.lang = agent ? "agent" : lang; // ring around the active RUS / ENG / AGENT
  $("#lang").querySelectorAll("[data-l]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.l === $("#lang").dataset.lang));
  const cvTop = $("#cvTop"); // header "CV ↓": the résumé in the current language
  if (cvTop && PROFILE.cv?.[lang]) {
    cvTop.href = PROFILE.cv[lang];
    cvTop.download = PROFILE.guestSessionKey ? PROFILE.cv[lang].split("/").pop() : `Anton-Egorov-CV-${lang.toUpperCase()}.pdf`;
  }
  if (PAGE === "home") renderHome();
  if (PAGE === "projects") renderProjects();
  if (PAGE === "project") renderProject();
  if (PAGE === "contact") renderContact();
  if (PAGE === "home") styleBlocks(SITE.blocks);
  if (PAGE === "project") {
    const pr = EDITOR ? EDITOR.project() : PROJECTS.find((x) => x.id === new URLSearchParams(location.search).get("id"));
    styleBlocks([...(pr?.page || []), { id: "_head", style: pr?.style }]); // _head: the project head has only gaps
  }
  watchReveal();
  watchVideos();
  window.Gifts?.mount(document, { lang, editor: !!EDITOR }); // gift widgets (project.html loads gifts.js)
  window.Novel?.mount(document, { lang, editor: !!EDITOR }); // novel players (project.html loads novel.js)
  if (!EDITOR) setupRail();
  setupExports();
  setupScrollBoxes();
  if (EDITOR) decorateForEditor();
  renderAgent();
}

/* ---------------- step rail that follows the scroll (block rail with «stop») ---------------- */
// When the rail reaches the header, the same rail (circles, lines, titles; no descriptions) stays under the header until
// the block with the «stop» anchor. The step whose block has been reached lights up; a click scrolls to it.
let rail = null;
function setupRail() {
  rail?.dock.remove();
  rail = null;
  const pipe = document.querySelector("main .gc-pipe[data-stop]");
  if (!pipe || !pipe.querySelector("li[data-anchor]")) return;
  const dock = document.createElement("nav");
  dock.className = "gc-dock";
  dock.setAttribute("aria-label", lang === "ru" ? "Шаги" : "Steps");
  const copy = pipe.cloneNode(true);
  copy.querySelectorAll("li").forEach((li) => {
    li.classList.add("in");
    li.querySelectorAll("span:not(.gc-step)").forEach((x) => x.remove());
  });
  dock.append(copy);
  document.body.append(dock);
  const lis = [...pipe.querySelectorAll("li[data-anchor]")], twins = [...copy.querySelectorAll("li[data-anchor]")];
  const offset = () => ($(".top")?.offsetHeight || 0) + dock.offsetHeight + 12;
  const go = (li) => {
    const el = document.getElementById(li.dataset.anchor);
    if (!el) return;
    const top = el.getBoundingClientRect().top + parseFloat(getComputedStyle(el).paddingTop) + scrollY - offset();
    scrollTo({ top, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  [...lis, ...twins].forEach((li) => li.addEventListener("click", () => go(li)));
  rail = { dock, copy, pipe, lis, twins, offset, stop: pipe.dataset.stop, on: -2 };
  railScroll();
}
function railScroll() {
  if (!rail) return;
  const { dock, copy, pipe, lis, twins, offset, stop } = rail;
  const head = $(".top")?.offsetHeight || 0, off = offset(), r = pipe.getBoundingClientRect();
  dock.style.top = `${head}px`;
  copy.style.width = `${r.width}px`;
  const end = document.getElementById(stop);
  // wide: the rail takes over right where it is; narrow: the page shows a vertical list, it comes after the list
  const passed = matchMedia("(max-width: 960px)").matches ? r.bottom < head : r.top <= head + 8;
  dock.classList.toggle("on", passed && (!end || end.getBoundingClientRect().top > off));
  let on = -1;
  lis.forEach((li, i) => {
    const el = document.getElementById(li.dataset.anchor);
    if (el && el.getBoundingClientRect().top + parseFloat(getComputedStyle(el).paddingTop) <= off + 40) on = i;
  });
  if (on === rail.on) return;
  rail.on = on;
  [lis, twins].forEach((list) => list.forEach((li, i) => li.classList.toggle("on", i === on)));
}
addEventListener("scroll", () => requestAnimationFrame(railScroll), { passive: true });
addEventListener("resize", () => requestAnimationFrame(railScroll));

// a chain video can show a piece of the file: data-from, data-to in seconds, looped
document.addEventListener("timeupdate", (e) => {
  const v = e.target;
  if (!v.dataset?.to) return;
  const from = +v.dataset.from || 0;
  if (v.currentTime < from - .1 || v.currentTime >= +v.dataset.to) v.currentTime = from;
}, true);

/* ---------------- export animation (block export) ---------------- */
// Preview → shrinks into a file → the file goes into the script → bars one by one, files appear → the last bar packs them into the folder.
// 5 s later it repeats with the next gift (block field keys; empty — any gift with video and sound); off screen it waits until it is back.
// In the editor and with reduced motion: the final picture right away.
const xWait = (ms) => new Promise((r) => setTimeout(r, ms));
async function runExport(x) {
  const run = (x._run = (x._run || 0) + 1), live = () => x._run === run;
  const rows = [...x.querySelectorAll(".gc-x-row")], tiles = [...x.querySelectorAll(".gc-x-tile")], video = x.querySelector("video");
  const mov = x.querySelector(".gc-x-mov"), script = x.querySelector(".gc-x-script");
  x.classList.remove("done", "packed", "shrink", "running");
  rows.forEach((r) => r.classList.remove("run", "ok"));
  tiles.forEach((t) => t.classList.remove("on"));
  if (video.readyState) video.currentTime = 0;
  video.play().catch(() => {});
  await xWait(2400); if (!live()) return;
  x.classList.add("shrink");
  await xWait(800); if (!live()) return;
  video.pause();
  const a = mov.getBoundingClientRect(), b = script.getBoundingClientRect(), fly = mov.cloneNode(true);
  fly.classList.add("fly");
  Object.assign(fly.style, { left: `${a.left - x.getBoundingClientRect().left}px`, top: `${a.top - x.getBoundingClientRect().top}px` });
  x.append(fly);
  await fly.animate([{ translate: "0 0", scale: 1, opacity: 1 },
    { translate: `${b.left + b.width / 2 - a.left - a.width / 2}px ${b.top + b.height / 2 - a.top - a.height / 2}px`, scale: .4, opacity: .2 }],
    { duration: 750, easing: "cubic-bezier(.5,0,.3,1)", fill: "forwards" }).finished;
  fly.remove();
  if (!live()) return;
  x.classList.add("running");
  for (const row of rows) {
    row.classList.add("run");
    await xWait(row.classList.contains("last") ? 1500 : 1150); if (!live()) return;
    row.classList.remove("run");
    row.classList.add("ok");
    if (row.dataset.tile) tiles[+row.dataset.tile]?.classList.add("on");
    if (row.classList.contains("last")) x.classList.add("packed");
    await xWait(180); if (!live()) return;
  }
  x.classList.remove("running");
  x.classList.add("done");
  await xWait(5000); if (!live()) return;
  const gift = await xNextGift(x); if (!live()) return;
  if (gift) {
    video.src = imgSrc(`/gift-catalog/${SAFARI ? gift.full_mov_safari : gift.full_webm}`);
    x.querySelector(".gc-x-folder").textContent = `${gift.id.replace(/_3d$/, "")}/`;
    document.querySelectorAll(".unbox[data-auto]:not(.open)").forEach(boxFromExport); // the box holds the gift just shown
  }
  if (x._seen) runExport(x); else x._wait = true;
}
// gifts in turn, without the one already in the block; if the list fails to load, that one just repeats
async function xNextGift(x) {
  x._gifts ||= fetch("/gift-catalog/gifts.json").then((r) => r.json()).then((d) => {
    const keys = x.dataset.keys ? x.dataset.keys.split(",") : [];
    const ok = d.items.filter((g) => g.full_webm && g.sound);
    const list = keys.length ? keys.map((k) => ok.find((g) => g.key === k)).filter(Boolean)
      : ok.map((g) => [Math.random(), g]).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
    const cur = x.querySelector("video").currentSrc;
    return list.filter((g) => !cur.includes(g.key));
  }).catch(() => []);
  const list = await x._gifts;
  if (!list.length) return null;
  x._giftAt = (x._giftAt ?? -1) + 1;
  return list[x._giftAt % list.length];
}
const xView = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((e) => {
  const x = e.target;
  x._seen = e.isIntersecting;
  if (!e.isIntersecting) return;
  if (!x._started || x._wait) { x._started = true; x._wait = false; runExport(x); }
}), { threshold: .45 }) : null;
function setupExports() {
  document.querySelectorAll(".gc-x").forEach((x) => {
    const final = () => {
      x._run = (x._run || 0) + 1;
      x.classList.add("shrink", "packed", "done");
      x.querySelectorAll(".gc-x-row").forEach((r) => r.classList.add("ok"));
      x.querySelectorAll(".gc-x-tile").forEach((t) => t.classList.add("on"));
    };
    if (EDITOR || !xView || matchMedia("(prefers-reduced-motion: reduce)").matches) return final();
    xView.observe(x);
  });
}

/* ---------------- AGENT: the site as Markdown (llms.txt, written by tools/bake.py) ---------------- */

let agentText = null;
// the Markdown stays as it is, only the [label](url) labels become links
const linkMd = (s) => esc(s).replace(/\[([^\]\n]+)\]\(((?:https?:|mailto:)[^)\s]+)\)/g, '[<a href="$2" target="_blank" rel="noopener">$1</a>]($2)');
function renderAgent() {
  document.documentElement.classList.toggle("agent", agent);
  let view = $("#agentView");
  if (!agent) { if (view) view.hidden = true; return; }
  if (!view) {
    view = document.createElement("section");
    view.id = "agentView";
    view.className = "agent-view";
    view.innerHTML = `<div class="agent-bar"><span>llms.txt · the site as Markdown for AI agents</span>
      <button class="btn ghost small" type="button">Copy Markdown</button>
      <a class="btn quiet small" href="llms.txt" target="_blank" rel="noopener">Raw ↗</a></div><pre></pre>`;
    const copy = view.querySelector("button");
    copy.addEventListener("click", () => navigator.clipboard?.writeText(agentText || "").then(() => {
      copy.textContent = "Copied ✓";
      setTimeout(() => { copy.textContent = "Copy Markdown"; }, 1500);
    }));
    $(".top").after(view);
  }
  view.hidden = false;
  scrollTo({ top: 0, behavior: "instant" });
  if (agentText != null) return;
  const pre = view.querySelector("pre");
  pre.textContent = "Loading llms.txt…";
  fetch("llms.txt", { cache: "no-cache" })
    .then((r) => (r.ok ? r.text() : Promise.reject(r.status)))
    .then((s) => { agentText = s; pre.innerHTML = linkMd(s); })
    .catch(() => { pre.textContent = "llms.txt is not available right now."; });
}

function setProjects(data) {
  CATEGORIES = [{ id: "all", ru: "Все", en: "All" }, ...data.categories];
  PROJECTS = data.projects.filter((p) => p.visible !== false);
  if (!CATEGORIES.some((c) => c.id === filter)) filter = "all";
}

/* ---------------- visual editor (inside admin.html) ---------------- */

const EDITABLE = (() => {
  const d = document.createElement("div");
  d.contentEditable = "plaintext-only";
  return d.contentEditable === "plaintext-only" ? "plaintext-only" : "true";
})();

function decorateForEditor() {
  document.querySelectorAll("[data-i18n], [data-f]").forEach((el) => {
    if (el.closest(".top")) return; // header tabs stay plain; nav labels are edited in the side panel
    el.contentEditable = EDITABLE;
    el.spellcheck = false;
  });
  // every block gets a bar (settings · move · hide or delete) and a "+ блок" under it that inserts a block after it
  document.querySelectorAll("[data-block]").forEach((el) => {
    el.querySelectorAll(":scope > .edit-bar, :scope > .edit-add").forEach((x) => x.remove());
    const id = el.dataset.block;
    const info = EDITOR.blockInfo(id);
    const btn = (act, label, title) => `<button type="button" data-act="${act}" title="${title}">${label}</button>`;
    el.insertAdjacentHTML("afterbegin", `<div class="edit-bar" data-for="${esc(id)}" contenteditable="false">${
      btn("open", `${esc(info.name)} · настроить`, "Настройки блока")}${
      info.movable ? btn("up", "↑", "Выше") + btn("down", "↓", "Ниже") : ""}${
      info.removable ? btn("del", "✕", "Удалить блок") : info.hideable ? btn("vis", info.hidden ? "показать" : "скрыть", "Показывать на сайте") : ""}</div>`);
    el.insertAdjacentHTML("beforeend",
      `<button type="button" class="edit-add" data-for="${esc(id)}" data-act="add" contenteditable="false" title="Добавить блок ниже">+ блок</button>`);
  });
}

function bootEditor() {
  document.documentElement.classList.add("editing");
  // ✕ over a text inside a block: delete that text, or the whole list item it sits in (a card, a step, a button);
  // on the home page the built-in texts (data-i18n) are deleted too — they stay in site.json, just not shown
  const del = document.createElement("div");
  del.className = "edit-del";
  del.contentEditable = "false";
  document.body.appendChild(del);
  let delFor = null, delTimer = 0;
  const hideDel = () => { del.classList.remove("on"); delFor = null; };

  // Strip under a hovered text: drag it to change the distance to what follows, double click — back to as designed
  const gapBar = document.createElement("div");
  gapBar.className = "edit-gap";
  gapBar.contentEditable = "false";
  gapBar.title = "Тянуть — изменить отступ до следующего элемента, двойной клик — как было";
  gapBar.innerHTML = "<span></span>";
  document.body.appendChild(gapBar);
  let gapFor = null, gapDrag = null;
  const hideGap = () => { gapBar.classList.remove("on"); gapFor = null; };
  const gapOf = (el) => ({ id: el.closest("[data-block]").dataset.block, key: gapKey(el) });
  const gapBetween = (el) => { const n = nextShown(el); return n ? n.getBoundingClientRect().top - el.getBoundingClientRect().bottom : null; };
  const placeGap = () => {
    const r = gapFor.getBoundingClientRect(), { id, key } = gapOf(gapFor), real = gapBetween(gapFor);
    const d = gapDrag ? gapDrag.delta : EDITOR.getGap(id, key);
    gapBar.style.left = `${r.left + scrollX}px`;
    gapBar.style.top = `${r.bottom + scrollY}px`;
    gapBar.style.width = `${r.width}px`;
    gapBar.firstChild.textContent = real != null ? `↕ ${Math.round(real)} px` : `↕ ${d > 0 ? "+" : ""}${Math.round(d)} px`;
    gapBar.classList.toggle("set", !!d);
  };
  const gapApply = (el, delta) => {
    const blk = el.closest("[data-block]"), key = gapKey(el);
    blk.querySelectorAll("[data-gap], [data-f], [data-i18n]").forEach((o) => {
      if (gapKey(o) === key && o.closest("[data-block]") === blk) setGap(o, delta);
    });
  };
  gapBar.addEventListener("pointerdown", (e) => {
    if (!gapFor) return;
    e.preventDefault();
    gapBar.setPointerCapture(e.pointerId);
    const { id, key } = gapOf(gapFor), delta = EDITOR.getGap(id, key), real = gapBetween(gapFor);
    gapDrag = { y: e.clientY, from: delta, delta, id, key, min: real != null ? delta - real / gapScale() : -Infinity };
    gapBar.classList.add("drag");
    hideDel();
  });
  gapBar.addEventListener("pointermove", (e) => {
    if (!gapDrag) return;
    gapDrag.delta = Math.round(Math.max(gapDrag.min, gapDrag.from + (e.clientY - gapDrag.y) / gapScale()));
    gapApply(gapFor, gapDrag.delta);
    placeGap();
  });
  const gapEnd = () => {
    if (!gapDrag) return;
    const { id, key, delta, from } = gapDrag;
    gapDrag = null;
    gapBar.classList.remove("drag");
    if (delta !== from) EDITOR.setGap(id, key, delta);
    if (gapFor) placeGap();
  };
  gapBar.addEventListener("pointerup", gapEnd);
  gapBar.addEventListener("pointercancel", gapEnd);
  gapBar.addEventListener("dblclick", () => {
    if (!gapFor) return;
    const { id, key } = gapOf(gapFor);
    EDITOR.setGap(id, key, 0);
    gapApply(gapFor, 0);
    placeGap();
  });

  document.addEventListener("mouseover", (e) => {
    clearTimeout(delTimer);
    if (gapDrag || e.target.closest(".edit-del, .edit-gap")) return;
    const gapEl = e.target.closest(".top nav") ? null : e.target.closest("[data-block] [data-gap], [data-block] [data-f], [data-block] [data-i18n]");
    if (gapEl && gapEl !== gapFor) { gapFor = gapEl; placeGap(); gapBar.classList.add("on"); }
    const tab = e.target.closest(".top nav a[data-i18n]"); // header tab: taken off the header (site.navHidden)
    const el = tab || e.target.closest("[data-block] [data-f], [data-block] [data-i18n]");
    const ok = el && (tab || (el.dataset.f ? EDITOR.blockInfo(el.closest("[data-block]").dataset.block).removable : PAGE === "home"));
    if (!ok) { delTimer = setTimeout(() => { hideDel(); if (!gapEl) hideGap(); }, 300); return; }
    if (el === delFor) return;
    delFor = el;
    del.innerHTML = tab ? `<button type="button" data-del="tab" title="Убрать вкладку из шапки (вернуть — «Общие настройки»)">✕ вкладка</button>`
      : `<button type="button" data-del="field" title="Удалить этот текст">✕ текст</button>${
      /\.\d+\.[^.]+$/.test(el.dataset.f || "") ? `<button type="button" data-del="item" title="Удалить весь пункт">✕ пункт</button>` : ""}`;
    const r = el.getBoundingClientRect();
    del.classList.toggle("below", !!tab);
    del.style.left = `${(tab ? r.left + r.width / 2 : r.right) + scrollX}px`;
    del.style.top = `${(tab ? r.bottom : r.top) + scrollY}px`;
    del.classList.add("on");
  });

  const sync = () => {
    hideDel();
    hideGap();
    lang = EDITOR.lang;
    applySite(EDITOR.draft);
    setProjects(EDITOR.projects());
    render();
  };
  window.siteEdit = { refresh: sync };

  document.addEventListener("click", (e) => {
    const d = e.target.closest(".edit-del button");
    if (d && delFor) {
      e.preventDefault();
      const el = delFor;
      hideDel();
      if (d.dataset.del === "tab") return EDITOR.removeTab(el.dataset.i18n);
      const id = el.closest("[data-block]").dataset.block;
      if (el.dataset.i18n) EDITOR.removeText(id, el.dataset.i18n);
      else EDITOR.removeField(id, el.dataset.f, d.dataset.del === "item");
      return;
    }
    const b = e.target.closest(".edit-bar button, .edit-add");
    if (b) { e.preventDefault(); EDITOR.blockAction(b.closest("[data-for]").dataset.for, b.dataset.act); return; }
    if (e.target.closest("a, #lang, .chip")) e.preventDefault(); // no navigation while editing
  }, true);
  document.addEventListener("input", (e) => {
    const el = e.target.closest?.("[data-f], [data-i18n]");
    if (!el) return;
    const val = el.innerText.replace(/\n{3,}/g, "\n\n").replace(/\n+$/, ""); // line breaks are kept (Shift+Enter)
    if (el.dataset.f) { // a block field: data-block = which block ("_head" = the project itself), data-f = path in it
      EDITOR.onField(el.closest("[data-block]").dataset.block, el.dataset.f, val, el.hasAttribute("data-raw"));
      return;
    }
    const key = el.dataset.i18n;
    // the same text can appear twice on the page (e.g. the CV button) — keep the copies in step
    document.querySelectorAll(`[data-i18n="${key}"]`).forEach((o) => { if (o !== el) o.textContent = val; });
    EDITOR.onText(key, val);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || !e.target.closest?.("[data-i18n], [data-f]")) return;
    e.preventDefault();
    if (e.shiftKey) document.execCommand("insertLineBreak"); // Shift+Enter — new line, Enter — done
    else e.target.blur();
  });
  document.addEventListener("paste", (e) => {
    if (!e.target.closest?.("[data-i18n], [data-f]")) return;
    e.preventDefault();
    document.execCommand("insertText", false, e.clipboardData.getData("text/plain") || "");
  });
  sync();
  EDITOR.ready();
}

// stack chips: click shows a short tooltip; the ticker stays paused while it is open
function setupStackTips() {
  const box = $("#stack");
  if (!box) return;
  const tip = document.createElement("div");
  tip.className = "stack-tip";
  tip.setAttribute("role", "tooltip");
  document.body.append(tip);
  let cur = null;
  const hide = () => { tip.classList.remove("on"); box.classList.remove("hold"); cur = null; };
  const show = (el) => {
    if (cur === el) return hide();
    cur = el;
    tip.innerHTML = `<b>${esc(el.textContent)}</b>${esc(el.dataset.tip)}`;
    const r = el.getBoundingClientRect();
    tip.style.left = `${Math.min(Math.max(r.left + r.width / 2, 140), innerWidth - 140)}px`;
    tip.style.top = `${r.top}px`;
    tip.classList.add("on");
    box.classList.add("hold");
  };
  box.addEventListener("click", (e) => {
    const el = e.target.closest("span[data-tip]");
    if (el) { e.stopPropagation(); show(el); }
  });
  box.addEventListener("keydown", (e) => {
    const el = e.target.closest?.("span[data-tip]");
    if (el && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); show(el); }
  });
  document.addEventListener("click", hide);
  addEventListener("scroll", () => cur && hide(), { passive: true });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && cur) hide(); });
}

// The gift in the hero box: a random one of site.blocks[hero].gifts (admin → «Первый экран»; empty — any gift with an
// animation from /gift-catalog/gifts.json), never the same as on the previous visit. Picked again only when the list changes.
let heroGiftList = null;
function pickHeroGift() {
  const img = $(".hero .unbox-gift");
  const list = SITE?.blocks?.find((b) => b.id === "hero")?.gifts || [];
  if (!img || !SITE || heroGiftList === list.join()) return;
  heroGiftList = list.join();
  pickBoxGift(img, list);
}
function pickBoxGift(img, list) {
  const keys = list.length ? Promise.resolve(list)
    : fetch("/gift-catalog/gifts.json").then((r) => r.json()).then((d) => d.items.filter((g) => g.preview_webm).map((g) => g.key)).catch(() => []);
  keys.then((ks) => {
    if (!ks.length) return;
    const last = store.get("heroGift"), pool = ks.length > 1 ? ks.filter((k) => k !== last) : ks;
    const k = pool[Math.floor(Math.random() * pool.length)];
    store.set("heroGift", k);
    img.src = `/gift-catalog/assets/thumbs/${k}.webp`;
  });
}

// Block unbox on a project page: the same box, closed from the start, alone on a full screen. Its gift: the block's list
// if set, otherwise the one shown in the export block above it (it follows that block), otherwise a random one.
// Scrolling down until the box is at the middle of the screen opens it once per load (a click opens it any time). The page holds still while it opens, so the box stays in
// view; the overlay of gifts.js locks the page after that. No gesture here: browsers may keep the sound off until the
// visitor has clicked something on the page. A jump by a link or the rail, passing the box, doesn't open it.
const boxesOpened = new Set();
let boxesY = 0, boxesClick = 0;
function boxFromExport(box) {
  if (box.dataset.keys) return false;
  let el = box.closest(".pb"), video = null;
  while (!video && (el = el?.previousElementSibling)) video = el.querySelector(".gc-x video");
  const key = video?.getAttribute("src").match(/([^/?]+)\.(?:webm|mov)/)?.[1];
  if (key) box.querySelector(".unbox-gift").src = `/gift-catalog/assets/thumbs/${key}.webp`;
  return !!key;
}
function setupScrollBoxes() {
  document.querySelectorAll(".unbox[data-auto]").forEach((box) => {
    boxFromExport(box) || pickBoxGift(box.querySelector(".unbox-gift"), box.dataset.keys ? box.dataset.keys.split(",") : []);
    box.setAttribute("aria-label", lang !== "en" ? "Открыть подарок" : "Open the gift");
    if (EDITOR) return;
    setupUnbox(box);
    box.addEventListener("click", () => boxesOpened.add(box.dataset.auto));
  });
}
function scrollBoxes() {
  const down = scrollY > boxesY, now = performance.now();
  boxesY = scrollY;
  document.querySelectorAll(".unbox[data-auto]").forEach((box) => {
    const r = box.getBoundingClientRect();
    if (boxesOpened.has(box.dataset.auto) || EDITOR) return;
    if (r.top > innerHeight || r.bottom <= 0) { box._seen = 0; return; }
    box._seen ||= now; // it has had time to appear (.reveal) before it opens
    if (!down || now - box._seen < 700 || now - boxesClick < 1500 || r.top + r.height / 2 > innerHeight * .52) return;
    if (!window.Gifts || document.body.classList.contains("locked") || !box.querySelector(".unbox-gift").getAttribute("src")) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.body.classList.add("locked");
    box.click();
  });
}
addEventListener("scroll", () => requestAnimationFrame(scrollBoxes), { passive: true });
document.addEventListener("click", () => { boxesClick = performance.now(); }, true);

// Box above the hero title (layers in index.html, states in style.css). On every load it starts open and empty:
// the "Anton Egorov" cursor (as in guest.js) brings the gift, drops it in, the lid comes down from above.
// Hover — the lid floats up and to the right (amplitude eases in/out, no jump at start or end).
// Click — the lid flies off up-right, the gift rises out of the box, hangs half a second, grows and fades out, and then
// its animation opens in the overlay of gifts.js (as in the Virtual Gifts catalog); the overlay closes — the gift
// sinks back in, the lid lands. Every move starts where it is.
function setupUnbox(box) {
  if (!box) return;
  const [back, front] = box.querySelectorAll(".unbox-l:not(.unbox-lid)");
  const lid = box.querySelector(".unbox-lid"), gift = box.querySelector(".unbox-gift");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = matchMedia("(hover: hover)").matches;
  const label = () => {
    box.setAttribute("aria-label", document.documentElement.lang !== "en" ? "Открыть подарок" : "Open the gift");
  };
  new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  label();

  // hover peek: h — how much of it (0..1, eases toward the target), s — the up-right swing
  let h = 0, target = 0, phase = 0, last = 0, raf = 0, busy = false;
  const anims = new Map();
  const idle = () => !busy && !anims.has(lid) && !box.classList.contains("open");
  const stopPeek = () => { cancelAnimationFrame(raf); raf = 0; h = 0; phase = 0; last = 0; target = 0; lid.style.transform = ""; };
  const tick = (now) => {
    const dt = Math.min((now - (last || now)) / 1000, 0.05);
    last = now;
    h += (target - h) * Math.min(1, dt * 5);
    phase += dt * Math.PI * 2 / 1.6;
    if (target === 0 && h < 0.002) return stopPeek();
    const s = (1 - Math.cos(phase)) / 2;
    lid.style.transform = `translate(${4 * s * h}%, ${-(6 + 8 * s) * h}%) rotate(${6 * s * h}deg)`;
    raf = requestAnimationFrame(tick);
  };
  const hover = (on) => {
    target = on && canHover && !reduce && idle() ? 1 : 0;
    if (target && !raf) raf = requestAnimationFrame(tick);
  };
  box.addEventListener("pointerenter", () => hover(true));
  box.addEventListener("pointerleave", () => hover(false));
  box.addEventListener("focus", () => box.matches(":focus-visible") && hover(true));
  box.addEventListener("blur", () => hover(false));

  // a layer's move: from where it is right now (mid-animation too) unless `from` is given
  const play = (el, frames, { duration, delay = 0, easing, from }) => {
    const cs = getComputedStyle(el);
    const now = { transform: cs.transform, opacity: cs.opacity };
    anims.get(el)?.cancel();
    if (el === lid) stopPeek();
    const a = el.animate(from ? [from, ...frames] : [now, ...frames],
      { duration: reduce ? 1 : duration, delay: reduce ? 0 : delay, easing, fill: "both" });
    anims.set(el, a);
    return a;
  };
  // closed again: hand the layers back to CSS (same pose, so nothing moves), hover peek can start
  const settle = (a) => a.finished.then(() => {
    if (anims.get(lid) !== a || box.classList.contains("open")) return;
    [back, front, lid].forEach((el) => { anims.get(el)?.cancel(); anims.delete(el); });
    if (box.matches(":hover")) hover(true);
  }).catch(() => {});
  const landLid = (delay) => settle(play(lid, [{ transform: "none", opacity: 1 }],
    { duration: 800, delay, easing: "cubic-bezier(.22, .61, .36, 1)", from: { transform: "translateY(-60%)", opacity: 0 } }));

  const ease = "cubic-bezier(.4, 0, .35, 1)";
  const RISE = 1000, HANG = 500, FADE = 600; // the gift comes out, hangs, grows and fades — then the overlay
  if (window.Gifts) Gifts.warmUp();
  box.addEventListener("click", () => {
    if (busy) return;
    const key = (gift.getAttribute("src").match(/thumbs\/([^/]+)\.webp/) || [])[1];
    if (!key || !window.Gifts) return;
    busy = true;
    hover(false);
    // guest.js: the CV doesn't arrive while the gift plays (window.giftPlaying, "giftdone"); one already on screen
    // turns into the background — blurred and dimmed under the gift (body.gift-bg, style.css)
    window.giftPlaying = true;
    document.body.classList.add("gift-bg");
    const restore = () => { // the overlay closes: the box rises back, the gift is inside again, the lid lands
      document.body.classList.remove("gift-bg", "locked"); // locked: a box opened by scrolling (setupScrollBoxes)
      box.classList.remove("open");
      anims.get(gift)?.cancel();
      anims.delete(gift);
      [back, front].forEach((el) => play(el, [{ transform: "none", opacity: 1 }],
        { duration: 600, easing: "cubic-bezier(.22, .61, .36, 1)" }));
      gift.animate([{ opacity: 0 }, { opacity: 1 }], { duration: reduce ? 1 : 400, delay: reduce ? 0 : 200, fill: "backwards" });
      landLid(reduce ? 0 : 300);
      setTimeout(() => {
        busy = false;
        window.giftPlaying = false;
        dispatchEvent(new Event("giftdone"));
      }, reduce ? 0 : 1100);
    };
    Gifts.play(key, { delay: reduce ? 0 : RISE + HANG + FADE, returnFocus: box, onClose: restore });
    if (reduce) return;
    box.classList.add("open"); // the gift rises out of the box (CSS transition)
    // the box bottom sinks and fades right away, so it never covers the rising gift
    [back, front].forEach((el) => play(el, [{ transform: "translateY(40%)", opacity: 0 }],
      { duration: 400, easing: "cubic-bezier(.3, 0, .6, 1)" }));
    play(lid, [
      { transform: "translate(39%, -79%) rotate(24deg)", opacity: 1, offset: 0.55 },
      { transform: "translate(71%, -144%) rotate(44deg)", opacity: 0 },
    ], { duration: 1400, easing: ease });
    setTimeout(() => play(gift, [{ transform: "translateY(-8%) scale(3.4)", opacity: 0 }],
      { duration: FADE, easing: "cubic-bezier(.5, 0, .9, .6)" }), RISE + HANG);
  });

  // delivery: on every load, when the box is on screen and the tab is visible
  if (reduce || box.dataset.auto) return; // a box opened by scrolling arrives closed
  busy = true;
  box.classList.add("empty");
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting || document.hidden) return;
    io.disconnect();
    setTimeout(deliver, 700);
  }, { threshold: 0.6 });
  io.observe(box);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && box.classList.contains("empty")) { io.disconnect(); io.observe(box); }
  });

  function deliver() {
    if (!box.classList.contains("empty")) return;
    box.classList.replace("empty", "deliver");
    const cur = document.createElement("div");
    cur.className = "guest-cursor";
    cur.setAttribute("aria-hidden", "true");
    cur.innerHTML = `<svg viewBox="0 0 20 22"><path d="M2 2l15 7.5-6.5 1.8L7.6 18z"/></svg><b>Anton Egorov</b>`;
    box.append(cur);

    // in the gift's own frame (its spot just above the opening = 0,0); the cursor holds its lower-right part
    const B = box.getBoundingClientRect(), gw = gift.offsetWidth, gh = gift.offsetHeight;
    const hx = gift.offsetLeft + gw * 0.78, hy = gift.offsetTop + gh * 0.14;
    const sx = -B.left - gw - 60, sy = -90, cx = sx * 0.35, cy = -190;
    const at = (x, y) => {
      gift.style.transform = `translate(${x}px, ${y}px) translateY(-48%) scale(1.08)`;
      cur.style.transform = `translate(${x + hx}px, ${y + hy}px)`;
    };
    const easeOut = (t) => 1 - Math.pow(1 - t, 3);
    const bez = (a, b, c, t) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c;
    let t0 = null;
    const fly = (now) => {
      t0 ??= now;
      const t = Math.min((now - t0) / 2000, 1), e = easeOut(t);
      const w = Math.sin(t * Math.PI * 3) * 6 * (1 - t);
      at(bez(sx, cx, 0, e) + w, bez(sy, cy, 0, e) - w / 2);
      if (t < 1) requestAnimationFrame(fly); else setTimeout(release, 250);
    };
    const release = () => {
      box.classList.replace("deliver", "lidless"); // the gift falls in (its CSS transition), the lid stays hidden
      gift.style.transform = "";
      setTimeout(() => {
        landLid(0); // its first frame (above, transparent) holds from this very frame — no flash in place
        box.classList.remove("lidless");
        busy = false;
        label();
      }, 450);
      let l0 = null;
      const leave = (now) => {
        l0 ??= now;
        const t = Math.min((now - l0) / 1200, 1), e = t * t;
        cur.style.transform = `translate(${hx + sx * 0.8 * e}px, ${hy - 220 * e}px)`;
        if (t < 1) requestAnimationFrame(leave); else cur.remove();
      };
      requestAnimationFrame(leave);
    };
    requestAnimationFrame(fly);
  }
}

// "back to top": appears after scrolling down one screen, smooth scroll up (instant with reduced motion)
// ---- mini chat: the feedback-chat component (repo feedback-chat, loaded from its Pages) ----
// CV, channels and the Worker address come from site.json (profile.cv / channels / chat.endpoint);
// the chat follows <html lang>, which render() sets. Not in ?edit.
function startChat() {
  if (startChat.on || EDITOR) return;
  startChat.on = true;
  window.FEEDBACK_CHAT = {
    endpoint: PROFILE.chat?.endpoint || "",
    name: { ru: "Антон Егоров", en: "Anton Egorov" },
    initials: "AE",
    button: { ru: "Написать Антону", en: "Message Anton" },
    cv: PROFILE.cv,
    channels: PROFILE.channels,
    texts: {
      ru: {
        hello: "Привет! Я мини-ассистент Антона. Чем помочь?",
        askFeedback: "Что понравилось, что нет? Пишите как есть — Антон прочитает в Telegram.",
        askQuestion: "Какой вопрос? Про проект, сотрудничество, стек — что угодно.",
        sent: "Готово, Антон уже получил сообщение.",
      },
      en: {
        hello: "Hi! I'm Anton's mini assistant. How can I help?",
        askFeedback: "What worked, what didn't? Be honest — Anton reads it in Telegram.",
        askQuestion: "What would you like to ask? A project, collaboration, the stack — anything.",
        askContact: "How can Anton reach you back? Telegram, email — or skip.",
        sent: "Done — Anton already has your message.",
      },
    },
  };
  const s = document.createElement("script");
  s.src = "https://eyeanton.github.io/feedback-chat/chat.js";
  document.body.append(s);
}

function setupToTop() {
  const btn = document.createElement("button");
  btn.className = "to-top";
  btn.type = "button";
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  const label = () => { btn.ariaLabel = btn.title = lang === "ru" ? "Наверх" : "Back to top"; };
  label();
  btn.addEventListener("click", () => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
  });
  document.body.append(btn);
  const update = () => btn.classList.toggle("on", scrollY > innerHeight * 0.8);
  addEventListener("scroll", update, { passive: true });
  update();
  return label;
}

// covers of a case — the head belt (.cs-cloud without gifts) and the grid (.cs-covers): a click zooms the cover in
// from its place over the darkened, blurred page (like the gift overlay); the full-size copy from covers/full/ next
// to it replaces the small one when it loads. A click anywhere or Esc puts it back.
function setupCoverZoom() {
  const SEL = ".cs-cloud:not([data-gifts]) img, .cs-covers img";
  const ease = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1;
  let lb = null;
  // where the picture stands open: centred, up to 1024px, inside 90% of the screen
  const fit = (r) => {
    const a = r.width / r.height, W = Math.min(1024, innerWidth * 0.9, innerHeight * 0.88 * a), H = W / a;
    return { W, H, L: (innerWidth - W) / 2, T: (innerHeight - H) / 2 };
  };
  const toSource = (r, f) => `translate(${r.left + r.width / 2 - (f.L + f.W / 2)}px, ${r.top + r.height / 2 - (f.T + f.H / 2)}px) scale(${r.width / f.W})`;
  function open(src) {
    const r = src.getBoundingClientRect(), f = fit(r);
    lb = document.createElement("div");
    lb.className = "lb";
    lb.innerHTML = `<img alt="${esc(src.alt || "")}" src="${esc(src.currentSrc || src.src)}" style="left:${f.L}px;top:${f.T}px;width:${f.W}px;height:${f.H}px">`;
    const img = lb.firstElementChild;
    img.style.transform = toSource(r, f);
    lb.source = src;
    lb.fit = f;
    document.body.append(lb);
    const big = src.src.replace(/\/covers\/([^/]+)$/, "/covers/full/$1");
    if (big !== src.src) {
      const pre = new Image();
      pre.onload = () => { img.src = big; };
      pre.src = big;
    }
    requestAnimationFrame(() => requestAnimationFrame(() => { lb.classList.add("open"); img.style.transform = "none"; }));
  }
  function close() {
    if (!lb) return;
    const b = lb, r = b.source.getBoundingClientRect();
    lb = null;
    b.classList.remove("open");
    if (r.width) b.firstElementChild.style.transform = toSource(r, b.fit);
    setTimeout(() => b.remove(), 450 * ease);
  }
  document.addEventListener("click", (e) => {
    if (lb) return close();
    const img = e.target.closest(SEL);
    if (img) open(img);
  });
  addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
}

if (PAGE) {
  document.documentElement.classList.add("js");
  // a reload starts at the top: no restored scroll, no jump to a #якорь left in the address by a header tab
  if (performance.getEntriesByType?.("navigation")[0]?.type === "reload") {
    history.scrollRestoration = "manual";
    if (location.hash.length > 1 && !location.hash.startsWith("#cat=")) history.replaceState(null, "", location.pathname + location.search);
    scrollTo({ top: 0, behavior: "instant" });
  }
  $("#year").textContent = new Date().getFullYear();
  setupStackTips();
  setupUnbox($(".hero .unbox"));
  setupCardLinks();
  setupTryCovers();

  if (EDITOR) {
    bootEditor();
  } else {
    const toTopLabel = setupToTop();
    setupCoverZoom();
    $("#lang").addEventListener("click", (e) => { // RUS / ENG / AGENT: the clicked one is chosen
      const pick = e.target.closest("[data-l]")?.dataset.l;
      if (!pick || pick === (agent ? "agent" : lang)) return;
      agent = pick === "agent";
      if (!agent) lang = pick;
      store.set("lang", lang);
      store.set("view", agent ? "agent" : "");
      if (!agent && location.hash === "#agent") history.replaceState(null, "", location.pathname + location.search);
      render();
      toTopLabel();
    });
    if (PAGE === "projects") {
      $("#filters").addEventListener("click", (e) => {
        const b = e.target.closest(".chip");
        if (!b) return;
        filter = b.dataset.cat;
        history.replaceState(null, "", filter === "all" ? location.pathname : `#cat=${filter}`);
        render();
      });
    }

    const checkCv = () => Promise.all(Object.entries(PROFILE.cv).map(([k, url]) =>
      fetch(url, { method: "HEAD", cache: "no-cache" })
        .then((r) => { cvAvailable[k] = r.ok; })
        .catch(() => { cvAvailable[k] = false; })));

    Promise.all([loadSite(), fetch("projects.json", { cache: "no-cache" }).then((r) => r.json())])
      .then(async ([, data]) => {
        const off = offPage(`${PAGE}.html`);
        if (off) { location.replace("./" + off); return; }
        if (PAGE === "contact") await checkCv();
        setProjects(data);
        render();
        // the home page is built after load: jump to #якорь (from another page) once the blocks are in place
        if (location.hash.length > 1 && PAGE === "home") {
          try { document.querySelector(location.hash)?.scrollIntoView({ behavior: "instant" }); } catch {}
        }
        if (typeof startGuest === "function") startGuest();
        if (typeof startChat === "function") startChat();
      })
      .catch((err) => {
        console.error(err);
        document.documentElement.classList.add("i18n-ready");
        const box = $("#grid") || $("#showcase") || $("#channels") || $("#projHead");
        if (box) box.textContent = "Could not load the page content.";
      });
  }
}

(() => {
  "use strict";
  const gallery = document.querySelector("#generative-video");
  const player = document.querySelector("#poster-player");
  if (!gallery || !player?.showModal) return;

  const video = player.querySelector("video");
  const title = player.querySelector("h2");
  const error = player.querySelector(".poster-error");
  const direct = error.querySelector("a");
  let trigger;
  const tiles = [...gallery.querySelectorAll("a[data-video-tile]")];
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const canHover = matchMedia("(hover: hover) and (pointer: fine)");
  const visible = new Map();
  const peek = document.createElement("video");
  peek.className = "poster-preview";
  peek.setAttribute("aria-hidden", "true");
  peek.muted = true;
  peek.defaultMuted = true;
  peek.setAttribute("muted", "");
  peek.playsInline = true;
  peek.loop = true;
  peek.preload = "none";
  let active;
  let hovered;

  function stopPreview() {
    if (!active) return;
    // A detached element must also pause; otherwise Safari may continue decoding it.
    active = undefined;
    peek.pause();
    peek.classList.remove("is-playing");
    peek.remove();
    peek.removeAttribute("src");
    peek.load();
  }

  function syncPreview() {
    const candidates = tiles.filter(tile => (visible.get(tile) || 0) >= .55);
    const best = candidates.includes(hovered) ? hovered : candidates[0];
    if (player.open || document.hidden || reducedMotion.matches || navigator.connection?.saveData || !best) {
      stopPreview();
      return;
    }
    if (active === best) return;
    stopPreview();
    const full = new URL(best.href);
    if (full.origin !== location.origin || !/^\/assets\/video\/[a-z0-9-]+\.mp4$/.test(full.pathname)) return;
    active = best;
    peek.src = full.pathname.replace(/\.mp4$/, "-preview.mp4");
    best.querySelector("img").after(peek);
    peek.play().catch(() => {});
  }

  if ("IntersectionObserver" in window) {
    peek.addEventListener("playing", () => {
      if (active && !peek.paused) peek.classList.add("is-playing");
    });
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) visible.set(entry.target, entry.intersectionRatio);
      syncPreview();
    }, { threshold: [0, .55, 1] });
    for (const tile of tiles) {
      observer.observe(tile);
      tile.addEventListener("pointerenter", event => {
        if (!canHover.matches || event.pointerType === "touch") return;
        hovered = tile;
        syncPreview();
      });
      tile.addEventListener("pointerleave", () => {
        if (hovered === tile) hovered = undefined;
        syncPreview();
      });
    }
    reducedMotion.addEventListener?.("change", syncPreview);
    document.addEventListener("visibilitychange", syncPreview);
  }

  gallery.addEventListener("click", event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const tile = event.target.closest("a[data-video-tile]");
    if (!tile || !gallery.contains(tile) || player.open) return;
    const url = new URL(tile.href);
    if (url.origin !== location.origin || !/^\/assets\/video\/[a-z0-9-]+\.mp4$/.test(url.pathname)) return;
    const poster = tile.querySelector("img");
    trigger = tile;
    title.textContent = tile.querySelector("[data-poster-title]").textContent;
    direct.href = url.href;
    error.hidden = true;
    video.poster = poster.currentSrc || poster.src;
    video.src = url.href;
    player.showModal();
    stopPreview();
    player.querySelector(".poster-close").focus();
    event.preventDefault();
    // A direct, intentional tile activation is the only thing that starts playback.
    video.play().catch(() => { if (player.open) error.hidden = false; });
  });

  player.querySelector(".poster-close").addEventListener("click", () => player.close());
  player.addEventListener("keydown", event => {
    if (event.key !== "Escape" || !player.open) return;
    event.preventDefault();
    player.close();
  }, { capture: true });
  video.addEventListener("error", () => { if (player.open) error.hidden = false; });
  player.addEventListener("close", () => {
    video.pause();
    video.removeAttribute("src");
    video.removeAttribute("poster");
    video.load();
    if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    trigger = undefined;
    syncPreview();
  });
  player.addEventListener("click", event => {
    if (event.target !== player) return;
    const bounds = player.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) player.close();
  });
})();

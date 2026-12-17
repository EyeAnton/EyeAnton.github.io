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
    player.querySelector(".poster-close").focus();
    event.preventDefault();
    // A direct, intentional tile activation is the only thing that starts playback.
    video.play().catch(() => { if (player.open) error.hidden = false; });
  });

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
  });
  player.addEventListener("click", event => {
    if (event.target !== player) return;
    const bounds = player.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) player.close();
  });
})();

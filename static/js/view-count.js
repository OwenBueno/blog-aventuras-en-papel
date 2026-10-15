/**
 * Page view counter — calls Cloudflare Pages Function /api/views
 * Counts once per browser tab session per path (sessionStorage).
 */
(function () {
  var el = document.querySelector("[data-view-count]");
  if (!el) return;

  var path = window.location.pathname || "/";
  if (path.length > 1 && path.endsWith("/")) {
    // keep trailing slash as Hugo permalinks use it
  }

  var storageKey = "vc:" + path;
  var alreadyCounted = false;
  try {
    alreadyCounted = sessionStorage.getItem(storageKey) === "1";
  } catch (e) {
    /* private mode */
  }

  var url =
    "/api/views?path=" +
    encodeURIComponent(path) +
    (alreadyCounted ? "&read=1" : "");

  el.hidden = false;
  el.classList.add("is-loading");

  fetch(url, { credentials: "same-origin", cache: "no-store" })
    .then(function (res) {
      if (!res.ok) throw new Error("views " + res.status);
      return res.json();
    })
    .then(function (data) {
      var n = typeof data.count === "number" ? data.count : 0;
      el.querySelector(".view-count__num").textContent = formatCount(n);
      el.classList.remove("is-loading");
      el.classList.add("is-ready");
      if (!alreadyCounted) {
        try {
          sessionStorage.setItem(storageKey, "1");
        } catch (e) {
          /* ignore */
        }
      }
    })
    .catch(function () {
      // Local Hugo / API not bound yet — keep chip visible with em dash
      el.classList.remove("is-loading");
      el.classList.add("is-unavailable");
    });

  function formatCount(n) {
    try {
      return new Intl.NumberFormat("es-MX").format(n);
    } catch (e) {
      return String(n);
    }
  }
})();

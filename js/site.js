/* JDM Consultants — privacy-friendly visit tracking (no cookies, no personal data). */
(function () {
  if (navigator.doNotTrack === "1" || /^(localhost|127\.)/.test(location.hostname)) return;
  var ENDPOINT = "/api/collect";
  function send(payload) {
    payload.p = location.pathname.replace(/\.html$/, "").replace(/\/index$/, "/") || "/";
    payload.w = window.innerWidth;
    var body = JSON.stringify(payload);
    if (navigator.sendBeacon && navigator.sendBeacon(ENDPOINT, new Blob([body], { type: "text/plain" }))) return;
    try { fetch(ENDPOINT, { method: "POST", body: body, keepalive: true }); } catch (e) {}
  }
  send({ t: "pageview", r: document.referrer || null });
  document.addEventListener("submit", function (e) {
    var f = e.target;
    if (f && f.getAttribute && f.getAttribute("name") === "quote-request") send({ t: "event", n: "form_submit", r: document.referrer || null });
  }, true);
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href^="tel:"], a[href^="mailto:"]');
    if (a) send({ t: "event", n: "contact_click" });
  }, true);
})();

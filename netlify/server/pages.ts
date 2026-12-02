const head = (title: string) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="robots" content="noindex, nofollow">
<title>${title} — JDM Consultants LLC</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600&family=Barlow:wght@300;400;500;600&family=Barlow+Condensed:wght@500;600;700&display=swap" rel="stylesheet">
<style>
  :root {
    --black:#0E0E0E; --charcoal:#1E1E1E; --mid:#4A4A4A; --muted:#7A7A7A; --border:#E4E1DC;
    --bg:#F9F8F6; --white:#FFF; --orange:#C4540A; --orange-lt:#E8620C; --cream:#F4F1EC; --slate:#5B6B7A;
  }
  * { box-sizing:border-box; margin:0; padding:0; }
  body { font-family:'Barlow',sans-serif; background:var(--bg); color:var(--charcoal); -webkit-font-smoothing:antialiased; }
  .eyebrow { font-family:'Barlow Condensed',sans-serif; font-weight:600; font-size:12px; letter-spacing:.22em; text-transform:uppercase; color:var(--orange); }
  h1 { font-family:'Cormorant Garamond',serif; font-weight:500; color:var(--black); line-height:1.05; }
  button, .btn { font-family:'Barlow Condensed',sans-serif; font-weight:600; letter-spacing:.12em; text-transform:uppercase; font-size:13px; cursor:pointer; }
  :focus-visible { outline:2px solid var(--orange); outline-offset:2px; }
</style>`;

export function loginPage(error?: string) {
  return `${head("Analytics sign in")}
<style>
  body { min-height:100vh; display:grid; place-items:center; padding:24px; background:var(--charcoal); }
  .card { background:var(--white); width:min(100%,420px); padding:48px 40px; border-top:4px solid var(--orange); }
  h1 { font-size:40px; margin:10px 0 8px; }
  p { color:var(--mid); font-weight:300; line-height:1.7; font-size:15px; margin-bottom:28px; }
  label { display:block; font-family:'Barlow Condensed',sans-serif; font-weight:600; font-size:12px; letter-spacing:.16em; text-transform:uppercase; color:var(--mid); margin-bottom:8px; }
  input { width:100%; padding:14px 16px; font:inherit; font-size:16px; border:1px solid var(--border); background:var(--bg); margin-bottom:20px; }
  input:focus { outline:none; border-color:var(--orange); }
  button { width:100%; padding:16px; border:0; background:var(--orange); color:var(--white); transition:background .2s; }
  button:hover { background:var(--orange-lt); }
  .err { background:#FBEDE4; color:#8A3A06; padding:12px 14px; font-size:14px; margin-bottom:20px; border-left:3px solid var(--orange); }
  .back { display:block; text-align:center; margin-top:22px; font-size:13px; color:var(--muted); text-decoration:none; }
  .back:hover { color:var(--orange); }
</style>
</head>
<body>
  <form class="card" method="POST" action="/api/analytics/login">
    <div class="eyebrow">JDM Consultants</div>
    <h1>Site Analytics</h1>
    <p>Enter the dashboard password to view visitor and quote-request activity.</p>
    ${error ? `<div class="err" role="alert">${error}</div>` : ""}
    <label for="password">Password</label>
    <input id="password" name="password" type="password" autocomplete="current-password" required autofocus>
    <button type="submit">View Dashboard</button>
    <a class="back" href="/">← Back to website</a>
  </form>
</body>
</html>`;
}

export function dashboardPage() {
  return `${head("Analytics")}
<style>
  header { background:var(--charcoal); color:var(--white); padding:28px 48px; display:flex; align-items:flex-end; justify-content:space-between; gap:24px; flex-wrap:wrap; }
  header h1 { color:var(--white); font-size:40px; margin-top:6px; }
  .controls { display:flex; gap:10px; align-items:center; flex-wrap:wrap; }
  .range { display:flex; border:1px solid #3A3A3A; }
  .range button { background:transparent; color:#BDBDBD; border:0; padding:10px 16px; }
  .range button[aria-pressed="true"] { background:var(--orange); color:var(--white); }
  .range button:hover:not([aria-pressed="true"]) { color:var(--white); }
  .ghost { background:transparent; border:1px solid #3A3A3A; color:#BDBDBD; padding:10px 16px; }
  .ghost:hover { color:var(--white); border-color:var(--white); }
  main { padding:36px 48px 64px; max-width:1360px; margin:0 auto; }
  .kpis { display:grid; grid-template-columns:repeat(5,1fr); gap:1px; background:var(--border); border:1px solid var(--border); margin-bottom:28px; }
  .kpi { background:var(--white); padding:22px 24px; }
  .kpi .label { font-family:'Barlow Condensed',sans-serif; font-weight:600; font-size:12px; letter-spacing:.16em; text-transform:uppercase; color:var(--muted); }
  .kpi .value { font-family:'Cormorant Garamond',serif; font-size:44px; font-weight:500; color:var(--black); line-height:1.1; margin-top:6px; font-variant-numeric:tabular-nums; }
  .kpi.accent .value { color:var(--orange); }
  .delta { font-size:13px; color:var(--muted); margin-top:2px; font-variant-numeric:tabular-nums; }
  .delta.up { color:#2E7D4F; } .delta.down { color:#B23B1E; }
  .panel { background:var(--white); border:1px solid var(--border); padding:24px; }
  .panel h2 { font-family:'Barlow Condensed',sans-serif; font-weight:600; font-size:14px; letter-spacing:.16em; text-transform:uppercase; color:var(--black); margin-bottom:4px; }
  .panel .sub { font-size:13px; color:var(--muted); margin-bottom:18px; }
  .chart-panel { margin-bottom:28px; }
  .legend { display:flex; gap:18px; font-size:13px; color:var(--mid); margin-bottom:10px; }
  .legend span::before { content:""; display:inline-block; width:10px; height:10px; margin-right:6px; vertical-align:-1px; background:var(--c); }
  .chart { position:relative; height:280px; }
  .chart svg { width:100%; height:100%; overflow:visible; }
  .tip { position:absolute; pointer-events:none; background:var(--charcoal); color:var(--white); padding:10px 12px; font-size:13px; line-height:1.5; white-space:nowrap; opacity:0; transition:opacity .12s; transform:translate(-50%,-110%); }
  .tip b { font-family:'Barlow Condensed',sans-serif; letter-spacing:.08em; text-transform:uppercase; font-size:12px; color:#CFCFCF; font-weight:600; }
  .grid { display:grid; grid-template-columns:repeat(3,1fr); gap:28px; margin-bottom:28px; }
  .grid.two { grid-template-columns:1.4fr 1fr; }
  .bars { list-style:none; display:flex; flex-direction:column; gap:10px; }
  .bars li { display:grid; grid-template-columns:1fr auto; gap:4px 12px; font-size:14px; }
  .bars .name { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; color:var(--charcoal); }
  .bars .num { font-variant-numeric:tabular-nums; color:var(--mid); text-align:right; }
  .bars .track { grid-column:1 / -1; height:6px; background:var(--cream); }
  .bars .fill { height:100%; background:var(--slate); }
  .bars.orange .fill { background:var(--orange); }
  table { width:100%; border-collapse:collapse; font-size:14px; }
  th { text-align:left; font-family:'Barlow Condensed',sans-serif; font-weight:600; font-size:12px; letter-spacing:.14em; text-transform:uppercase; color:var(--muted); padding:0 10px 10px 0; border-bottom:1px solid var(--border); }
  td { padding:10px 10px 10px 0; border-bottom:1px solid var(--cream); color:var(--charcoal); }
  .tag { display:inline-block; font-family:'Barlow Condensed',sans-serif; font-weight:600; font-size:11px; letter-spacing:.1em; text-transform:uppercase; padding:3px 8px; background:var(--cream); color:var(--mid); }
  .tag.form { background:#FBEDE4; color:var(--orange); }
  .empty { color:var(--muted); font-size:14px; padding:12px 0; }
  .note { font-size:13px; color:var(--muted); line-height:1.7; max-width:760px; }
  .loading main { opacity:.5; transition:opacity .2s; }
  @media (max-width:1100px) { .kpis { grid-template-columns:repeat(3,1fr); } .grid { grid-template-columns:1fr 1fr; } .grid.two { grid-template-columns:1fr; } }
  @media (max-width:700px) { header, main { padding-left:20px; padding-right:20px; } .kpis { grid-template-columns:1fr 1fr; } .grid { grid-template-columns:1fr; } .kpi .value { font-size:36px; } }
</style>
</head>
<body class="loading">
<header>
  <div>
    <div class="eyebrow">JDM Consultants · Private</div>
    <h1>Site Analytics</h1>
  </div>
  <div class="controls">
    <div class="range" role="group" aria-label="Date range">
      <button data-days="7">7 days</button>
      <button data-days="30" aria-pressed="true">30 days</button>
      <button data-days="90">90 days</button>
      <button data-days="365">12 mo</button>
    </div>
    <a class="btn ghost" href="/" style="text-decoration:none">View site</a>
    <form method="POST" action="/api/analytics/logout"><button class="ghost" type="submit">Sign out</button></form>
  </div>
</header>
<main>
  <section class="kpis" id="kpis" aria-live="polite"></section>

  <section class="panel chart-panel">
    <h2>Traffic over time</h2>
    <div class="sub" id="chart-sub">Daily unique visitors and page views</div>
    <div class="legend"><span style="--c:var(--orange)">Visitors</span><span style="--c:var(--slate)">Page views</span><span style="--c:var(--black)">Quote requests</span></div>
    <div class="chart" id="chart"><div class="tip" id="tip"></div></div>
  </section>

  <section class="grid">
    <div class="panel"><h2>Top pages</h2><div class="sub">Page views</div><ul class="bars" id="pages"></ul></div>
    <div class="panel"><h2>Traffic sources</h2><div class="sub">Visitors by referring site</div><ul class="bars" id="referrers"></ul></div>
    <div class="panel"><h2>Locations</h2><div class="sub">Visitors by country</div><ul class="bars" id="countries"></ul></div>
  </section>

  <section class="grid">
    <div class="panel"><h2>Devices</h2><div class="sub">Visitors by device type</div><ul class="bars" id="devices"></ul></div>
    <div class="panel"><h2>Browsers</h2><div class="sub">Visitors by browser</div><ul class="bars" id="browsers"></ul></div>
    <div class="panel"><h2>Quote request sources</h2><div class="sub">Where form submitters came from</div><ul class="bars orange" id="conversions"></ul></div>
  </section>

  <section class="panel" style="margin-bottom:28px">
    <h2>Recent activity</h2>
    <div class="sub">Latest quote requests and contact clicks</div>
    <div id="recent"></div>
  </section>

  <p class="note">Privacy-friendly tracking: no cookies are set for visitors and no IP addresses are stored. A visitor is counted once per day using an anonymous ID that resets every day, so "visitors" over multiple days counts daily unique visits. Your own visits are not counted while you're signed in to this dashboard. Bots and crawlers are filtered out.</p>
</main>

<script>
(() => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
  const fmt = (n) => Number(n || 0).toLocaleString("en-US");
  const PAGE_NAMES = { "/": "Home", "/projects": "Projects", "/thanks": "Thank you (after quote request)" };
  let days = 30;

  function delta(cur, prev) {
    if (!prev) return cur ? '<div class="delta">New this period</div>' : '<div class="delta">—</div>';
    const pct = Math.round(((cur - prev) / prev) * 100);
    const cls = pct > 0 ? "up" : pct < 0 ? "down" : "";
    return '<div class="delta ' + cls + '">' + (pct > 0 ? "▲ " : pct < 0 ? "▼ " : "") + Math.abs(pct) + "% vs previous " + days + "d</div>";
  }

  function renderKpis(t, p) {
    const rate = (x) => (x.visitors ? (x.submissions / x.visitors) * 100 : 0);
    const cur = rate(t), prev = rate(p);
    const items = [
      ["Visitors", fmt(t.visitors), delta(t.visitors, p.visitors)],
      ["Page views", fmt(t.pageviews), delta(t.pageviews, p.pageviews)],
      ["Quote requests", fmt(t.submissions), delta(t.submissions, p.submissions), true],
      ["Conversion rate", cur.toFixed(1) + "%", '<div class="delta">' + prev.toFixed(1) + "% previous " + days + "d</div>"],
      ["Pages / visit", t.visitors ? (t.pageviews / t.visitors).toFixed(1) : "0", delta(t.visitors ? t.pageviews / t.visitors : 0, p.visitors ? p.pageviews / p.visitors : 0)],
    ];
    $("kpis").innerHTML = items.map(([l, v, d, a]) =>
      '<div class="kpi' + (a ? " accent" : "") + '"><div class="label">' + l + '</div><div class="value">' + v + "</div>" + d + "</div>").join("");
  }

  function renderBars(id, rows, labeler) {
    const el = $(id);
    if (!rows.length) { el.innerHTML = '<li class="empty">No data yet</li>'; return; }
    const max = Math.max(...rows.map((r) => r.value));
    el.innerHTML = rows.map((r) => {
      const name = labeler ? labeler(r.label) : r.label;
      return '<li><span class="name" title="' + esc(name) + '">' + esc(name) + '</span><span class="num">' + fmt(r.value) +
        '</span><span class="track"><span class="fill" style="display:block;width:' + Math.max(2, (r.value / max) * 100) + '%"></span></span></li>';
    }).join("");
  }

  function renderChart(daily) {
    const box = $("chart"), tip = $("tip");
    box.querySelector("svg")?.remove();
    const W = box.clientWidth, H = box.clientHeight, L = 40, R = 8, T = 10, B = 26;
    const iw = W - L - R, ih = H - T - B, n = daily.length;
    const max = Math.max(4, ...daily.map((d) => Math.max(d.pageviews, d.visitors)));
    const step = Math.pow(10, Math.floor(Math.log10(max))) / (max / Math.pow(10, Math.floor(Math.log10(max))) < 2.5 ? 2 : 1);
    const top = Math.ceil(max / step) * step;
    const x = (i) => L + (n === 1 ? iw / 2 : (i / (n - 1)) * iw);
    const y = (v) => T + ih - (v / top) * ih;
    const bw = Math.max(1, Math.min(18, (iw / n) * 0.55));
    let g = "";
    for (let v = 0; v <= top; v += step) {
      g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#ECE9E4"/>' +
           '<text x="' + (L - 8) + '" y="' + (y(v) + 4) + '" text-anchor="end" font-size="11" fill="#7A7A7A">' + fmt(v) + "</text>";
    }
    const every = Math.ceil(n / Math.max(2, Math.floor(iw / 70)));
    daily.forEach((d, i) => {
      if (i % every === 0 || i === n - 1) {
        const dt = new Date(d.day + "T12:00:00");
        g += '<text x="' + x(i) + '" y="' + (H - 6) + '" text-anchor="middle" font-size="11" fill="#7A7A7A">' +
             dt.toLocaleDateString("en-US", { month: "short", day: "numeric" }) + "</text>";
      }
    });
    const bars = daily.map((d, i) => '<rect x="' + (x(i) - bw / 2) + '" y="' + y(d.pageviews) + '" width="' + bw + '" height="' + (T + ih - y(d.pageviews)) + '" fill="#5B6B7A" opacity=".35"/>').join("");
    const line = daily.map((d, i) => (i ? "L" : "M") + x(i) + "," + y(d.visitors)).join("");
    const area = line + "L" + x(n - 1) + "," + (T + ih) + "L" + x(0) + "," + (T + ih) + "Z";
    const subs = daily.map((d, i) => d.submissions ? '<circle cx="' + x(i) + '" cy="' + y(d.visitors) + '" r="5" fill="#0E0E0E" stroke="#fff" stroke-width="2"/>' : "").join("");
    const svg = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Daily visitors and page views">' + g + bars +
      '<path d="' + area + '" fill="#C4540A" opacity=".08"/><path d="' + line + '" fill="none" stroke="#C4540A" stroke-width="2.25" stroke-linejoin="round"/>' + subs +
      '<line id="hair" y1="' + T + '" y2="' + (T + ih) + '" stroke="#0E0E0E" stroke-dasharray="3 3" opacity="0"/>' +
      '<rect x="' + L + '" y="' + T + '" width="' + iw + '" height="' + ih + '" fill="transparent" id="hit"/></svg>';
    box.insertAdjacentHTML("afterbegin", svg);
    const hit = box.querySelector("#hit"), hair = box.querySelector("#hair");
    hit.addEventListener("mousemove", (e) => {
      const r = box.getBoundingClientRect();
      const i = Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left - L) / iw) * (n - 1))));
      const d = daily[i];
      hair.setAttribute("x1", x(i)); hair.setAttribute("x2", x(i)); hair.setAttribute("opacity", ".4");
      tip.innerHTML = "<b>" + new Date(d.day + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }) +
        "</b><br>" + fmt(d.visitors) + " visitors<br>" + fmt(d.pageviews) + " page views" + (d.submissions ? "<br>" + d.submissions + " quote request" + (d.submissions > 1 ? "s" : "") : "");
      tip.style.left = Math.min(Math.max(x(i), 80), W - 80) + "px"; tip.style.top = y(Math.max(d.visitors, d.pageviews)) + "px"; tip.style.opacity = 1;
    });
    hit.addEventListener("mouseleave", () => { tip.style.opacity = 0; hair.setAttribute("opacity", "0"); });
  }

  function renderRecent(rows) {
    if (!rows.length) { $("recent").innerHTML = '<div class="empty">No quote requests or contact clicks in this period yet.</div>'; return; }
    const label = { form_submit: ["Quote request", "form"], contact_click: ["Contact click", ""] };
    $("recent").innerHTML = '<table><thead><tr><th>When</th><th>Action</th><th>Page</th><th>Source</th><th>Location</th><th>Device</th></tr></thead><tbody>' +
      rows.map((r) => {
        const [txt, cls] = label[r.name] || [r.name, ""];
        return "<tr><td>" + esc(r.at) + '</td><td><span class="tag ' + cls + '">' + esc(txt) + "</span></td><td>" + esc(PAGE_NAMES[r.path] || r.path) +
          "</td><td>" + esc(r.referrer) + "</td><td>" + esc(r.country) + "</td><td>" + esc(r.device) + "</td></tr>";
      }).join("") + "</tbody></table>";
  }

  let last;
  async function load() {
    document.body.classList.add("loading");
    try {
      const res = await fetch("/api/analytics/stats?days=" + days, { credentials: "same-origin" });
      if (res.status === 401) { location.reload(); return; }
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      last = data;
      renderKpis(data.totals, data.previous);
      $("chart-sub").textContent = "Daily unique visitors and page views · last " + days + " days";
      renderChart(data.daily);
      renderBars("pages", data.pages, (p) => PAGE_NAMES[p] ? PAGE_NAMES[p] + "  (" + p + ")" : p);
      renderBars("referrers", data.referrers);
      renderBars("countries", data.countries);
      renderBars("devices", data.devices, (d) => d.charAt(0).toUpperCase() + d.slice(1));
      renderBars("browsers", data.browsers);
      renderBars("conversions", data.conversions);
      renderRecent(data.recent);
    } catch (err) {
      $("kpis").innerHTML = '<div class="kpi" style="grid-column:1/-1"><div class="label">Could not load analytics</div><div class="delta">' + esc(err.message) + "</div></div>";
    } finally {
      document.body.classList.remove("loading");
    }
  }

  document.querySelectorAll(".range button").forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll(".range button").forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
    days = Number(b.dataset.days); load();
  }));
  let rt; window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => last && renderChart(last.daily), 150); });
  load();
})();
</script>
</body>
</html>`;
}

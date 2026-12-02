import type { Config, Context } from "@netlify/server";
import { sql } from "drizzle-orm";
import { createHmac, timingSafeEqual } from "node:crypto";
import { db } from "../../db/index.ts";
import { events } from "../../db/schema.ts";
import { dashboardPage, loginPage } from "./pages.ts";

const COOKIE = "jdm_analytics";
const SESSION_DAYS = 30;
const TZ = "America/New_York";
const BOT_RE = /bot|crawl|spider|slurp|preview|headless|lighthouse|pingdom|uptime|monitor|curl|wget|python|axios|node-fetch/i;

const secret = () => process.env.ANALYTICS_PASSWORD ?? "";
const hmac = (value: string) => createHmac("sha256", secret()).update(value).digest("hex");

function safeEqual(a: string, b: string) {
  const ha = Buffer.from(hmac(`cmp:${a}`));
  const hb = Buffer.from(hmac(`cmp:${b}`));
  return timingSafeEqual(ha, hb);
}

function getCookie(req: Request, name: string) {
  const header = req.headers.get("cookie") ?? "";
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return v.join("=");
  }
  return null;
}

function isAuthed(req: Request) {
  if (!secret()) return false;
  const token = getCookie(req, COOKIE);
  if (!token) return false;
  const [expires, sig] = token.split(".");
  if (!expires || !sig || Number(expires) < Date.now()) return false;
  return safeEqual(sig, hmac(`session:${expires}`));
}

function sessionCookie() {
  const expires = Date.now() + SESSION_DAYS * 86400_000;
  const value = `${expires}.${hmac(`session:${expires}`)}`;
  return `${COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESSION_DAYS * 86400}`;
}

const html = (body: string, status = 200, headers: Record<string, string> = {}) =>
  new Response(body, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "x-robots-tag": "noindex, nofollow",
      ...headers,
    },
  });

const redirect = (location: string, headers: Record<string, string> = {}) =>
  new Response(null, { status: 303, headers: { location, "cache-control": "no-store", ...headers } });

function clip(value: unknown, max: number) {
  return typeof value === "string" && value.length > 0 ? value.slice(0, max) : null;
}

function parseUA(ua: string) {
  const device = /ipad|tablet/i.test(ua) ? "tablet" : /mobi|android|iphone/i.test(ua) ? "mobile" : "desktop";
  const browser = /edg\//i.test(ua)
    ? "Edge"
    : /opr\/|opera/i.test(ua)
      ? "Opera"
      : /firefox|fxios/i.test(ua)
        ? "Firefox"
        : /chrome|crios/i.test(ua)
          ? "Chrome"
          : /safari/i.test(ua)
            ? "Safari"
            : "Other";
  return { device, browser };
}

function referrerHost(ref: string | null, siteHost: string) {
  if (!ref) return null;
  try {
    const host = new URL(ref).hostname.replace(/^www\./, "");
    if (!host || host === siteHost.replace(/^www\./, "")) return null;
    return host.slice(0, 200);
  } catch {
    return null;
  }
}

async function collect(req: Request, context: Context) {
  const ua = req.headers.get("user-agent") ?? "";
  // Skip bots and the site owner's own visits (anyone signed in to the dashboard).
  if (!ua || BOT_RE.test(ua) || isAuthed(req)) return new Response(null, { status: 204 });

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(await req.text());
  } catch {
    return new Response("Bad request", { status: 400 });
  }

  const type = body.t === "event" ? "event" : "pageview";
  const name = type === "pageview" ? "pageview" : clip(body.n, 60);
  const path = clip(body.p, 300);
  if (!name || !path || !path.startsWith("/")) return new Response("Bad request", { status: 400 });

  const siteHost = new URL(req.url).hostname;
  const day = new Date().toLocaleDateString("en-CA", { timeZone: TZ });
  // Daily-rotating, non-reversible visitor id. Raw IP and user agent are never stored.
  const visitorHash = hmac(`visitor:${day}:${context.ip ?? ""}:${ua}`).slice(0, 32);
  const { device, browser } = parseUA(ua);
  const width = Number(body.w);

  await db.insert(events).values({
    type,
    name,
    path: path.split("?")[0].split("#")[0] || "/",
    referrer: referrerHost(clip(body.r, 500), siteHost),
    visitorHash,
    country: context.geo?.country?.name ?? null,
    device,
    browser,
    screenWidth: Number.isFinite(width) && width > 0 && width < 10000 ? Math.round(width) : null,
  });

  return new Response(null, { status: 204 });
}

async function stats(req: Request) {
  const url = new URL(req.url);
  const days = Math.min(Math.max(Number(url.searchParams.get("days")) || 30, 1), 365);
  const since = new Date();
  since.setUTCDate(since.getUTCDate() - (days - 1));
  const sinceDay = since.toLocaleDateString("en-CA", { timeZone: TZ });
  const s = async (strings: TemplateStringsArray, ...values: unknown[]) => {
    const result: any = await db.execute(sql(strings, ...(values as any[])));
    return (Array.isArray(result) ? result : result.rows) as Record<string, any>[];
  };

  const range = sql`created_at >= (${sinceDay}::date::timestamp AT TIME ZONE ${TZ})`;

  const [totals, prevTotals, daily, pages, referrers, countries, devices, browsers, conversions, recent] =
    await Promise.all([
      s`SELECT
          count(*) FILTER (WHERE type = 'pageview')::int AS pageviews,
          count(DISTINCT visitor_hash || (created_at AT TIME ZONE ${TZ})::date)::int AS visitors,
          count(*) FILTER (WHERE name = 'form_submit')::int AS submissions,
          count(*) FILTER (WHERE name = 'contact_click')::int AS contact_clicks
        FROM events WHERE ${range}`,
      s`SELECT
          count(*) FILTER (WHERE type = 'pageview')::int AS pageviews,
          count(DISTINCT visitor_hash || (created_at AT TIME ZONE ${TZ})::date)::int AS visitors,
          count(*) FILTER (WHERE name = 'form_submit')::int AS submissions,
          count(*) FILTER (WHERE name = 'contact_click')::int AS contact_clicks
        FROM events
        WHERE created_at >= ((${sinceDay}::date - ${days}::int)::timestamp AT TIME ZONE ${TZ})
          AND created_at < (${sinceDay}::date::timestamp AT TIME ZONE ${TZ})`,
      s`WITH d AS (
          SELECT generate_series(${sinceDay}::date, (now() AT TIME ZONE ${TZ})::date, interval '1 day')::date AS day
        )
        SELECT to_char(d.day, 'YYYY-MM-DD') AS day,
          count(e.id) FILTER (WHERE e.type = 'pageview')::int AS pageviews,
          count(DISTINCT e.visitor_hash)::int AS visitors,
          count(e.id) FILTER (WHERE e.name = 'form_submit')::int AS submissions
        FROM d LEFT JOIN events e ON (e.created_at AT TIME ZONE ${TZ})::date = d.day
        GROUP BY d.day ORDER BY d.day`,
      s`SELECT path AS label, count(*)::int AS value, count(DISTINCT visitor_hash)::int AS visitors
        FROM events WHERE type = 'pageview' AND ${range}
        GROUP BY path ORDER BY value DESC LIMIT 10`,
      s`SELECT coalesce(ref, 'Direct / none') AS label, count(*)::int AS value
        FROM (
          SELECT visitor_hash, (array_agg(referrer ORDER BY created_at) FILTER (WHERE referrer IS NOT NULL))[1] AS ref
          FROM events WHERE type = 'pageview' AND ${range}
          GROUP BY visitor_hash
        ) v
        GROUP BY 1 ORDER BY value DESC LIMIT 10`,
      s`SELECT coalesce(country, 'Unknown') AS label, count(DISTINCT visitor_hash)::int AS value
        FROM events WHERE type = 'pageview' AND ${range}
        GROUP BY 1 ORDER BY value DESC LIMIT 10`,
      s`SELECT coalesce(device, 'unknown') AS label, count(DISTINCT visitor_hash)::int AS value
        FROM events WHERE type = 'pageview' AND ${range}
        GROUP BY 1 ORDER BY value DESC`,
      s`SELECT coalesce(browser, 'Other') AS label, count(DISTINCT visitor_hash)::int AS value
        FROM events WHERE type = 'pageview' AND ${range}
        GROUP BY 1 ORDER BY value DESC`,
      s`SELECT coalesce((SELECT p.referrer FROM events p WHERE p.visitor_hash = e.visitor_hash AND p.type = 'pageview' AND p.referrer IS NOT NULL ORDER BY p.created_at LIMIT 1), 'Direct / none') AS label, count(*)::int AS value
        FROM events e
        WHERE e.name = 'form_submit' AND ${range}
        GROUP BY 1 ORDER BY value DESC LIMIT 10`,
      s`SELECT to_char(created_at AT TIME ZONE ${TZ}, 'Mon DD, HH12:MI AM') AS at, name, path,
          coalesce((SELECT p.referrer FROM events p WHERE p.visitor_hash = e.visitor_hash AND p.type = 'pageview' AND p.referrer IS NOT NULL ORDER BY p.created_at LIMIT 1), 'Direct') AS referrer, coalesce(country, 'Unknown') AS country, device
        FROM events e WHERE e.type = 'event' AND ${range}
        ORDER BY e.created_at DESC LIMIT 15`,
    ]);

  return Response.json(
    {
      days,
      totals: totals[0],
      previous: prevTotals[0],
      daily,
      pages,
      referrers,
      countries,
      devices,
      browsers,
      conversions,
      recent,
    },
    { headers: { "cache-control": "no-store" } },
  );
}

export default async (req: Request, context: Context) => {
  const { pathname } = new URL(req.url);

  try {
    if (pathname === "/api/collect") {
      if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
      return await collect(req, context);
    }

    if (pathname === "/api/analytics/login" && req.method === "POST") {
      const form = await req.formData();
      const password = String(form.get("password") ?? "");
      if (secret() && password && safeEqual(password, secret())) {
        return redirect("/analytics", { "set-cookie": sessionCookie() });
      }
      return html(loginPage("That password didn't match. Try again."), 401);
    }

    if (pathname === "/api/analytics/logout" && req.method === "POST") {
      return redirect("/analytics", { "set-cookie": `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0` });
    }

    if (pathname === "/api/analytics/stats") {
      if (!isAuthed(req)) return Response.json({ error: "Unauthorized" }, { status: 401 });
      return await stats(req);
    }

    if (pathname === "/analytics" || pathname === "/analytics/") {
      return isAuthed(req) ? html(dashboardPage()) : html(loginPage());
    }

    return new Response("Not found", { status: 404 });
  } catch (err) {
    console.error("analytics error", err);
    return Response.json({ error: "Something went wrong" }, { status: 500 });
  }
};

export const config: Config = {
  path: ["/api/collect", "/api/analytics/*", "/analytics", "/analytics/"],
};

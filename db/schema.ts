import { pgTable, bigserial, text, timestamp, integer, index } from "drizzle-orm/pg-core";

// One row per page view or tracked event (e.g. quote form submission).
// No cookies or raw IPs are stored: visitors are identified by a hash that
// rotates daily, so a person can't be followed across days.
export const events = pgTable(
  "events",
  {
    id: bigserial({ mode: "number" }).primaryKey(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    type: text().notNull(), // "pageview" | "event"
    name: text().notNull(), // "pageview" or event name, e.g. "form_submit"
    path: text().notNull(),
    referrer: text(), // referring host only, e.g. "google.com"
    visitorHash: text("visitor_hash").notNull(),
    country: text(),
    device: text(), // "desktop" | "mobile" | "tablet"
    browser: text(),
    screenWidth: integer("screen_width"),
  },
  (t) => [index("events_created_at_idx").on(t.createdAt), index("events_name_idx").on(t.name)],
);

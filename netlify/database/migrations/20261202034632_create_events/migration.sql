CREATE TABLE "events" (
	"id" bigserial PRIMARY KEY,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"type" text NOT NULL,
	"name" text NOT NULL,
	"path" text NOT NULL,
	"referrer" text,
	"visitor_hash" text NOT NULL,
	"country" text,
	"device" text,
	"browser" text,
	"screen_width" integer
);
--> statement-breakpoint
CREATE INDEX "events_created_at_idx" ON "events" ("created_at");--> statement-breakpoint
CREATE INDEX "events_name_idx" ON "events" ("name");
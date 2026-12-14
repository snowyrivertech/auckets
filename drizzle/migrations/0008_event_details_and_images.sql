ALTER TABLE "artists" ADD COLUMN "image_url" text;--> statement-breakpoint
ALTER TABLE "artists" ADD COLUMN "bio" text;--> statement-breakpoint
ALTER TABLE "shows" ADD COLUMN "show_starts_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "shows" ADD COLUMN "image_url" text;--> statement-breakpoint
ALTER TABLE "shows" ADD COLUMN "description" text;--> statement-breakpoint
ALTER TABLE "shows" ADD COLUMN "age_restriction" text;--> statement-breakpoint
ALTER TABLE "venues" ADD COLUMN "address" text;
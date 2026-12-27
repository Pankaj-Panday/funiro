ALTER TABLE "products" ALTER COLUMN "delivery_days" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "products" ADD COLUMN "dispatch_days" integer NOT NULL DEFAULT 1;--> statement-breakpoint
ALTER TABLE "products" ALTER COLUMN "dispatch_days" DROP DEFAULT;
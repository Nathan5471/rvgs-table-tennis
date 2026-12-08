CREATE TYPE "public"."account_type" AS ENUM('admin', 'scorer', 'player');--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "account_type" "account_type" NOT NULL;
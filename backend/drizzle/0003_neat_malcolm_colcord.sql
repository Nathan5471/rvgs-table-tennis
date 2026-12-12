ALTER TABLE "invites" DROP CONSTRAINT "invites_invite_code_unique";--> statement-breakpoint
ALTER TABLE "invites" ADD PRIMARY KEY ("invite_code");--> statement-breakpoint
ALTER TABLE "invites" ADD COLUMN "invite_type" "account_type" NOT NULL;--> statement-breakpoint
ALTER TABLE "invites" DROP COLUMN "id";
CREATE TABLE "invites" (
	"id" serial PRIMARY KEY NOT NULL,
	"invite_code" text NOT NULL,
	"invite_type" "account_type" NOT NULL,
	"expiration_date" text NOT NULL,
	CONSTRAINT "invites_invite_code_unique" UNIQUE("invite_code")
);

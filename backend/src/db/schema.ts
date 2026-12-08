import { pgEnum, pgTable, serial, text } from "drizzle-orm/pg-core";

export const accountTypeEnum = pgEnum("account_type", [
  "admin",
  "scorer",
  "player",
]);
export type AccountType = (typeof accountTypeEnum.enumValues)[number];

export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  accountType: accountTypeEnum("account_type").notNull(),
});

export const invitesTable = pgTable("invites", {
  id: serial("id").primaryKey(),
  inviteCode: text("invite_code").notNull().unique(),
  inviteType: accountTypeEnum("invite_type").notNull(),
  expirationDate: text("expiration_date").notNull(),
});

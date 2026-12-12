import { db } from "../db/db";
import { usersTable, invitesTable } from "../db/schema";
import type { AccountType } from "../db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcrypt";
import crypto from "node:crypto";
import generateToken from "../utils/generateToken";

export const signup = async (req: any, res: any) => {
  const { username, password } = req.body as {
    username: string;
    password: string;
  };

  try {
    const existingUsers = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.username, username))
      .execute();
    if (existingUsers.length > 0) {
      return res.status(400).json({ error: "Username already exists" });
    }
    const firstUser = (await db.$count(usersTable)) == 0;

    const hashedPassword = await bcrypt.hash(password, 10);
    await db.insert(usersTable).values({
      username,
      password: hashedPassword,
      accountType: firstUser ? "admin" : "player",
    });

    return res.status(201).json({ message: "User signed up successfully" });
  } catch (error) {
    console.log("Error signing up user:", error);
    return res.status(500).json({ error: "Failed to signup" });
  }
};

export const signupWithInvite = async (req: any, res: any) => {
  const { username, password } = req.body as {
    username: string;
    password: string;
  };
  const { inviteCode } = req.params as { inviteCode: string };

  try {
    const invite = await db
      .select()
      .from(invitesTable)
      .where(eq(invitesTable.inviteCode, inviteCode))
      .execute();
    if (invite.length === 0) {
      return res.status(400).json({ error: "Invalid invite code" });
    }
    const expired = new Date(invite[0].expirationDate) < new Date();
    if (expired) {
      return res.status(400).json({ error: "Invite code has expired" });
    }

    const existingUsers = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.username, username))
      .execute();
    if (existingUsers.length > 0) {
      return res.status(400).json({ error: "Username already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await db.insert(usersTable).values({
      username,
      password: hashedPassword,
      accountType: invite[0].inviteType,
    });
    await db
      .delete(invitesTable)
      .where(eq(invitesTable.inviteCode, inviteCode))
      .execute();

    return res.status(201).json({ message: "User signed up successfully" });
  } catch (error) {
    console.log("Error signing up user with invite:", error);
    return res.status(500).json({ error: "Failed to signup" });
  }
};

export const login = async (req: any, res: any) => {
  const { username, password } = req.body as {
    username: string;
    password: string;
  };

  try {
    const user = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.username, username))
      .execute();
    if (user.length === 0) {
      return res.status(400).json({ error: "Invalid username or password" });
    }

    const isPasswordCorrect = await bcrypt.compare(password, user[0].password);
    if (!isPasswordCorrect) {
      return res.status(400).json({ error: "Invalid username or password" });
    }

    const token = generateToken(user[0].id);
    res.cookie("token", token, {
      httpOnly: true,
      secure: !process.env.IS_DEV,
      expires: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
    });

    return res.status(200).json({ message: "Login successful" });
  } catch (error) {
    console.log("Error logging in user:", error);
    return res.status(500).json({ error: "Failed to login" });
  }
};

export const updateAccountType = async (req: any, res: any) => {
  const { accountType, userId } = req.body as {
    accountType: AccountType;
    userId: number;
  };

  try {
    const user = req.user;
    if (user.accountType !== "admin") {
      return res.status(403).json({ error: "Unauthorized" });
    }

    const userToUpdate = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, userId))
      .execute();
    if (userToUpdate.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    await db
      .update(usersTable)
      .set({ accountType })
      .where(eq(usersTable.id, userId))
      .execute();
  } catch (error) {
    console.log("Error updating account type:", error);
    return res.status(500).json({ error: "Failed to update account type" });
  }
};

export const inviteUser = async (req: any, res: any) => {
  const { accountType } = req.body as { accountType: AccountType };
  const user = req.user;

  if (user.accountType !== "admin") {
    return res.status(403).json({ error: "Unauthorized" });
  }

  try {
    const expirationDate = new Date();
    expirationDate.setDate(expirationDate.getDate() + 7);
    let inviteCode = "";
    let attempts = 0;
    let created = false;
    while (attempts < 5) {
      attempts++;
      inviteCode = crypto.randomBytes(5).toString("hex").toUpperCase();
      try {
        await db
          .insert(invitesTable)
          .values({
            inviteCode,
            inviteType: accountType,
            expirationDate: expirationDate.toISOString(),
          })
          .execute();
        created = true;
        break;
      } catch (error: any) {
        if (error.code === "23505") {
          continue;
        } else {
          throw error;
        }
      }
    }
    if (!created) {
      return res.status(500).json({ error: "Failed to generate invite" });
    }
    return res.status(201).json({ inviteCode });
  } catch (error) {
    console.log("Error generating invite:", error);
    return res.status(500).json({ error: "Failed to generate invite" });
  }
};

export const getInvites = async (req: any, res: any) => {
  const user = req.user;

  if (user.accountType !== "admin") {
    return res.status(403).json({ error: "Unauthorized" });
  }

  try {
    const invites = await db.select().from(invitesTable).execute();
    return res.status(200).json({ invites });
  } catch (error) {
    console.log("Error fetching invites:", error);
    return res.status(500).json({ error: "Failed to fetch invites" });
  }
};

export const checkInvite = async (req: any, res: any) => {
  const { inviteCode } = req.params as { inviteCode: string };

  try {
    const invite = await db
      .select()
      .from(invitesTable)
      .where(eq(invitesTable.inviteCode, inviteCode))
      .execute();

    if (invite.length === 0) {
      return res.status(200).json({ valid: false });
    }
    if (new Date(invite[0].expirationDate) < new Date()) {
      await db
        .delete(invitesTable)
        .where(eq(invitesTable.inviteCode, inviteCode))
        .execute();
      return res.status(200).json({ valid: false });
    }

    return res
      .status(200)
      .json({ valid: true, inviteType: invite[0].inviteType });
  } catch (error) {
    console.log("Error checking invite:", error);
    return res.status(500).json({ error: "Failed to check invite" });
  }
};

export const cancelInvite = async (req: any, res: any) => {
  const user = req.user;
  const { inviteCode } = req.params as { inviteCode: string };

  if (user.accountType !== "admin") {
    return res.status(403).json({ error: "Unauthorized" });
  }

  try {
    const invite = await db
      .select()
      .from(invitesTable)
      .where(eq(invitesTable.inviteCode, inviteCode))
      .execute();

    if (invite.length === 0) {
      return res.status(404).json({ error: "Invite not found" });
    }

    await db
      .delete(invitesTable)
      .where(eq(invitesTable.inviteCode, inviteCode))
      .execute();
    return res.status(200).json({ message: "Invite canceled successfully" });
  } catch (error) {
    console.log("Error canceling invite:", error);
    return res.status(500).json({ error: "Failed to cancel invite" });
  }
};

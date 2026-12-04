import { db } from "../db/db";
import { usersTable } from "../db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcrypt";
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

    const hashedPassword = await bcrypt.hash(password, 10);
    await db.insert(usersTable).values({ username, password: hashedPassword });

    return res.status(201).json({ message: "User signed up successfully" });
  } catch (error) {
    console.log("Error signing up user:", error);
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

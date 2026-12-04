import jwt from "jsonwebtoken";
import { db } from "../db/db";
import { usersTable } from "../db/schema";
import { eq } from "drizzle-orm";

const authenticate = async (req: any, res: any, next: any) => {
  const token = req.cookies.token;
  if (!token) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    console.error("JWT_SECRET is not defined!");
    return res.status(500).json({ error: "Failed to authenticate" });
  }

  try {
    const decoded = jwt.verify(token, jwtSecret) as { id: number };
    const user = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, decoded.id))
      .execute();

    if (user.length === 0) {
      res.clearCookie("token");
      return res.status(401).json({ error: "Unauthorized" });
    }
    req.user = user[0];
    next();
  } catch (error) {
    console.log("Error verifying token:", error);
    res.clearCookie("token");
    return res.status(401).json({ error: "Unauthorized" });
  }
};

export default authenticate;

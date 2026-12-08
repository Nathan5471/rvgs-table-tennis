import express from "express";
import {
  signup,
  login,
  updateAccountType,
  inviteUser,
} from "../controllers/authController";
import { accountTypeEnum } from "../db/schema";
import type { AccountType } from "../db/schema";
import authenticate from "../middleware/authenticate";

const router = express.Router();

router.post("/signup", async (req: any, res: any) => {
  const { username, password } = req.body as {
    username: string;
    password: string;
  };

  if (!username || !password) {
    return res
      .status(400)
      .json({ error: "Username and password are required" });
  }

  await signup(req, res);
});

router.post("/login", async (req: any, res: any) => {
  const { username, password } = req.body as {
    username: string;
    password: string;
  };

  if (!username || !password) {
    return res
      .status(400)
      .json({ error: "Username and password are required" });
  }

  await login(req, res);
});

router.post("/update/accountType", authenticate, async (req: any, res: any) => {
  const { accountType, userId } = req.body as {
    accountType: AccountType;
    userId: number;
  };

  if (!accountType || !userId) {
    return res
      .status(400)
      .json({ error: "Account type and user ID are required" });
  }
  if (!accountTypeEnum.enumValues.includes(accountType)) {
    return res.status(400).json({ error: "Invalid account type" });
  }

  await updateAccountType(req, res);
});

router.post("/invite", authenticate, async (req: any, res: any) => {
  const { accountType } = req.body as { accountType: AccountType };

  if (!accountType) {
    return res.status(400).json({ error: "Account type is required" });
  }

  if (!accountTypeEnum.enumValues.includes(accountType)) {
    return res.status(400).json({ error: "Invalid account type" });
  }

  await inviteUser(req, res);
});

router.get("/me", authenticate, (req: any, res: any) => {
  const cleanedUser = { id: req.user.id, username: req.user.username };
  return res.status(200).json({ user: cleanedUser });
});

export default router;

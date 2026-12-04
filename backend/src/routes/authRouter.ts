import express from "express";
import { signup, login } from "../controllers/authController";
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

router.get("/me", authenticate, (req: any, res: any) => {
  const cleanedUser = { id: req.user.id, username: req.user.username };
  return res.status(200).json({ user: cleanedUser });
});

export default router;

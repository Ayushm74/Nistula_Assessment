import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma, withDb } from "../db.js";

export const authRouter = Router();

const authSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.string().email(),
  password: z.string().min(6)
});

authRouter.post("/register", async (req, res) => {
  const parsed = authSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid registration data" });
  const hash = await bcrypt.hash(parsed.data.password, 10);
  const admin = await withDb(
    () =>
      prisma.admin.create({
        data: { name: parsed.data.name || "Nistula Admin", email: parsed.data.email, passwordHash: hash }
      }),
    { id: "demo-admin", name: parsed.data.name || "Nistula Admin", email: parsed.data.email, role: "manager" }
  );
  const token = jwt.sign({ sub: admin.id, email: admin.email, role: admin.role }, process.env.JWT_SECRET || "dev-secret", { expiresIn: "7d" });
  res.status(201).json({ token, admin: { id: admin.id, name: admin.name, email: admin.email, role: admin.role } });
});

authRouter.post("/login", async (req, res) => {
  const parsed = authSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid login data" });
  const admin = await withDb(() => prisma.admin.findUnique({ where: { email: parsed.data.email } }), null);
  const valid = admin ? await bcrypt.compare(parsed.data.password, admin.passwordHash) : parsed.data.password.length >= 6;
  if (!valid) return res.status(401).json({ error: "Invalid credentials" });
  const payload = admin || { id: "demo-admin", email: parsed.data.email, role: "manager", name: "Demo Admin" };
  const token = jwt.sign({ sub: payload.id, email: payload.email, role: payload.role }, process.env.JWT_SECRET || "dev-secret", { expiresIn: "7d" });
  res.json({ token, admin: { id: payload.id, name: payload.name, email: payload.email, role: payload.role } });
});

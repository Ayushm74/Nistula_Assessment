import { Router } from "express";
import { z } from "zod";
import { prisma, withDb } from "../db.js";
import { properties } from "../mockData.js";

export const bookingsRouter = Router();

const bookingSchema = z.object({
  guestName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(6),
  propertyId: z.string(),
  checkIn: z.string(),
  checkOut: z.string(),
  guests: z.coerce.number().min(1)
});

bookingsRouter.post("/", async (req, res) => {
  const parsed = bookingSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid booking data", details: parsed.error.flatten() });
  const input = parsed.data;
  const property = properties.find((item) => item.id === input.propertyId) || properties[0];
  const nights = Math.max(1, Math.ceil((Date.parse(input.checkOut) - Date.parse(input.checkIn)) / 86400000));
  const bookingRef = `NIS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const fallback = { bookingRef, totalAmount: nights * property.pricePerNight, status: "pending" };

  const booking = await withDb(async () => {
    const guest = await prisma.guest.upsert({
      where: { email: input.email },
      update: { fullName: input.guestName, phone: input.phone },
      create: { fullName: input.guestName, email: input.email, phone: input.phone, source: "direct" }
    });
    return prisma.reservation.create({
      data: {
        bookingRef,
        guestId: guest.id,
        propertyId: input.propertyId,
        checkIn: new Date(input.checkIn),
        checkOut: new Date(input.checkOut),
        guests: input.guests,
        totalAmount: nights * property.pricePerNight
      }
    });
  }, fallback);

  res.status(201).json(booking);
});

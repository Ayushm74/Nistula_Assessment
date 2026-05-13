import { Router } from "express";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { prisma, withDb } from "../db.js";
import { classifyQuery, generateDraft } from "../services/ai.js";

export const messagesRouter = Router();

const webhookSchema = z.object({
  source: z.enum(["whatsapp", "booking_com", "airbnb", "instagram", "direct"]),
  guest_name: z.string().min(2),
  message: z.string().min(2),
  timestamp: z.string(),
  booking_ref: z.string().optional(),
  property_id: z.string().optional()
});

function normalizeMessage(input: z.infer<typeof webhookSchema>) {
  return {
    message_id: randomUUID(),
    source: input.source,
    guest_name: input.guest_name.trim(),
    message_text: input.message.trim(),
    timestamp: new Date(input.timestamp).toISOString(),
    booking_ref: input.booking_ref || null,
    property_id: input.property_id || null,
    query_type: classifyQuery(input.message)
  };
}

messagesRouter.post("/webhook/message", async (req, res) => {
  const parsed = webhookSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid webhook payload", details: parsed.error.flatten() });
  const input = parsed.data;
  const unified = normalizeMessage(input);
  const ai = await generateDraft({
    message_id: unified.message_id,
    guest_name: unified.guest_name,
    message: unified.message_text,
    source: unified.source,
    booking_ref: unified.booking_ref || undefined,
    property_id: unified.property_id || undefined,
    query_type: unified.query_type
  });

  await withDb(async () => {
    const guest = await prisma.guest.create({ data: { fullName: input.guest_name, source: input.source } });
    const conversation = await prisma.conversation.create({
      data: { guestId: guest.id, propertyId: input.property_id, source: input.source, lastMessage: input.message }
    });
    const message = await prisma.message.create({
      data: {
        id: unified.message_id,
        conversationId: conversation.id,
        direction: "inbound",
        source: unified.source,
        queryType: unified.query_type,
        bookingRef: unified.booking_ref,
        messageText: unified.message_text,
        draftedReply: ai.drafted_reply,
        confidenceScore: ai.confidence_score,
        action: ai.action,
        sentiment: ai.sentiment,
        timestamp: new Date(unified.timestamp)
      }
    });
    await prisma.aiLog.create({
      data: {
        messageId: message.id,
        model: ai.model,
        prompt: ai.prompt,
        response: ai.drafted_reply,
        confidenceScore: ai.confidence_score,
        action: ai.action,
        latencyMs: ai.latency_ms
      }
    });
  }, undefined);

  res.json({
    message_id: unified.message_id,
    query_type: unified.query_type,
    drafted_reply: ai.drafted_reply,
    confidence_score: ai.confidence_score,
    action: ai.action
  });
});

messagesRouter.get("/conversations", async (_req, res) => {
  const fallback = [
    {
      id: "demo-thread",
      guest: { fullName: "Rahul Sharma" },
      source: "whatsapp",
      status: "open",
      lastMessage: "Is the villa available from April 20 to 24?",
      messages: [
        {
          id: "demo-message",
          messageText: "Is the villa available from April 20 to 24?",
          draftedReply: "Villa B1 is available from April 20 to 24. Shall I hold these dates for you?",
          confidenceScore: 0.91,
          action: "auto_send",
          queryType: "pre_sales_availability",
          sentiment: "neutral",
          timestamp: new Date().toISOString()
        }
      ]
    }
  ];
  const conversations = await withDb(
    () =>
      prisma.conversation.findMany({
        include: { guest: true, property: true, messages: { orderBy: { timestamp: "desc" }, take: 5 } },
        orderBy: { updatedAt: "desc" },
        take: 20
      }),
    fallback
  );
  res.json(conversations);
});

import Anthropic from "@anthropic-ai/sdk";
import { randomUUID } from "node:crypto";

const PROPERTY_CONTEXT = `
Property: Villa B1, Assagao, North Goa
Bedrooms: 3
Max guests: 6
Private pool: Yes
Check-in: 2pm
Check-out: 11am
Base rate: INR 18,000 per night (up to 4 guests)
Extra guest: INR 2,000 per night per person
WiFi password: Nistula@2024
Caretaker: Available 8am to 10pm
Chef on call: Yes, pre-booking required
Availability April 20-24: Available
Cancellation: Free up to 7 days before check-in
`;

export type QueryType =
  | "pre_sales_availability"
  | "pre_sales_pricing"
  | "post_sales_checkin"
  | "special_request"
  | "complaint"
  | "general_enquiry";

export type AiAction = "auto_send" | "agent_review" | "escalate";

export function classifyQuery(message: string): QueryType {
  const text = message.toLowerCase();
  if (/(complaint|angry|refund|dirty|bad|broken|unhappy|terrible)/.test(text)) return "complaint";
  if (/(available|availability|dates|vacant|book from|stay from)/.test(text)) return "pre_sales_availability";
  if (/(price|rate|cost|tariff|charge|discount)/.test(text)) return "pre_sales_pricing";
  if (/(check.?in|check.?out|wifi|password|caretaker|arrival)/.test(text)) return "post_sales_checkin";
  if (/(chef|birthday|anniversary|decorate|request|extra|cab|yacht|pickup)/.test(text)) return "special_request";
  return "general_enquiry";
}

function sentimentFor(message: string) {
  const text = message.toLowerCase();
  if (/(complaint|angry|refund|dirty|bad|broken|unhappy|terrible)/.test(text)) return "negative";
  if (/(thank|great|excited|lovely|perfect)/.test(text)) return "positive";
  return "neutral";
}

function scoreFor(queryType: QueryType, message: string) {
  if (queryType === "complaint") return 0.52;
  if (message.length < 12) return 0.58;
  if (queryType === "general_enquiry") return 0.72;
  return 0.91;
}

export function actionFor(queryType: QueryType, confidence: number): AiAction {
  if (queryType === "complaint" || confidence < 0.6) return "escalate";
  if (confidence <= 0.85) return "agent_review";
  return "auto_send";
}

export async function generateDraft(input: {
  message_id?: string;
  guest_name: string;
  message: string;
  source: string;
  booking_ref?: string;
  property_id?: string;
  query_type?: QueryType;
}) {
  const messageId = input.message_id || randomUUID();
  const queryType = input.query_type || classifyQuery(input.message);
  const confidenceScore = scoreFor(queryType, input.message);
  const action = actionFor(queryType, confidenceScore);
  const model = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-20250514";
  const prompt = `You are the Nistula Life luxury resort guest communication assistant.
Use a warm, concise, premium hospitality tone. Never invent facts outside the context.
Return only a guest-ready reply, not JSON.

${PROPERTY_CONTEXT}

Source: ${input.source}
Guest: ${input.guest_name}
Booking ref: ${input.booking_ref || "N/A"}
Property id: ${input.property_id || "N/A"}
Detected query type: ${queryType}
Guest message: ${input.message}`;

  const started = Date.now();
  let draftedReply = fallbackReply(queryType, input.guest_name);

  if (process.env.ANTHROPIC_API_KEY) {
    try {
      const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
      const completion = await anthropic.messages.create({
        model,
        max_tokens: 350,
        temperature: 0.35,
        messages: [{ role: "user", content: prompt }]
      });
      const text = completion.content.find((part) => part.type === "text");
      draftedReply = text?.text?.trim() || draftedReply;
    } catch {
      draftedReply = fallbackReply(queryType, input.guest_name);
    }
  }

  return {
    message_id: messageId,
    query_type: queryType,
    drafted_reply: draftedReply,
    confidence_score: confidenceScore,
    action,
    sentiment: sentimentFor(input.message),
    prompt,
    model,
    latency_ms: Date.now() - started
  };
}

function fallbackReply(queryType: QueryType, guestName: string) {
  const name = guestName?.split(" ")[0] || "there";
  if (queryType === "pre_sales_availability") {
    return `Hi ${name}, Villa B1 in Assagao is available from April 20 to 24. It is a 3-bedroom private pool villa for up to 6 guests, with check-in at 2pm and check-out at 11am. The base rate is INR 18,000 per night. Shall I hold these dates for you?`;
  }
  if (queryType === "pre_sales_pricing") {
    return `Hi ${name}, Villa B1 is INR 18,000 per night for up to 6 guests. Extra guests are INR 2,000 per person per night where applicable. I can also help with chef-on-call, cabs, or a curated stay plan.`;
  }
  if (queryType === "post_sales_checkin") {
    return `Hi ${name}, check-in is from 2pm and check-out is by 11am. The caretaker is available from 8am to 10pm, and the villa Wi-Fi password is Nistula@2024.`;
  }
  if (queryType === "complaint") {
    return `Hi ${name}, I am sorry about this experience. I am escalating this to our guest relations team immediately so they can resolve it with priority.`;
  }
  return `Hi ${name}, thank you for reaching Nistula Life. I would be happy to help you plan a seamless luxury stay in Goa.`;
}

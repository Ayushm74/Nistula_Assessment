# Part 3 - Thinking Question

## Question A - The Immediate Response

Hi Rahul, I am very sorry. Hot water should be working, especially with breakfast guests arriving soon. I am escalating this immediately to our on-call operations lead and caretaker for Villa B1. We will treat this as urgent, share an update within 10 minutes, and arrange the fastest fix or an alternate bathing solution while the team reviews compensation for tonight.

I chose this wording because it acknowledges the frustration without arguing about the refund, gives a clear next update time, and signals immediate human escalation. At 3am, the AI should not overpromise a refund or pretend the issue is already solved.

## Question B - The System Design

The platform should classify this as a complaint with negative sentiment and force `action = escalate`, regardless of any Claude confidence score. It should create an inbound message record, attach the AI draft, mark the conversation as urgent, and open an incident linked to Villa B1 and the reservation. It should notify the on-call operations lead, property caretaker, and guest relations manager through WhatsApp/SMS/push, including guest name, booking ref, property, complaint text, and SLA timer. It should log all notifications, AI prompt/response, confidence, and later human actions.

If no human acknowledges within 10 minutes, the system should notify the next escalation contact. If no resolution owner responds within 30 minutes, it should escalate to the founder/GM, send the guest an honest update that senior operations has been alerted, and continue checking every 15 minutes until someone owns the incident.

## Question C - The Learning

Because this is the third hot-water complaint at Villa B1 in two months, the system should create a recurring-issue alert, tag the property as operational risk, and show it in the admin dashboard. I would build a maintenance intelligence layer that clusters complaints by property, amenity, severity, and time period, then automatically creates preventive maintenance tasks when thresholds are crossed.

To prevent a fourth complaint, Villa B1 should get a mandatory hot-water inspection before every check-in, caretaker confirmation with timestamp/photo evidence, and a temporary booking-risk flag until the root cause is fixed. The AI should also brief agents before stays at Villa B1 so they proactively verify hot water before guest arrival.

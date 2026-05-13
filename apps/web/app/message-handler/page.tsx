"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Bot, Send, Sparkles } from "lucide-react";
import { api } from "@/lib/api";

type HandlerResponse = {
  message_id: string;
  query_type: string;
  drafted_reply: string;
  confidence_score: number;
  action: "auto_send" | "agent_review" | "escalate";
};

const examples = [
  {
    label: "Availability",
    message: "Is the villa available from April 20 to 24? What is the rate for 2 adults?"
  },
  {
    label: "Check-in",
    message: "What time can we check in and what is the WiFi password?"
  },
  {
    label: "Complaint",
    message: "There is no hot water and this is unacceptable. I want a refund for tonight."
  }
];

export default function MessageHandlerPage() {
  const [source, setSource] = useState("whatsapp");
  const [guestName, setGuestName] = useState("Rahul Sharma");
  const [message, setMessage] = useState(examples[0].message);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<HandlerResponse | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const response = await api<HandlerResponse>("/webhook/message", {
        method: "POST",
        body: JSON.stringify({
          source,
          guest_name: guestName,
          message,
          timestamp: new Date().toISOString(),
          booking_ref: "NIS-2024-0891",
          property_id: "villa-b1"
        })
      });
      setResult(response);
      toast.success(`Action: ${response.action}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Webhook test failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#130b08] p-4 text-white md:p-8">
      <div className="mx-auto grid max-w-5xl gap-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="font-oswald uppercase tracking-[0.24em] text-nistula-ember">Assessment Test</p>
            <h1 className="font-playfair text-5xl">Guest Message Handler</h1>
          </div>
          <a className="btn-ghost" href="/">Home</a>
        </div>

        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <form onSubmit={submit} className="glass grid gap-4 rounded-lg p-6">
            <div className="flex items-center gap-3 text-nistula-ember">
              <Bot />
              <span className="font-oswald uppercase tracking-[0.18em]">Webhook Input</span>
            </div>

            <label className="grid gap-2 text-sm text-white/70">
              Source
              <select className="field" value={source} onChange={(event) => setSource(event.target.value)}>
                <option value="whatsapp">whatsapp</option>
                <option value="booking_com">booking_com</option>
                <option value="airbnb">airbnb</option>
                <option value="instagram">instagram</option>
                <option value="direct">direct</option>
              </select>
            </label>

            <label className="grid gap-2 text-sm text-white/70">
              Guest Name
              <input className="field" value={guestName} onChange={(event) => setGuestName(event.target.value)} />
            </label>

            <label className="grid gap-2 text-sm text-white/70">
              Message
              <textarea className="field min-h-36" value={message} onChange={(event) => setMessage(event.target.value)} />
            </label>

            <div className="flex flex-wrap gap-2">
              {examples.map((example) => (
                <button key={example.label} type="button" className="btn-ghost text-sm" onClick={() => setMessage(example.message)}>
                  {example.label}
                </button>
              ))}
            </div>

            <button className="btn-primary" type="submit" disabled={loading}>
              <Send className="h-5 w-5" />
              {loading ? "Sending..." : "Send to Webhook"}
            </button>
          </form>

          <section className="glass rounded-lg p-6">
            <div className="flex items-center gap-3 text-nistula-ember">
              <Sparkles />
              <span className="font-oswald uppercase tracking-[0.18em]">Webhook Output</span>
            </div>

            {result ? (
              <div className="mt-6 grid gap-4">
                <div className="grid gap-3 sm:grid-cols-3">
                  <Output label="Query Type" value={result.query_type} />
                  <Output label="Confidence" value={String(result.confidence_score)} />
                  <Output label="Action" value={result.action} />
                </div>
                <div className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
                  <p className="text-xs uppercase tracking-[0.16em] text-white/50">Message ID</p>
                  <p className="mt-2 break-all font-mono text-sm text-white/74">{result.message_id}</p>
                </div>
                <div className="rounded-lg border border-nistula-ember/30 bg-nistula-ember/10 p-5">
                  <p className="text-xs uppercase tracking-[0.16em] text-nistula-ember">Drafted Reply</p>
                  <p className="mt-3 leading-7 text-white/82">{result.drafted_reply}</p>
                </div>
                <pre className="overflow-auto rounded-lg bg-black/40 p-4 text-xs text-white/70">{JSON.stringify(result, null, 2)}</pre>
              </div>
            ) : (
              <div className="mt-6 rounded-lg border border-dashed border-white/16 p-8 text-white/56">
                Submit a message to see the normalized AI response, confidence score, and action.
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

function Output({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
      <p className="text-xs uppercase tracking-[0.16em] text-white/50">{label}</p>
      <p className="mt-2 font-oswald text-xl text-nistula-ember">{value}</p>
    </div>
  );
}

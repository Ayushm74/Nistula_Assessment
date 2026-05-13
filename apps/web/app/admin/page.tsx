"use client";

import { useEffect, useState } from "react";
import { Area, AreaChart, BarChart3, Bot, Building2, MessageSquareWarning, Send, Users } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import toast from "react-hot-toast";
import { api } from "@/lib/api";

type Overview = {
  stats: { revenue: number; occupancy: number; bookings: number; aiAutoSendRate: number };
  bookingTrend: { month: string; bookings: number; revenue: number }[];
  aiActions: { name: string; value: number }[];
};

type Conversation = {
  id: string;
  source: string;
  status: string;
  lastMessage: string;
  guest?: { fullName: string };
  messages: { id: string; messageText: string; draftedReply: string; confidenceScore: number; action: string; queryType: string; sentiment: string; timestamp: string }[];
};

export default function AdminPage() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [message, setMessage] = useState("Is the villa available from April 20 to 24?");

  useEffect(() => {
    api<Overview>("/api/admin/overview").then(setOverview).catch(() => undefined);
    api<Conversation[]>("/api/conversations").then(setConversations).catch(() => undefined);
  }, []);

  async function testAi() {
    try {
      const response = await api<{ action: string; confidence_score: number; drafted_reply: string }>("/api/webhook/message", {
        method: "POST",
        body: JSON.stringify({
          source: "whatsapp",
          guest_name: "Rahul Sharma",
          message,
          timestamp: new Date().toISOString(),
          booking_ref: "NIS-2024-0891",
          property_id: "villa-b1"
        })
      });
      toast.success(`AI action: ${response.action} (${response.confidence_score})`);
      setConversations((items) => [
        {
          id: crypto.randomUUID(),
          source: "whatsapp",
          status: "open",
          lastMessage: message,
          guest: { fullName: "Rahul Sharma" },
          messages: [{ id: crypto.randomUUID(), messageText: message, draftedReply: response.drafted_reply, confidenceScore: response.confidence_score, action: response.action, queryType: "pre_sales_availability", sentiment: "neutral", timestamp: new Date().toISOString() }]
        },
        ...items
      ]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "AI test failed");
    }
  }

  const stats = overview?.stats;
  return (
    <main className="min-h-screen bg-[#130b08] p-4 md:p-8">
      <div className="mx-auto grid max-w-7xl gap-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="font-oswald uppercase tracking-[0.24em] text-nistula-ember">Nistula OS</p>
            <h1 className="font-playfair text-5xl">Admin Dashboard</h1>
          </div>
          <a className="btn-ghost" href="/">View site</a>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <Metric icon={<Building2 />} label="Revenue" value={`INR ${(stats?.revenue || 0).toLocaleString()}`} />
          <Metric icon={<Users />} label="Bookings" value={String(stats?.bookings || 0)} />
          <Metric icon={<BarChart3 />} label="Occupancy" value={`${stats?.occupancy || 0}%`} />
          <Metric icon={<Bot />} label="AI Auto-send" value={`${stats?.aiAutoSendRate || 0}%`} />
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
          <section className="glass rounded-lg p-5">
            <h2 className="font-playfair text-3xl">Booking Overview</h2>
            <div className="mt-5 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={overview?.bookingTrend || []}>
                  <XAxis dataKey="month" stroke="#ffffff77" />
                  <YAxis stroke="#ffffff77" />
                  <Tooltip contentStyle={{ background: "#23120d", border: "1px solid #ffffff22" }} />
                  <Area type="monotone" dataKey="bookings" stroke="#d98c2b" fill="#d98c2b55" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>
          <section className="glass rounded-lg p-5">
            <h2 className="font-playfair text-3xl">AI Actions</h2>
            <div className="mt-5 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={overview?.aiActions || []} dataKey="value" nameKey="name" outerRadius={92}>
                    {(overview?.aiActions || []).map((item, index) => <Cell key={item.name} fill={["#d98c2b", "#f3f3f3", "#9f3f2c"][index]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: "#23120d", border: "1px solid #ffffff22" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>

        <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <section className="glass rounded-lg p-5">
            <h2 className="font-playfair text-3xl">AI Message Monitor</h2>
            <textarea className="field mt-4 min-h-28" value={message} onChange={(event) => setMessage(event.target.value)} />
            <button className="btn-primary mt-4" onClick={testAi}>
              <Send className="h-5 w-5" />
              Run Webhook Test
            </button>
          </section>
          <section className="glass rounded-lg p-5">
            <h2 className="font-playfair text-3xl">Guest Conversations</h2>
            <div className="mt-5 grid gap-4">
              {conversations.map((conversation) => {
                const latest = conversation.messages?.[0];
                return (
                  <article key={conversation.id} className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="font-playfair text-2xl">{conversation.guest?.fullName || "Guest"}</h3>
                      <span className={`rounded-full px-3 py-1 text-xs uppercase tracking-[0.14em] ${latest?.action === "escalate" ? "bg-red-500/20 text-red-200" : "bg-nistula-ember/20 text-nistula-ember"}`}>
                        {latest?.action || conversation.status}
                      </span>
                    </div>
                    <p className="mt-3 text-white/70">{latest?.messageText || conversation.lastMessage}</p>
                    <p className="mt-3 border-l-2 border-nistula-ember pl-3 text-sm leading-6 text-white/62">{latest?.draftedReply}</p>
                    <div className="mt-4 flex flex-wrap gap-2 text-xs text-white/50">
                      <span>{conversation.source}</span>
                      <span>{latest?.queryType}</span>
                      <span>confidence {latest?.confidenceScore}</span>
                      {latest?.action === "escalate" ? <span className="flex items-center gap-1 text-red-200"><MessageSquareWarning className="h-3 w-3" /> complaint queue</span> : null}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

function Metric({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="glass rounded-lg p-5">
      <div className="text-nistula-ember">{icon}</div>
      <p className="mt-4 text-sm uppercase tracking-[0.16em] text-white/50">{label}</p>
      <p className="mt-2 font-oswald text-3xl">{value}</p>
    </div>
  );
}

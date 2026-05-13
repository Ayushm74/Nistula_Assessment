"use client";

import { CalendarDays, MessageCircle, Moon, Sparkles } from "lucide-react";

const stays = [
  { ref: "NIS-2026-1842", property: "Villa B1", dates: "Apr 20-24", status: "Pending concierge confirmation" },
  { ref: "NIS-2026-1901", property: "Casa Solara", dates: "Jun 8-12", status: "Confirmed" }
];

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-[#130b08] p-4 md:p-8">
      <div className="mx-auto grid max-w-6xl gap-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-oswald uppercase tracking-[0.24em] text-nistula-ember">Guest Portal</p>
            <h1 className="font-playfair text-5xl">Your Nistula Stay</h1>
          </div>
          <a className="btn-ghost" href="/">Home</a>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <Panel icon={<CalendarDays />} title="Bookings" value="2 active" />
          <Panel icon={<Sparkles />} title="Recommendations" value="Chef tasting menu" />
          <Panel icon={<Moon />} title="Mode" value="Dark luxury" />
        </div>
        <section className="glass rounded-lg p-5">
          <h2 className="font-playfair text-3xl">Booking Timeline</h2>
          <div className="mt-5 grid gap-4">
            {stays.map((stay) => (
              <div key={stay.ref} className="grid gap-2 rounded-lg border border-white/10 p-4 md:grid-cols-4">
                <strong>{stay.ref}</strong>
                <span>{stay.property}</span>
                <span>{stay.dates}</span>
                <span className="text-nistula-ember">{stay.status}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="glass rounded-lg p-5">
          <h2 className="font-playfair text-3xl">Concierge Chat</h2>
          <div className="mt-5 grid gap-3">
            <div className="w-fit rounded-lg bg-white/10 p-3 text-white/76">Can we arrange a yacht afternoon?</div>
            <div className="ml-auto w-fit rounded-lg bg-nistula-ember p-3 text-[#130b08]">Absolutely. Our team will share two curated yacht slots.</div>
            <div className="relative">
              <MessageCircle className="absolute left-3 top-3 h-5 w-5 text-nistula-ember" />
              <input className="field pl-10" placeholder="Message concierge" />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function Panel({ icon, title, value }: { icon: React.ReactNode; title: string; value: string }) {
  return (
    <div className="glass rounded-lg p-5">
      <div className="text-nistula-ember">{icon}</div>
      <p className="mt-4 text-sm uppercase tracking-[0.16em] text-white/50">{title}</p>
      <p className="mt-2 font-playfair text-2xl">{value}</p>
    </div>
  );
}

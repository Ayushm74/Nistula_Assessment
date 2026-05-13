"use client";

import { motion } from "framer-motion";
import { Car, ChefHat, Dumbbell, MessageCircle, Ship, Waves, Wifi, Utensils } from "lucide-react";
import toast from "react-hot-toast";
import { Navbar } from "@/components/Navbar";
import { BookingWidget } from "@/components/BookingWidget";
import { PropertyCard } from "@/components/PropertyCard";
import { Footer } from "@/components/Footer";
import { api, fallbackProperties, Property } from "@/lib/api";
import { useEffect, useState } from "react";

const services = [
  ["Private Pools", Waves],
  ["Fully Equipped Kitchen", Utensils],
  ["High-Speed Wi-Fi", Wifi],
  ["Yacht Services", Ship],
  ["Wellness and Detox", Dumbbell],
  ["Cabs and Vehicle Rentals", Car]
];

export default function HomePage() {
  const [properties, setProperties] = useState<Property[]>(fallbackProperties);

  useEffect(() => {
    api<Property[]>("/api/properties")
      .then(setProperties)
      .catch(() => setProperties(fallbackProperties));
  }, []);

  async function contact(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await api("/api/admin/contact", { method: "POST", body: JSON.stringify(Object.fromEntries(form)) });
      toast.success("Your concierge request has been received");
      event.currentTarget.reset();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not submit request");
    }
  }

  return (
    <main>
      <Navbar />
      <section className="relative flex min-h-screen items-end overflow-hidden pb-12 pt-28">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url(https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=2000)" }} />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-[#3b1f17]/58 to-[#130b08]" />
        <div className="section-shell relative z-10 grid gap-10">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl">
            <p className="font-oswald text-lg uppercase tracking-[0.35em] text-nistula-ember">Welcome to Nistula Life</p>
            <h1 className="mt-4 font-playfair text-5xl leading-tight md:text-7xl">Luxury Redefined in Goa</h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-white/74">Private villas, cinematic pools, wellness rituals, and a guest communication engine built for quiet precision.</p>
            <a href="/message-handler" className="btn-ghost mt-6 w-fit border-nistula-ember/50 text-nistula-ember">
              Test Guest Message Handler
            </a>
          </motion.div>
          <BookingWidget />
        </div>
      </section>

      <section id="about" className="bg-[#130b08] py-24">
        <div className="section-shell grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="font-oswald uppercase tracking-[0.24em] text-nistula-ember">Design Your Dream Vacation</p>
            <h2 className="mt-4 font-playfair text-5xl">Every detail arranged before you ask.</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {services.map(([label, Icon], index) => (
              <motion.div key={label as string} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.04 }} viewport={{ once: true }} className="glass rounded-lg p-6 transition hover:-translate-y-1 hover:border-nistula-ember/60">
                <Icon className="h-8 w-8 text-nistula-ember" />
                <h3 className="mt-5 font-playfair text-2xl">{label as string}</h3>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden py-24">
        <div className="absolute inset-0 bg-cover bg-center opacity-55" style={{ backgroundImage: "url(https://images.unsplash.com/photo-1570213489059-0aac6626cade?q=80&w=2000)" }} />
        <div className="absolute inset-0 bg-[#130b08]/70" />
        <div className="section-shell relative grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="font-oswald uppercase tracking-[0.24em] text-nistula-ember">Experience Showcase</p>
            <h2 className="mt-4 font-playfair text-5xl">Sunlit villas, slow mornings, and service that feels invisible.</h2>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {["The pool-side brunch was flawless.", "Every request was answered in minutes.", "Our Goa stay finally felt private."].map((quote) => (
                <div key={quote} className="glass rounded-lg p-5 text-sm leading-6 text-white/74">{quote}</div>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {properties.slice(0, 4).map((property) => (
              <div key={property.id} className="min-h-40 rounded-lg bg-cover bg-center" style={{ backgroundImage: `url(${property.images[0]})` }} />
            ))}
          </div>
          <a className="btn-primary w-fit" href="#contact">
            <MessageCircle className="h-5 w-5" />
            Contact Us
          </a>
        </div>
      </section>

      <section className="bg-[#130b08] py-24">
        <div className="section-shell">
          <div className="mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="font-oswald uppercase tracking-[0.24em] text-nistula-ember">Properties</p>
              <h2 className="mt-4 font-playfair text-5xl">Signature Goa stays</h2>
            </div>
            <a href="/properties" className="btn-ghost w-fit">Explore all</a>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {properties.slice(0, 6).map((property) => <PropertyCard key={property.id} property={property} />)}
          </div>
        </div>
      </section>

      <section className="bg-gradient-to-r from-[#3b1f17] via-[#6b321f] to-[#d98c2b] py-20">
        <div className="section-shell flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <h2 className="font-playfair text-5xl">Ready to Escape to Paradise?</h2>
          <a className="btn-primary bg-white text-[#3b1f17]" href="/properties">Book Now</a>
        </div>
      </section>

      <section id="blog" className="bg-[#130b08] py-24">
        <form onSubmit={contact} className="section-shell glass grid gap-5 rounded-lg p-6 md:grid-cols-2">
          <div>
            <p className="font-oswald uppercase tracking-[0.24em] text-nistula-ember">Concierge</p>
            <h2 className="mt-3 font-playfair text-4xl">Plan your private Goa escape</h2>
          </div>
          <div className="grid gap-3">
            <input name="name" required className="field" placeholder="Name" />
            <input name="email" required type="email" className="field" placeholder="Email" />
            <textarea name="message" required className="field min-h-28" placeholder="Tell us what you are dreaming of" />
            <button className="btn-primary" type="submit">Send Request</button>
          </div>
        </form>
      </section>
      <Footer />
    </main>
  );
}

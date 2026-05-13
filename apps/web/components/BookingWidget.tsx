"use client";

import { Calendar, Search, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useBookingStore } from "@/lib/store";

export function BookingWidget({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const { checkIn, checkOut, guests, propertyId, setBooking } = useBookingStore();

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!checkIn || !checkOut) {
      toast.error("Choose check-in and check-out dates");
      return;
    }
    if (new Date(checkOut) <= new Date(checkIn)) {
      toast.error("Check-out must be after check-in");
      return;
    }
    router.push(`/properties/${propertyId}?checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`);
  }

  return (
    <form onSubmit={submit} className={`glass grid gap-3 rounded-lg p-4 shadow-glow ${compact ? "lg:grid-cols-5" : "lg:grid-cols-5"}`}>
      <label className="grid gap-2 text-xs uppercase tracking-[0.16em] text-white/62">
        Check In
        <span className="relative">
          <Calendar className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-nistula-ember" />
          <input className="field pl-10" type="date" value={checkIn} onChange={(event) => setBooking({ checkIn: event.target.value })} />
        </span>
      </label>
      <label className="grid gap-2 text-xs uppercase tracking-[0.16em] text-white/62">
        Check Out
        <span className="relative">
          <Calendar className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-nistula-ember" />
          <input className="field pl-10" type="date" value={checkOut} onChange={(event) => setBooking({ checkOut: event.target.value })} />
        </span>
      </label>
      <label className="grid gap-2 text-xs uppercase tracking-[0.16em] text-white/62">
        Guests
        <span className="relative">
          <Users className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-nistula-ember" />
          <input className="field pl-10" min={1} max={12} type="number" value={guests} onChange={(event) => setBooking({ guests: Number(event.target.value) })} />
        </span>
      </label>
      <label className="grid gap-2 text-xs uppercase tracking-[0.16em] text-white/62">
        Property
        <select className="field" value={propertyId} onChange={(event) => setBooking({ propertyId: event.target.value })}>
          <option value="villa-b1">Villa B1</option>
          <option value="casa-solara">Casa Solara</option>
          <option value="morjim-sands">Morjim Sands</option>
          <option value="anjuna-atelier">Anjuna Atelier</option>
        </select>
      </label>
      <button className="btn-primary mt-5 h-12" type="submit">
        <Search className="h-5 w-5" />
        Book Now
      </button>
    </form>
  );
}

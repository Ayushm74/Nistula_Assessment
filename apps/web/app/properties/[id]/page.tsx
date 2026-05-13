"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { BedDouble, CalendarCheck, CreditCard, Star, Users } from "lucide-react";
import toast from "react-hot-toast";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { api, fallbackProperties, Property } from "@/lib/api";
import { useBookingStore } from "@/lib/store";

export default function PropertyDetailsPage() {
  const params = useParams<{ id: string }>();
  const search = useSearchParams();
  const [property, setProperty] = useState<Property | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const { checkIn, checkOut, guests, setBooking } = useBookingStore();

  useEffect(() => {
    setBooking({
      checkIn: search.get("checkIn") || checkIn,
      checkOut: search.get("checkOut") || checkOut,
      guests: Number(search.get("guests") || guests),
      propertyId: params.id
    });
    api<Property>(`/api/properties/${params.id}`)
      .then(setProperty)
      .catch(() => setProperty(fallbackProperties.find((item) => item.id === params.id || item.slug === params.id) || fallbackProperties[0]));
  }, [params.id]);

  async function book(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!property) return;
    const form = new FormData(event.currentTarget);
    const body = {
      guestName: form.get("guestName"),
      email: form.get("email"),
      phone: form.get("phone"),
      propertyId: property.id,
      checkIn,
      checkOut,
      guests
    };
    if (!checkIn || !checkOut) {
      toast.error("Choose dates before booking");
      return;
    }
    setSubmitting(true);
    try {
      const booking = await api<{ bookingRef: string; totalAmount: number }>("/api/bookings", { method: "POST", body: JSON.stringify(body) });
      toast.success(`Booking request created: ${booking.bookingRef}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Booking failed");
    } finally {
      setSubmitting(false);
    }
  }

  if (!property) return <main className="min-h-screen bg-[#130b08] pt-32 text-center text-white/70">Loading stay...</main>;

  return (
    <main className="min-h-screen bg-[#130b08]">
      <Navbar />
      <section className="section-shell grid gap-10 pb-16 pt-32 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <div className="h-[56vh] rounded-lg bg-cover bg-center" style={{ backgroundImage: `url(${property.images[0]})` }} />
          <div className="mt-8">
            <p className="font-oswald uppercase tracking-[0.24em] text-nistula-ember">{property.location}</p>
            <h1 className="mt-3 font-playfair text-5xl">{property.name}</h1>
            <p className="mt-5 max-w-3xl text-lg leading-8 text-white/70">{property.description}</p>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-4">
            <Stat icon={<Star />} label={`${property.rating} rating`} />
            <Stat icon={<BedDouble />} label={`${property.bedrooms} bedrooms`} />
            <Stat icon={<Users />} label={`Up to ${property.maxGuests}`} />
            <Stat icon={<CalendarCheck />} label={property.availability} />
          </div>
        </div>
        <form onSubmit={book} className="glass sticky top-28 h-fit rounded-lg p-6">
          <p className="font-oswald uppercase tracking-[0.24em] text-nistula-ember">Reserve</p>
          <h2 className="mt-2 font-playfair text-4xl">INR {property.pricePerNight.toLocaleString()}</h2>
          <p className="text-white/54">per night</p>
          <div className="mt-6 grid gap-3">
            <input required name="guestName" className="field" placeholder="Guest name" />
            <input required name="email" type="email" className="field" placeholder="Email" />
            <input required name="phone" className="field" placeholder="Phone" />
            <input required type="date" className="field" value={checkIn} onChange={(event) => setBooking({ checkIn: event.target.value })} />
            <input required type="date" className="field" value={checkOut} onChange={(event) => setBooking({ checkOut: event.target.value })} />
            <input min={1} max={property.maxGuests} type="number" className="field" value={guests} onChange={(event) => setBooking({ guests: Number(event.target.value) })} />
            <button disabled={submitting} className="btn-primary" type="submit">
              <CreditCard className="h-5 w-5" />
              {submitting ? "Creating..." : "Request Booking"}
            </button>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            {property.amenities.map((amenity) => (
              <span key={amenity} className="rounded-full border border-white/10 px-3 py-1 text-xs text-white/64">{amenity}</span>
            ))}
          </div>
        </form>
      </section>
      <Footer />
    </main>
  );
}

function Stat({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="glass rounded-lg p-4 text-sm text-white/74">
      <div className="mb-3 h-5 w-5 text-nistula-ember">{icon}</div>
      {label}
    </div>
  );
}

"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { MapPin, Star, Users } from "lucide-react";
import type { Property } from "@/lib/api";

export function PropertyCard({ property }: { property: Property }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="overflow-hidden rounded-lg border border-white/10 bg-white/[0.055]"
    >
      <div className="h-64 bg-cover bg-center" style={{ backgroundImage: `url(${property.images[0]})` }} />
      <div className="grid gap-4 p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="font-playfair text-2xl">{property.name}</h3>
            <p className="mt-1 flex items-center gap-2 text-sm text-white/62">
              <MapPin className="h-4 w-4 text-nistula-ember" />
              {property.location}
            </p>
          </div>
          <span className="flex items-center gap-1 rounded-full bg-nistula-ember/16 px-3 py-1 text-sm text-nistula-ember">
            <Star className="h-4 w-4 fill-current" />
            {property.rating}
          </span>
        </div>
        <p className="line-clamp-2 text-sm leading-6 text-white/68">{property.description}</p>
        <div className="flex flex-wrap gap-2">
          {property.amenities.slice(0, 3).map((amenity) => (
            <span key={amenity} className="rounded-full border border-white/10 px-3 py-1 text-xs text-white/62">
              {amenity}
            </span>
          ))}
        </div>
        <div className="flex items-center justify-between border-t border-white/10 pt-4">
          <div>
            <p className="font-oswald text-2xl text-nistula-ember">INR {property.pricePerNight.toLocaleString()}</p>
            <p className="text-xs uppercase tracking-[0.16em] text-white/50">per night</p>
          </div>
          <span className="flex items-center gap-2 text-sm text-white/62">
            <Users className="h-4 w-4" />
            Up to {property.maxGuests}
          </span>
        </div>
        <Link href={`/properties/${property.id}`} className="btn-primary">
          View Stay
        </Link>
      </div>
    </motion.article>
  );
}

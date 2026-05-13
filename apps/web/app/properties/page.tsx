"use client";

import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PropertyCard } from "@/components/PropertyCard";
import { api, fallbackProperties, Property } from "@/lib/api";

export default function PropertiesPage() {
  const [properties, setProperties] = useState<Property[]>(fallbackProperties);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<Property[]>("/api/properties")
      .then(setProperties)
      .catch(() => setProperties(fallbackProperties))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const term = search.toLowerCase();
    const result = properties.filter((property) => `${property.name} ${property.location} ${property.amenities.join(" ")}`.toLowerCase().includes(term));
    if (sort === "price-asc") return [...result].sort((a, b) => a.pricePerNight - b.pricePerNight);
    if (sort === "price-desc") return [...result].sort((a, b) => b.pricePerNight - a.pricePerNight);
    if (sort === "rating") return [...result].sort((a, b) => b.rating - a.rating);
    return result;
  }, [properties, search, sort]);

  return (
    <main className="min-h-screen bg-[#130b08]">
      <Navbar />
      <section className="section-shell pb-12 pt-32">
        <h1 className="font-playfair text-5xl">Properties</h1>
        <div className="mt-8 grid gap-3 md:grid-cols-[1fr_220px]">
          <label className="relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-nistula-ember" />
            <input className="field pl-10" placeholder="Search by villa, amenity, or Goa location" value={search} onChange={(event) => setSearch(event.target.value)} />
          </label>
          <select className="field" value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="featured">Featured</option>
            <option value="price-asc">Price low to high</option>
            <option value="price-desc">Price high to low</option>
            <option value="rating">Highest rated</option>
          </select>
        </div>
        {loading ? <p className="mt-10 text-white/62">Loading villas...</p> : null}
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((property) => <PropertyCard key={property.id} property={property} />)}
        </div>
      </section>
      <Footer />
    </main>
  );
}

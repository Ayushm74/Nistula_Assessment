export type Property = {
  id: string;
  slug: string;
  name: string;
  description: string;
  location: string;
  pricePerNight: number;
  rating: number;
  availability: string;
  bedrooms: number;
  maxGuests: number;
  amenities: string[];
  images: string[];
};

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {})
    },
    cache: "no-store"
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${response.status}`);
  }
  return response.json();
}

export const fallbackProperties: Property[] = [
  {
    id: "villa-b1",
    slug: "villa-b1-assagao",
    name: "Villa B1",
    description: "A three-bedroom private pool villa in Assagao with quiet courtyards, chef-on-call service, and polished indoor-outdoor living.",
    location: "Assagao, North Goa",
    pricePerNight: 18000,
    rating: 4.9,
    availability: "Available",
    bedrooms: 3,
    maxGuests: 6,
    amenities: ["Private Pool", "Chef on Call", "High-Speed Wi-Fi", "Caretaker", "Kitchen"],
    images: ["https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=1600"]
  },
  {
    id: "casa-solara",
    slug: "casa-solara-siolim",
    name: "Casa Solara",
    description: "Sun-washed Portuguese-style villa with a garden deck, plunge pool, and intimate dining pavilion.",
    location: "Siolim, North Goa",
    pricePerNight: 22000,
    rating: 4.8,
    availability: "Few dates left",
    bedrooms: 4,
    maxGuests: 8,
    amenities: ["Plunge Pool", "Garden", "Breakfast", "Wi-Fi", "Barbecue"],
    images: ["https://images.unsplash.com/photo-1582719508461-905c673771fd?q=80&w=1600"]
  }
];

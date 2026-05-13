"use client";

import { create } from "zustand";

type BookingState = {
  checkIn: string;
  checkOut: string;
  guests: number;
  propertyId: string;
  setBooking: (input: Partial<Omit<BookingState, "setBooking">>) => void;
};

export const useBookingStore = create<BookingState>((set) => ({
  checkIn: "",
  checkOut: "",
  guests: 2,
  propertyId: "villa-b1",
  setBooking: (input) => set(input)
}));

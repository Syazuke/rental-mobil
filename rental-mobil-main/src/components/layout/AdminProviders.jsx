"use client";

import { RentalProvider } from "@/context/RentalContext";

export default function AdminProviders({ children }) {
  return <RentalProvider>{children}</RentalProvider>;
}

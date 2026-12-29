"use client";

import { RentalProvider } from "@/context/RentalContext";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { BackToTopButton } from "@/components/layout/BackToTopButton";
import { FloatingSupportButton } from "@/components/layout/FloatingSupportButton";
import { MobileActionBar } from "@/components/layout/MobileActionBar";

export default function PublicShell({ initialData, canAccessDashboard = false, children }) {
  return (
    <RentalProvider initialData={initialData}>
      <div className="min-h-screen flex flex-col pb-20 lg:pb-0">
        <Navbar canAccessDashboard={canAccessDashboard} />
        <main className="flex-1">
          {children}
          <BackToTopButton />
        </main>
        <Footer canAccessDashboard={canAccessDashboard} />
        <FloatingSupportButton />
        <MobileActionBar />
      </div>
    </RentalProvider>
  );
}

import React from "react";
import { Footer } from "@/components/Footer";
import { HeroSection } from "@/components/HeroSection";
import { Navbar } from "@/components/Navbar";
import { ProductCatalog } from "@/components/ProductCatalog";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F6]">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <ProductCatalog />
      </main>
      <Footer />
    </div>
  );
}

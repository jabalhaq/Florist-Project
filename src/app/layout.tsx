import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import { CartDrawer } from "@/components/CartDrawer";
import { ProductDetailModal } from "@/components/ProductDetailModal";
import { ToastBanner } from "@/components/ToastBanner";
import { FloristProvider } from "@/context/FloristContext";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Bloom & Co. | Atelier Buket Bunga Segar & Hadiah Estetik",
  description:
    "Toko buket bunga modern Bloom & Co. — custom ukuran buket, warna kertas wrapping, kartu ucapan pribadi, dan pengiriman terjadwal.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${plusJakarta.variable} ${cormorant.variable}`}
    >
      <body className="min-h-screen bg-[#FAF9F6] text-[#2C302E] antialiased">
        <FloristProvider>
          {children}
          <CartDrawer />
          <ProductDetailModal />
          <ToastBanner />
        </FloristProvider>
      </body>
    </html>
  );
}

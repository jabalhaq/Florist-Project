"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Flower2,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  PackageSearch,
  ShoppingBag,
  UserCheck,
  X,
} from "lucide-react";
import { STORE_NAME } from "@/data/mock-data";
import { useFlorist } from "@/context/FloristContext";

export function Navbar() {
  const pathname = usePathname();
  const { cartCount, currentUser, isHydrated, logout, setIsCartOpen } =
    useFlorist();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAdminPage = pathname.startsWith("/admin");
  const isTrackPage = pathname.startsWith("/cek-pesanan");
  const isLoginPage = pathname.startsWith("/login");
  const displayedCount = isHydrated ? cartCount : 0;
  const activeUser = isHydrated ? currentUser : null;
  const firstName = activeUser?.fullName.split(" ")[0] ?? "";

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#E5DFD7] bg-[#FAF9F6]/90 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link
          href="/"
          className="group flex items-center gap-2.5 text-[#2C302E] transition"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F4E7E1] text-[#4A6B5D] ring-1 ring-[#4A6B5D]/15 transition group-hover:bg-[#4A6B5D] group-hover:text-[#FAF9F6]">
            <Flower2 className="h-5 w-5" strokeWidth={1.75} />
          </span>
          <div className="flex flex-col">
            <span className="font-serif text-2xl font-semibold tracking-tight leading-none">
              {STORE_NAME}
            </span>
            <span className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.2em] text-[#646B67]">
              Botanical Atelier
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-2 md:flex">
          <Link
            href="/#katalog"
            className={`rounded-full px-3.5 py-2 text-sm font-medium transition ${
              pathname === "/"
                ? "bg-[#E8EFEA] text-[#4A6B5D]"
                : "text-[#2C302E]/80 hover:bg-[#F4E7E1]/70 hover:text-[#2C302E]"
            }`}
          >
            Katalog
          </Link>

          <Link
            href="/cek-pesanan"
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition ${
              isTrackPage
                ? "bg-[#E8EFEA] text-[#4A6B5D]"
                : "text-[#2C302E]/80 hover:bg-[#F4E7E1]/70 hover:text-[#2C302E]"
            }`}
          >
            <PackageSearch className="h-4 w-4" />
            Cek Pesanan
          </Link>

          {activeUser?.role === "admin" && !isAdminPage && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD7] bg-white px-3.5 py-2 text-sm font-medium text-[#2C302E] transition hover:border-[#4A6B5D] hover:text-[#4A6B5D]"
            >
              <LayoutDashboard className="h-4 w-4" />
              Admin
            </Link>
          )}

          {activeUser ? (
            <div className="inline-flex items-center gap-1 rounded-full border border-[#E5DFD7] bg-white py-1 pl-3 pr-1.5">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2C302E] hover:text-[#4A6B5D]"
              >
                <UserCheck className="h-3.5 w-3.5 text-[#4A6B5D]" />
                <span>{firstName}</span>
                {activeUser.role === "admin" && (
                  <span className="rounded-full bg-[#F4E7E1] px-2 py-0.5 text-[10px] font-bold uppercase text-[#4A6B5D]">
                    Admin
                  </span>
                )}
              </Link>
              <button
                type="button"
                onClick={logout}
                title="Keluar akun"
                aria-label="Keluar akun"
                className="ml-1 flex h-7 w-7 items-center justify-center rounded-full text-[#646B67] transition hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-medium transition ${
                isLoginPage
                  ? "border-[#4A6B5D] bg-[#E8EFEA] text-[#4A6B5D]"
                  : "border-[#E5DFD7] bg-white text-[#2C302E] hover:border-[#4A6B5D] hover:text-[#4A6B5D]"
              }`}
            >
              <LogIn className="h-4 w-4" />
              Masuk
            </Link>
          )}

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label="Buka keranjang belanja"
            className="relative ml-0.5 inline-flex items-center gap-2 rounded-full bg-[#4A6B5D] px-4 py-2 text-sm font-medium text-[#FAF9F6] shadow-sm transition hover:bg-[#3B574B] cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Keranjang</span>
            <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-[#F4E7E1] px-1.5 py-0.5 text-xs font-bold text-[#2C302E]">
              {displayedCount}
            </span>
          </button>
        </nav>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label="Buka keranjang belanja"
            className="relative inline-flex items-center gap-1.5 rounded-full bg-[#4A6B5D] px-3.5 py-2 text-xs font-semibold text-[#FAF9F6] shadow-sm"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>{displayedCount}</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle menu navigasi"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E5DFD7] bg-white text-[#2C302E]"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileMenuOpen && (
        <div className="border-t border-[#E5DFD7] bg-[#FAF9F6] px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1.5">
            <Link
              href="/#katalog"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#2C302E] hover:bg-[#F4E7E1]/60"
            >
              Katalog Buket
            </Link>
            <Link
              href="/cek-pesanan"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#2C302E] hover:bg-[#F4E7E1]/60"
            >
              <PackageSearch className="h-4 w-4 text-[#4A6B5D]" />
              Cek Pesanan
            </Link>
            {activeUser?.role === "admin" && !isAdminPage && (
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 rounded-xl bg-white px-3.5 py-2.5 text-sm font-medium text-[#4A6B5D] ring-1 ring-[#E5DFD7]"
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard Admin
              </Link>
            )}

            {activeUser ? (
              <div className="mt-1 flex items-center justify-between rounded-xl border border-[#E5DFD7] bg-white px-3.5 py-2.5">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 text-sm font-semibold text-[#2C302E]"
                >
                  <UserCheck className="h-4 w-4 text-[#4A6B5D]" />
                  <span>{activeUser.fullName}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Keluar
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 rounded-xl bg-[#E8EFEA] px-3.5 py-2.5 text-sm font-semibold text-[#4A6B5D]"
              >
                <LogIn className="h-4 w-4" />
                Masuk / Daftar Akun
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

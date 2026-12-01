"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ClipboardList,
  Clock,
  Database,
  Eye,
  EyeOff,
  Flower2,
  KeyRound,
  Loader2,
  LogOut,
  Mail,
  Package,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { AdminOrdersTab } from "@/components/admin/AdminOrdersTab";
import { AdminProductsTab } from "@/components/admin/AdminProductsTab";
import { Navbar } from "@/components/Navbar";
import { useFlorist } from "@/context/FloristContext";
import { formatRupiah } from "@/lib/format";

type AdminTab = "orders" | "products";

export default function AdminDashboardPage() {
  const {
    isHydrated,
    dbStatus,
    dbMessage,
    isSyncingDb,
    orders,
    products,
    currentUser,
    login,
    logout,
    resetDemoData,
    migrateDummyToSupabase,
  } = useFlorist();

  const [activeTab, setActiveTab] = useState<AdminTab>("orders");
  const [confirmReset, setConfirmReset] = useState(false);

  // Admin gate form state
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const stats = useMemo(() => {
    const pendingCount = orders.filter(
      (o) => o.status === "Menunggu Konfirmasi"
    ).length;
    const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);
    const availableProducts = products.filter(
      (p) => p.stockStatus !== "Habis" && p.stockCount > 0
    ).length;

    return {
      totalOrders: orders.length,
      pendingCount,
      totalRevenue,
      availableProducts,
    };
  }, [orders, products]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setIsLoggingIn(true);
    try {
      const res = await login({ email: adminEmail, password: adminPassword });
      if (!res.ok) {
        setLoginError(res.error);
        return;
      }
      if (res.user.role !== "admin") {
        setLoginError(
          "Akun ini memiliki role 'customer'. Ubah kolom role menjadi 'admin' di tabel profiles pada Supabase Table Editor."
        );
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const isAuthorizedAdmin = isHydrated && currentUser?.role === "admin";

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F6]">
      <Navbar />

      {!isHydrated ? (
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
          <div className="h-96 animate-pulse rounded-3xl border border-[#E5DFD7] bg-white" />
        </main>
      ) : !isAuthorizedAdmin ? (
        <main className="mx-auto flex w-full max-w-lg flex-1 items-center px-4 py-12 sm:px-6">
          <div className="w-full rounded-[2rem] border border-[#E5DFD7] bg-white p-7 shadow-sm sm:p-9">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F4E7E1] text-[#4A6B5D]">
                <ShieldCheck className="h-6 w-6" />
              </span>
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4A6B5D]">
                  Akses Pengelola Toko
                </span>
                <h1 className="font-serif text-3xl font-semibold text-[#2C302E]">
                  Login Admin Atelier
                </h1>
              </div>
            </div>

            <p className="mt-3 text-sm text-[#646B67]">
              Masuk sebagai pengelola toko untuk mengelola pesanan masuk,
              mencetak kartu ucapan, dan memperbarui katalog buket.
            </p>

            {currentUser && currentUser.role !== "admin" && (
              <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
                Saat ini Anda masuk sebagai <strong>{currentUser.fullName}</strong>{" "}
                (role: <code>customer</code>). Untuk akses admin, ubah kolom{" "}
                <code>role</code> akun Anda menjadi <code>admin</code> di
                Supabase Table Editor &rarr; tabel <code>profiles</code>, lalu
                muat ulang halaman.
              </div>
            )}

            {loginError && (
              <div
                role="alert"
                className="mt-4 flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleAdminLogin} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="mb-1.5 block text-xs font-semibold text-[#2C302E]"
                >
                  Email Admin
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#646B67]" />
                  <input
                    id="admin-email"
                    type="email"
                    required
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    className="w-full rounded-xl border border-[#E5DFD7] bg-[#FAF9F6] py-3 pl-10 pr-4 text-sm text-[#2C302E] focus:border-[#4A6B5D] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-1.5 block text-xs font-semibold text-[#2C302E]"
                >
                  Kata Sandi
                </label>
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#646B67]" />
                  <input
                    id="admin-password"
                    type={showPass ? "text" : "password"}
                    required
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="Masukkan kata sandi akun admin"
                    className="w-full rounded-xl border border-[#E5DFD7] bg-[#FAF9F6] py-3 pl-10 pr-11 text-sm text-[#2C302E] focus:border-[#4A6B5D] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((prev) => !prev)}
                    aria-label="Toggle kata sandi"
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#646B67] cursor-pointer"
                  >
                    {showPass ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoggingIn}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#4A6B5D] px-6 py-3.5 text-sm font-semibold text-[#FAF9F6] transition hover:bg-[#3B574B] disabled:opacity-65 cursor-pointer"
              >
                {isLoggingIn ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Memverifikasi Supabase Auth...
                  </>
                ) : (
                  "Masuk Dashboard Admin"
                )}
              </button>
            </form>

            <div className="mt-5 border-t border-[#E5DFD7] pt-5">
              <p className="rounded-2xl bg-[#FAF9F6] p-3 text-xs leading-relaxed text-[#646B67]">
                Belum punya akun Admin? Daftar akun baru di{" "}
                <Link href="/login" className="font-semibold text-[#4A6B5D] underline">
                  halaman Login/Daftar
                </Link>
                , lalu ubah kolom <code>role</code> akun Anda menjadi{" "}
                <code>admin</code> di <strong>Supabase Table Editor &rarr; profiles</strong>.
              </p>

              <Link
                href="/"
                className="mt-3 flex w-full items-center justify-center gap-1.5 text-xs font-medium text-[#646B67] hover:text-[#2C302E]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Kembali ke Toko Pembeli
              </Link>
            </div>
          </div>
        </main>
      ) : (
        <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:px-8">
          {/* Admin Sidebar */}
          <aside className="w-full shrink-0 lg:w-64">
            <div className="sticky top-24 rounded-3xl border border-[#E5DFD7] bg-white p-4 shadow-xs">
              <div className="border-b border-[#E5DFD7] px-2 pb-4">
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#4A6B5D]">
                  Atelier Manager
                </span>
                <h1 className="mt-1 font-serif text-2xl font-semibold text-[#2C302E]">
                  Dashboard Admin
                </h1>
                <p className="mt-1 text-xs text-[#646B67]">
                  Masuk: {currentUser.fullName}
                </p>
              </div>

              {/* Sidebar Navigation Tabs */}
              <nav
                aria-label="Navigasi Admin"
                className="mt-4 flex flex-row gap-2 overflow-x-auto lg:flex-col"
              >
                <button
                  type="button"
                  onClick={() => setActiveTab("orders")}
                  className={`flex flex-1 items-center justify-between gap-2 rounded-2xl px-4 py-3 text-left text-sm font-semibold transition lg:flex-none cursor-pointer ${
                    activeTab === "orders"
                      ? "bg-[#4A6B5D] text-[#FAF9F6] shadow-xs"
                      : "text-[#2C302E] hover:bg-[#F4E7E1]/60"
                  }`}
                >
                  <span className="flex items-center gap-2.5 whitespace-nowrap">
                    <ClipboardList className="h-4 w-4" />
                    Manajemen Pesanan
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      activeTab === "orders"
                        ? "bg-[#F4E7E1] text-[#2C302E]"
                        : "bg-[#F4E7E1] text-[#4A6B5D]"
                    }`}
                  >
                    {orders.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("products")}
                  className={`flex flex-1 items-center justify-between gap-2 rounded-2xl px-4 py-3 text-left text-sm font-semibold transition lg:flex-none cursor-pointer ${
                    activeTab === "products"
                      ? "bg-[#4A6B5D] text-[#FAF9F6] shadow-xs"
                      : "text-[#2C302E] hover:bg-[#F4E7E1]/60"
                  }`}
                >
                  <span className="flex items-center gap-2.5 whitespace-nowrap">
                    <Flower2 className="h-4 w-4" />
                    Manajemen Produk
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      activeTab === "products"
                        ? "bg-[#F4E7E1] text-[#2C302E]"
                        : "bg-[#F4E7E1] text-[#4A6B5D]"
                    }`}
                  >
                    {products.length}
                  </span>
                </button>
              </nav>

              {/* Sidebar Secondary Actions */}
              <div className="mt-5 space-y-2 border-t border-[#E5DFD7] pt-4">
                <Link
                  href="/"
                  className="flex w-full items-center gap-2 rounded-2xl border border-[#E5DFD7] bg-[#FAF9F6] px-4 py-2.5 text-xs font-semibold text-[#2C302E] transition hover:border-[#4A6B5D] hover:text-[#4A6B5D]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Kembali ke Toko Pembeli
                </Link>

                <button
                  type="button"
                  onClick={logout}
                  className="flex w-full items-center gap-2 rounded-2xl px-4 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Keluar Akun Admin
                </button>

                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="flex w-full items-center gap-2 rounded-2xl px-4 py-2 text-xs font-medium text-[#646B67] transition hover:bg-[#F4E7E1]/60 hover:text-[#2C302E] cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset Data Demo
                  </button>
                ) : (
                  <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs">
                    <p className="font-medium text-amber-900">
                      Kembalikan data awal?
                    </p>
                    <div className="mt-2 flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          resetDemoData();
                          setConfirmReset(false);
                        }}
                        className="rounded-full bg-[#4A6B5D] px-3 py-1 font-semibold text-white cursor-pointer"
                      >
                        Ya, Reset
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="rounded-full bg-white px-3 py-1 font-semibold text-[#646B67] cursor-pointer"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </aside>

          {/* Main Content Area */}
          <main className="min-w-0 flex-1 space-y-6">
            {/* Supabase Connection & Migration Banner */}
            <section
              className={`flex flex-col justify-between gap-3 rounded-3xl border px-5 py-4 sm:flex-row sm:items-center ${
                dbStatus === "connected"
                  ? "border-[#4A6B5D]/25 bg-[#E8EFEA]/65 text-[#2C302E]"
                  : "border-amber-200 bg-amber-50/90 text-amber-950"
              }`}
            >
              <div className="flex items-start gap-3">
                <Database className="mt-0.5 h-5 w-5 shrink-0 text-[#4A6B5D]" />
                <div className="text-xs leading-relaxed">
                  <p className="font-semibold">
                    {dbStatus === "connected"
                      ? "Terhubung ke Database Supabase"
                      : dbStatus === "needs_schema"
                        ? "Menunggu Eksekusi Schema SQL di Supabase"
                        : dbStatus === "checking"
                          ? "Memeriksa koneksi Supabase..."
                          : "Mode Penyimpanan Lokal"}
                  </p>
                  <p className="mt-0.5 opacity-85">
                    {dbStatus === "connected"
                      ? "Perubahan produk, pesanan baru, dan update status tersimpan langsung ke PostgreSQL Supabase."
                      : dbMessage ||
                        "Jalankan file supabase/schema.sql di Supabase Dashboard -> SQL Editor lalu klik Sinkronkan."}
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={isSyncingDb}
                onClick={() => void migrateDummyToSupabase()}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#4A6B5D] px-4 py-2 text-xs font-semibold text-[#FAF9F6] transition hover:bg-[#3B574B] disabled:opacity-60 cursor-pointer"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${isSyncingDb ? "animate-spin" : ""}`}
                />
                {isSyncingDb
                  ? "Menyinkronkan..."
                  : dbStatus === "connected"
                    ? "Migrasi Ulang Data Dummy"
                    : "Sinkron & Migrasi ke Supabase"}
              </button>
            </section>

            {/* Quick Metrics */}
            <section className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
              <div className="rounded-3xl border border-[#E5DFD7] bg-white p-4 shadow-xs">
                <div className="flex items-center justify-between text-[#4A6B5D]">
                  <span className="text-xs font-medium text-[#646B67]">
                    Total Pesanan
                  </span>
                  <ClipboardList className="h-4 w-4" />
                </div>
                <p className="mt-2 font-serif text-3xl font-semibold text-[#2C302E]">
                  {stats.totalOrders}
                </p>
              </div>

              <div className="rounded-3xl border border-[#E5DFD7] bg-white p-4 shadow-xs">
                <div className="flex items-center justify-between text-amber-700">
                  <span className="text-xs font-medium text-[#646B67]">
                    Menunggu Konfirmasi
                  </span>
                  <Clock className="h-4 w-4" />
                </div>
                <p className="mt-2 font-serif text-3xl font-semibold text-[#2C302E]">
                  {stats.pendingCount}
                </p>
              </div>

              <div className="rounded-3xl border border-[#E5DFD7] bg-white p-4 shadow-xs">
                <div className="flex items-center justify-between text-[#4A6B5D]">
                  <span className="text-xs font-medium text-[#646B67]">
                    Total Nilai Pesanan
                  </span>
                  <Wallet className="h-4 w-4" />
                </div>
                <p className="mt-2 font-serif text-2xl font-semibold text-[#4A6B5D] sm:text-3xl">
                  {formatRupiah(stats.totalRevenue)}
                </p>
              </div>

              <div className="rounded-3xl border border-[#E5DFD7] bg-white p-4 shadow-xs">
                <div className="flex items-center justify-between text-[#4A6B5D]">
                  <span className="text-xs font-medium text-[#646B67]">
                    Buket Tersedia
                  </span>
                  <Package className="h-4 w-4" />
                </div>
                <p className="mt-2 font-serif text-3xl font-semibold text-[#2C302E]">
                  {`${stats.availableProducts}/${products.length}`}
                </p>
              </div>
            </section>

            {/* Active Tab View */}
            {activeTab === "orders" ? (
              <AdminOrdersTab />
            ) : (
              <AdminProductsTab />
            )}
          </main>
        </div>
      )}
    </div>
  );
}

"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  Flower2,
  KeyRound,
  LayoutDashboard,
  Loader2,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
  UserPlus,
} from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { SafeImage } from "@/components/SafeImage";
import { HERO_IMAGE_URL } from "@/data/mock-data";
import { useFlorist } from "@/context/FloristContext";

type AuthMode = "login" | "register";

function LoginViewContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get("redirect") || "/";

  const { isHydrated, dbStatus, currentUser, login, register, logout } =
    useFlorist();

  const [mode, setMode] = useState<AuthMode>("login");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  // Login Form
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Register Form
  const [fullName, setFullName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [defaultAddress, setDefaultAddress] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setIsSubmitting(true);

    try {
      const result = await login({ email: loginEmail, password: loginPassword });
      if (!result.ok) {
        setErrorMsg(result.error);
        return;
      }
      if (result.user.role === "admin" && redirectTarget === "/") {
        router.push("/admin");
      } else {
        router.push(redirectTarget);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (regPassword !== confirmPassword) {
      setErrorMsg("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await register({
        fullName,
        email: regEmail,
        whatsapp,
        defaultAddress,
        password: regPassword,
      });

      if (!result.ok) {
        setErrorMsg(result.error);
        return;
      }

      if (result.needsEmailConfirmation) {
        setInfoMsg(
          result.profileSynced
            ? "Akun berhasil dibuat di Supabase Auth dan profil tersimpan ke tabel profiles! Silakan cek inbox email Anda untuk konfirmasi sebelum masuk (atau matikan 'Confirm email' di Supabase Auth Settings agar langsung login)."
            : `Akun berhasil dibuat di Supabase Auth, tetapi sinkronisasi ke tabel public.profiles gagal (${result.profileError ?? "periksa GRANT/RLS"}). Jalankan supabase/profiles_trigger.sql di Supabase SQL Editor.`
        );
        setMode("login");
        setLoginEmail(regEmail);
        setLoginPassword("");
        return;
      }

      router.push(redirectTarget);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isHydrated) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-[520px] animate-pulse rounded-3xl border border-[#E5DFD7] bg-white" />
      </div>
    );
  }

  if (currentUser) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14 sm:px-6">
        <div className="rounded-3xl border border-[#E5DFD7] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E8EFEA] text-[#4A6B5D]">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <span className="mt-4 inline-block rounded-full bg-[#F4E7E1] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#4A6B5D]">
            {currentUser.role === "admin" ? "Akun Admin Atelier" : "Akun Pembeli"}
          </span>
          <h1 className="mt-3 font-serif text-3xl font-semibold text-[#2C302E]">
            Halo, {currentUser.fullName}
          </h1>
          <p className="mt-1 text-sm text-[#646B67]">{currentUser.email}</p>
          {currentUser.whatsapp && (
            <p className="mt-1 text-xs text-[#646B67]">
              WhatsApp: {currentUser.whatsapp}
            </p>
          )}

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href={currentUser.role === "admin" ? "/admin" : "/#katalog"}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#4A6B5D] px-6 py-3 text-sm font-semibold text-[#FAF9F6] transition hover:bg-[#3B574B]"
            >
              {currentUser.role === "admin" ? (
                <>
                  <LayoutDashboard className="h-4 w-4" />
                  Buka Dashboard Admin
                </>
              ) : (
                <>
                  Lanjut Belanja Buket
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Link>

            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#E5DFD7] bg-[#FAF9F6] px-6 py-3 text-sm font-semibold text-[#2C302E] transition hover:bg-[#F4E7E1] cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              Keluar Akun
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="grid overflow-hidden rounded-[2rem] border border-[#E5DFD7] bg-white shadow-sm lg:grid-cols-12">
        {/* Left Botanical Showcase */}
        <div className="relative hidden flex-col justify-between bg-[#F4E7E1]/65 p-8 lg:col-span-5 lg:flex">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4A6B5D]">
              <Sparkles className="h-3.5 w-3.5" />
              Supabase Auth Member
            </span>
            <h1 className="mt-4 font-serif text-4xl font-semibold leading-tight text-[#2C302E]">
              Selamat Datang di Atelier Bunga Kami
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#646B67]">
              Daftar atau masuk menggunakan akun resmi Anda. Data profil
              otomatis tersinkronisasi ke database Supabase untuk checkout yang
              lebih cepat.
            </p>
          </div>

          <div className="my-6 overflow-hidden rounded-2xl border border-[#E5DFD7] bg-white p-2 shadow-xs">
            <div className="aspect-[4/3] overflow-hidden rounded-xl">
              <SafeImage
                src={HERO_IMAGE_URL}
                alt="Buket bunga Bloom & Co."
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <ul className="space-y-2 text-xs text-[#2C302E]/85">
            <li className="flex items-center gap-2">
              <Flower2 className="h-4 w-4 shrink-0 text-[#4A6B5D]" />
              <span>Checkout otomatis terisi dengan profil terverifikasi</span>
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#4A6B5D]" />
              <span>Autentikasi aman langsung via Supabase Auth</span>
            </li>
          </ul>
        </div>

        {/* Right Login / Register Form */}
        <div className="p-6 sm:p-10 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Mode Tabs */}
            <div className="inline-flex rounded-full border border-[#E5DFD7] bg-[#FAF9F6] p-1">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setErrorMsg(null);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold transition sm:text-sm cursor-pointer ${
                  mode === "login"
                    ? "bg-[#4A6B5D] text-[#FAF9F6] shadow-xs"
                    : "text-[#646B67] hover:text-[#2C302E]"
                }`}
              >
                <LogIn className="h-3.5 w-3.5" />
                Masuk
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setErrorMsg(null);
                  setInfoMsg(null);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold transition sm:text-sm cursor-pointer ${
                  mode === "register"
                    ? "bg-[#4A6B5D] text-[#FAF9F6] shadow-xs"
                    : "text-[#646B67] hover:text-[#2C302E]"
                }`}
              >
                <UserPlus className="h-3.5 w-3.5" />
                Daftar Akun
              </button>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8EFEA] px-3 py-1 text-[11px] font-semibold text-[#3B574B]">
              <Database className="h-3 w-3" />
              Supabase Auth
            </span>
          </div>

          <div className="mt-6">
            <h2 className="font-serif text-3xl font-semibold text-[#2C302E]">
              {mode === "login"
                ? "Masuk ke Akun Anda"
                : "Buat Akun Pembeli Baru"}
            </h2>
            <p className="mt-1 text-sm text-[#646B67]">
              {mode === "login"
                ? "Masuk menggunakan email dan kata sandi akun Supabase Anda."
                : "Pendaftaran langsung tersimpan di Supabase Auth dan tabel profiles."}
            </p>
          </div>

          {dbStatus === "needs_schema" && (
            <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
              Catatan: Tabel <code>public.profiles</code> belum terdeteksi di
              Supabase. Jalankan <code>supabase/schema.sql</code> di Supabase SQL
              Editor agar data user juga muncul di Table Editor.
            </div>
          )}

          {infoMsg && (
            <div
              role="status"
              className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[#4A6B5D]/30 bg-[#E8EFEA] px-4 py-3 text-xs font-medium text-[#2C302E]"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4A6B5D]" />
              <span>{infoMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="mt-4 flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {mode === "login" ? (
            <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block text-xs font-semibold text-[#2C302E]"
                >
                  Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#646B67]" />
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full rounded-xl border border-[#E5DFD7] bg-[#FAF9F6] py-3 pl-10 pr-4 text-sm text-[#2C302E] focus:border-[#4A6B5D] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block text-xs font-semibold text-[#2C302E]"
                >
                  Kata Sandi
                </label>
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#646B67]" />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    className="w-full rounded-xl border border-[#E5DFD7] bg-[#FAF9F6] py-3 pl-10 pr-11 text-sm text-[#2C302E] focus:border-[#4A6B5D] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label="Tampilkan atau sembunyikan kata sandi"
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#646B67] hover:text-[#2C302E] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#4A6B5D] px-6 py-3.5 text-sm font-semibold text-[#FAF9F6] shadow-xs transition hover:bg-[#3B574B] disabled:opacity-65 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Memverifikasi...
                  </>
                ) : (
                  <>
                    <LogIn className="h-4 w-4" />
                    Masuk Sekarang
                  </>
                )}
              </button>

              <p className="pt-2 text-center text-xs text-[#646B67]">
                Belum punya akun?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setMode("register");
                    setErrorMsg(null);
                    setInfoMsg(null);
                  }}
                  className="font-semibold text-[#4A6B5D] hover:underline cursor-pointer"
                >
                  Daftar akun baru di sini
                </button>
              </p>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="reg-name"
                    className="mb-1 block text-xs font-semibold text-[#2C302E]"
                  >
                    Nama Lengkap *
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#646B67]" />
                    <input
                      id="reg-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Nama lengkap Anda"
                      className="w-full rounded-xl border border-[#E5DFD7] bg-[#FAF9F6] py-2.5 pl-10 pr-3.5 text-sm text-[#2C302E] focus:border-[#4A6B5D] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="reg-wa"
                    className="mb-1 block text-xs font-semibold text-[#2C302E]"
                  >
                    No. WhatsApp *
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#646B67]" />
                    <input
                      id="reg-wa"
                      type="tel"
                      required
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder="0812xxxxxxxx"
                      className="w-full rounded-xl border border-[#E5DFD7] bg-[#FAF9F6] py-2.5 pl-10 pr-3.5 text-sm text-[#2C302E] focus:border-[#4A6B5D] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="reg-email"
                  className="mb-1 block text-xs font-semibold text-[#2C302E]"
                >
                  Email *
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#646B67]" />
                  <input
                    id="reg-email"
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full rounded-xl border border-[#E5DFD7] bg-[#FAF9F6] py-2.5 pl-10 pr-3.5 text-sm text-[#2C302E] focus:border-[#4A6B5D] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="reg-address"
                  className="mb-1 block text-xs font-semibold text-[#2C302E]"
                >
                  Alamat Utama (Opsional)
                </label>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#646B67]" />
                  <input
                    id="reg-address"
                    type="text"
                    value={defaultAddress}
                    onChange={(e) => setDefaultAddress(e.target.value)}
                    placeholder="Alamat pengiriman favorit Anda"
                    className="w-full rounded-xl border border-[#E5DFD7] bg-[#FAF9F6] py-2.5 pl-10 pr-3.5 text-sm text-[#2C302E] focus:border-[#4A6B5D] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="reg-password"
                    className="mb-1 block text-xs font-semibold text-[#2C302E]"
                  >
                    Kata Sandi (min. 6) *
                  </label>
                  <input
                    id="reg-password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-[#E5DFD7] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#2C302E] focus:border-[#4A6B5D] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reg-confirm"
                    className="mb-1 block text-xs font-semibold text-[#2C302E]"
                  >
                    Ulangi Kata Sandi *
                  </label>
                  <input
                    id="reg-confirm"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-[#E5DFD7] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#2C302E] focus:border-[#4A6B5D] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#4A6B5D] px-6 py-3.5 text-sm font-semibold text-[#FAF9F6] shadow-xs transition hover:bg-[#3B574B] disabled:opacity-65 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Mendaftarkan Akun...
                  </>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4" />
                    Daftar Akun Supabase
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F6]">
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
              <div className="h-[520px] animate-pulse rounded-3xl border border-[#E5DFD7] bg-white" />
            </div>
          }
        >
          <LoginViewContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

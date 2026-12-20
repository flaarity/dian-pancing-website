"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Search,
  MessageCircle,
  ShoppingCart,
  User,
  LogOut,
  ChevronDown,
  Menu,
  X,
  ShieldCheck,
  Award,
  Package,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export interface HeaderUser {
  idPelanggan: string;
  namaLengkap: string;
  email: string;
  role: "PELANGGAN" | "ADMIN";
  isAffiliator: boolean;
  cartCount: number;
}

const NAV_ITEMS = [
  { href: "/", label: "Beranda" },
  { href: "/produk", label: "Produk" },
  { href: "/rekomendasi", label: "Rekomendasi AI" },
  { href: "/community", label: "Community" },
  { href: "/pesanan", label: "Pesanan" },
];

export function SiteHeader({ user }: { user: HeaderUser | null }) {
  const pathname = usePathname();
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMobileOpen(false);
        setProfileOpen(false);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    setMobileOpen(false);
    if (q) {
      router.push(`/produk?q=${encodeURIComponent(q)}`);
    } else {
      router.push("/produk");
    }
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setProfileOpen(false);
      setMobileOpen(false);
      router.push("/");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  const cartCount = user?.cartCount ?? 0;
  const cartBadgeLabel = cartCount > 99 ? "99+" : String(cartCount);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0B2A3C] text-white shadow-md">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3 lg:px-8">
        {/* Logo & Brand */}
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2 rounded-xl pr-1 transition hover:opacity-90 sm:gap-2.5"
        >
          <BrandLogo size="md" />
          <div className="min-w-0 leading-tight">
            <span className="block truncate text-sm font-extrabold tracking-tight text-white sm:text-lg">
              Dian Pancing<span className="hidden sm:inline"> Solo</span>
            </span>
            <span className="hidden truncate text-[11px] font-medium text-[#9AD3DF] sm:block">
              Terpercaya Sejak 2015
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Menu Utama">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                  active
                    ? "bg-[#0E6B7B] text-white shadow-sm"
                    : "text-slate-200 hover:bg-white/10 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Search Bar Desktop */}
        <form
          onSubmit={handleSearch}
          className="hidden max-w-md flex-1 items-center md:flex"
          role="search"
        >
          <div className="relative w-full">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari joran, reel, umpan, senar PE..."
              className="w-full rounded-xl border border-white/15 bg-white/10 py-2 pl-10 pr-4 text-sm text-white placeholder:text-slate-300 focus:border-[#F7941D] focus:bg-white focus:text-[#0B2A3C] focus:placeholder:text-slate-400 focus:outline-none"
            />
          </div>
        </form>

        {/* Right Actions */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* Chat Community Icon */}
          <Link
            href="/community/chat"
            title="Chat Community Pemancing"
            aria-label="Chat Community Pemancing"
            className={`relative flex h-11 w-11 items-center justify-center rounded-xl transition ${
              isActive("/community/chat")
                ? "bg-[#0E6B7B] text-white"
                : "bg-white/10 text-slate-100 hover:bg-white/20"
            }`}
          >
            <MessageCircle className="h-5 w-5" />
          </Link>

          {/* Keranjang Icon + Badge */}
          <Link
            href="/keranjang"
            title={`Keranjang Belanja (${cartCount} item)`}
            aria-label={`Keranjang Belanja (${cartCount} item)`}
            className={`relative flex h-11 w-11 items-center justify-center rounded-xl transition ${
              isActive("/keranjang")
                ? "bg-[#0E6B7B] text-white"
                : "bg-white/10 text-slate-100 hover:bg-white/20"
            }`}
          >
            <ShoppingCart className="h-5 w-5 shrink-0" />
            <span
              data-testid="cart-badge"
              className="pointer-events-none absolute -right-1.5 -top-1.5 z-10 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#F7941D] px-1 text-[9.5px] font-extrabold leading-none tracking-tight text-white shadow-sm ring-2 ring-[#0B2A3C]"
            >
              {cartBadgeLabel}
            </span>
          </Link>

          {/* Auth Buttons or Profile Menu (Desktop) */}
          <div className="hidden items-center gap-2 sm:flex">
            {!user ? (
              <>
                <Link
                  href="/masuk"
                  className="rounded-xl border border-white/25 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Masuk
                </Link>
                <Link
                  href="/daftar"
                  className="rounded-xl bg-[#F7941D] px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#E0800E]"
                >
                  Daftar
                </Link>
              </>
            ) : (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen((v) => !v)}
                  className="flex items-center gap-2 rounded-xl bg-[#0E6B7B] px-3 py-2 text-sm font-semibold text-white transition hover:bg-[#0B5663]"
                  aria-expanded={profileOpen}
                >
                  <User className="h-4 w-4" />
                  <span className="max-w-[130px] truncate">
                    {user.namaLengkap.split(" ")[0]}
                  </span>
                  <ChevronDown className="h-4 w-4 opacity-80" />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-[#D4E4EC] bg-white p-2 text-[#0B2A3C] shadow-xl">
                    <div className="border-b border-slate-100 px-3 py-2.5">
                      <p className="truncate text-sm font-bold">
                        {user.namaLengkap}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {user.email}
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        <span className="rounded-full bg-[#EAF4F8] px-2 py-0.5 text-[10px] font-semibold text-[#0E6B7B]">
                          {user.role === "ADMIN" ? "Admin Toko" : "Pelanggan"}
                        </span>
                        {user.isAffiliator && (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                            Affiliator
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="py-1">
                      <Link
                        href="/profil"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium hover:bg-[#F2F8FB]"
                      >
                        <User className="h-4 w-4 text-[#0E6B7B]" />
                        Profil Akun
                      </Link>
                      <Link
                        href="/pesanan"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium hover:bg-[#F2F8FB]"
                      >
                        <Package className="h-4 w-4 text-[#0E6B7B]" />
                        Pesanan Saya
                      </Link>
                      <Link
                        href="/affiliator"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium hover:bg-[#F2F8FB]"
                      >
                        <Award className="h-4 w-4 text-[#F7941D]" />
                        {user.isAffiliator ? "Dashboard Affiliator" : "Daftar Affiliator"}
                      </Link>
                      {user.role === "ADMIN" && (
                        <Link
                          href="/admin"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-[#0E6B7B] hover:bg-[#F2F8FB]"
                        >
                          <ShieldCheck className="h-4 w-4" />
                          Panel Admin
                        </Link>
                      )}
                    </div>

                    <div className="border-t border-slate-100 pt-1">
                      <button
                        type="button"
                        onClick={handleLogout}
                        disabled={loggingOut}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60"
                      >
                        <LogOut className="h-4 w-4" />
                        {loggingOut ? "Keluar..." : "Keluar"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-white lg:hidden"
            aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Search Bar (dedicated row on < md) */}
      <div className="border-t border-white/10 bg-[#082231] px-3 py-2 md:hidden">
        <form onSubmit={handleSearch} role="search">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari joran, reel, umpan, senar PE..."
              className="h-11 w-full rounded-xl border border-white/15 bg-white/10 py-2 pl-10 pr-4 text-sm text-white placeholder:text-slate-300 focus:border-[#F7941D] focus:bg-white focus:text-[#0B2A3C] focus:outline-none"
            />
          </div>
        </form>
      </div>

      {/* Mobile Slide Drawer */}
      <div
        className={`fixed inset-0 z-50 lg:hidden ${
          mobileOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
        aria-hidden={!mobileOpen}
      >
        {/* Backdrop */}
        <div
          onClick={() => setMobileOpen(false)}
          className={`fixed inset-0 bg-[#051824]/65 backdrop-blur-xs transition-opacity duration-300 ${
            mobileOpen ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Drawer Panel */}
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Menu Navigasi & Akun"
          className={`fixed inset-y-0 right-0 z-10 flex h-full w-80 max-w-[85vw] flex-col justify-between overflow-y-auto border-l border-white/10 bg-[#0B2A3C] p-4 text-white shadow-2xl transition-transform duration-300 ease-out ${
            mobileOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div>
            {/* Drawer Header */}
            <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2.5">
                <BrandLogo size="sm" />
                <span className="text-sm font-extrabold text-white">
                  Dian Pancing Solo
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Tutup menu"
                className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/20"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Bagian Atas: Info Akun atau Tombol Masuk / Daftar */}
            {!user ? (
              <div className="rounded-2xl border border-white/10 bg-[#082231] p-3.5">
                <p className="text-xs font-medium text-[#9AD3DF]">
                  Masuk untuk belanja lebih cepat &amp; pantau pesanan Anda.
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Link
                    href="/masuk"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center justify-center rounded-xl border border-white/25 px-3 text-sm font-semibold text-white transition hover:bg-white/10"
                  >
                    Masuk
                  </Link>
                  <Link
                    href="/daftar"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center justify-center rounded-xl bg-[#F7941D] px-3 text-sm font-semibold text-white shadow-xs transition hover:bg-[#E0800E]"
                  >
                    Daftar
                  </Link>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#082231] p-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0E6B7B] text-white">
                    <User className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-extrabold text-white">
                      {user.namaLengkap}
                    </p>
                    <p className="truncate text-xs text-[#9AD3DF]">
                      {user.email}
                    </p>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      <span className="rounded-full bg-[#0E6B7B]/40 px-2 py-0.5 text-[10px] font-semibold text-[#9AD3DF]">
                        {user.role === "ADMIN" ? "Admin Toko" : "Pelanggan"}
                      </span>
                      {user.isAffiliator && (
                        <span className="rounded-full bg-[#F7941D]/20 px-2 py-0.5 text-[10px] font-semibold text-[#F7941D]">
                          Affiliator
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Item Menu Akun */}
                <div className="mt-3 grid gap-1" aria-label="Menu Akun">
                  <Link
                    href="/profil"
                    onClick={() => setMobileOpen(false)}
                    className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                      isActive("/profil")
                        ? "bg-[#0E6B7B] text-white"
                        : "text-slate-200 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <User className="h-4 w-4 shrink-0 text-[#9AD3DF]" />
                    Profil Saya
                  </Link>
                  <Link
                    href="/pesanan"
                    onClick={() => setMobileOpen(false)}
                    className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                      isActive("/pesanan")
                        ? "bg-[#0E6B7B] text-white"
                        : "text-slate-200 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <Package className="h-4 w-4 shrink-0 text-[#9AD3DF]" />
                    Pesanan Saya
                  </Link>
                  <Link
                    href="/affiliator"
                    onClick={() => setMobileOpen(false)}
                    className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                      isActive("/affiliator")
                        ? "bg-[#0E6B7B] text-white"
                        : "text-slate-200 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <Award className="h-4 w-4 shrink-0 text-[#F7941D]" />
                    {user.isAffiliator
                      ? "Dashboard Affiliator"
                      : "Program Affiliator"}
                  </Link>
                  {user.role === "ADMIN" && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileOpen(false)}
                      className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                        isActive("/admin")
                          ? "bg-[#0E6B7B] text-white"
                          : "text-[#F7941D] hover:bg-white/10"
                      }`}
                    >
                      <ShieldCheck className="h-4 w-4 shrink-0" />
                      Panel Admin
                    </Link>
                  )}
                </div>
              </div>
            )}

            {/* Divider */}
            <div className="my-4 border-t border-white/10" />

            {/* Menu Navigasi Utama */}
            <nav className="grid gap-1" aria-label="Menu Mobile">
              {NAV_ITEMS.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex min-h-[44px] items-center rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                      active
                        ? "bg-[#0E6B7B] text-white shadow-xs"
                        : "text-slate-200 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Logout di paling bawah */}
          {user && (
            <div className="mt-4 border-t border-white/10 pt-3">
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-bold text-red-400 transition hover:bg-red-500/15 hover:text-red-300 disabled:opacity-60"
              >
                <LogOut className="h-4 w-4 shrink-0" />
                {loggingOut ? "Keluar..." : "Keluar"}
              </button>
            </div>
          )}
        </aside>
      </div>
    </header>
  );
}

"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { logoutAction } from "@/actions/auth/form-actions";

interface NavbarProps {
  user?: { name: string; roleId: string } | null;
}

const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: "Admin",
  STAFF: "Staff",
  USER: "User",
};

export default function Navbar({ user = null }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("beranda");

  useEffect(() => {
    const sections = ["beranda", "tentang", "produk", "kegiatan"];

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntries = entries.filter(entry => entry.isIntersecting);
        if (visibleEntries.length > 0) {
          visibleEntries.sort((a, b) => b.intersectionRatio - a.intersectionRatio);
          setActiveSection(visibleEntries[0].target.id);
        }
      },
      {
        rootMargin: "-20% 0px -60% 0px",
        threshold: [0, 0.25, 0.5, 0.75, 1],
      }
    );

    sections.forEach((section) => {
      const element = document.getElementById(section);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, []);

  const roleLabel = user ? (ROLE_LABELS[user.roleId] ?? "User") : "";
  const isAdmin = user?.roleId === "SUPER_ADMIN";

  return (
    <header className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-teal-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 h-20 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Image src="/images/logo-setia-tani.png" alt="Setia Tani Logo" width={48} height={48} className="object-contain h-auto" />
          <div className="flex flex-col">
            <Link href="/" className="text-2xl font-black tracking-tighter text-[#0D9488] font-heading leading-none mb-1">
              SETIA
            </Link>
            <span className="text-[10px] font-bold uppercase tracking-widest text-accent-blue font-body leading-none">
              The Real of Local Product
            </span>
          </div>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8 font-heading text-sm font-medium text-slate-600">
          <Link href="/#beranda" className={`${activeSection === 'beranda' ? 'text-[#0D9488] font-bold border-b-2 border-[#0D9488]' : 'hover:text-[#0D9488]'} pb-1 transition-colors`}>Beranda</Link>
          <Link href="/#tentang" className={`${activeSection === 'tentang' ? 'text-[#0D9488] font-bold border-b-2 border-[#0D9488]' : 'hover:text-[#0D9488]'} pb-1 transition-colors`}>Tentang Kami</Link>
          <Link href="/#produk" className={`${activeSection === 'produk' ? 'text-[#0D9488] font-bold border-b-2 border-[#0D9488]' : 'hover:text-[#0D9488]'} pb-1 transition-colors`}>Produk</Link>
          <Link href="/#kegiatan" className={`${activeSection === 'kegiatan' ? 'text-[#0D9488] font-bold border-b-2 border-[#0D9488]' : 'hover:text-[#0D9488]'} pb-1 transition-colors`}>Kegiatan</Link>
        </nav>

        <div className="hidden md:flex items-center gap-2">
          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 h-10 pl-1.5 pr-3 rounded-lg bg-bg-card text-primary-teal font-body font-semibold text-sm hover:bg-primary-teal/10 transition-all"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-teal text-xs font-bold text-white">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-[100px] truncate">{user.name}</span>
                <span className="rounded-full bg-primary-teal/10 px-2 py-0.5 text-[10px] font-bold uppercase">
                  {roleLabel}
                </span>
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-teal-50 bg-white shadow-xl">
                  <div className="border-b border-slate-100 px-4 py-3">
                    <p className="truncate text-sm font-bold text-slate-700">{user.name}</p>
                    <p className="text-xs text-slate-500">Masuk sebagai {roleLabel}</p>
                  </div>
                  <Link href="/dashboard" onClick={() => setUserMenuOpen(false)} className="block px-4 py-3 text-sm text-slate-600 hover:bg-bg-card hover:text-primary-teal">
                    Dashboard
                  </Link>
                  {isAdmin && (
                    <Link href="/admin/users" onClick={() => setUserMenuOpen(false)} className="block border-t border-slate-100 px-4 py-3 text-sm font-semibold text-primary-teal hover:bg-bg-card">
                      Dashboard Admin
                    </Link>
                  )}
                  <form action={logoutAction}>
                    <button type="submit" className="w-full border-t border-slate-100 px-4 py-3 text-left text-sm font-semibold text-red-600 hover:bg-red-50">
                      Keluar
                    </button>
                  </form>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-primary-teal text-white font-body font-semibold text-sm hover:bg-primary-dark transition-all hover:-translate-y-0.5"
              >
                Masuk
              </Link>
              <Link
                href="/register"
                className="flex items-center justify-center h-10 px-4 rounded-lg border-2 border-primary-teal text-primary-teal bg-white font-body font-semibold text-sm hover:bg-primary-teal hover:text-white transition-all hover:-translate-y-0.5"
              >
                Daftar
              </Link>
            </>
          )}
          <a href="https://wa.me/6285776571945" target="_blank" rel="noopener noreferrer" className="group flex items-center justify-center gap-2 h-10 px-4 rounded-lg border-2 border-primary-teal text-primary-teal bg-white font-body font-semibold text-sm hover:bg-primary-teal hover:text-white transition-all hover:-translate-y-0.5">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:scale-110">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
            </svg>
            WhatsApp
          </a>
          <a href="https://www.instagram.com/official__setia?igsh=aW9sczhibWFwczY4" target="_blank" rel="noopener noreferrer" className="group flex items-center justify-center gap-2 h-10 px-4 rounded-lg border-2 border-primary-teal text-primary-teal bg-white font-body font-semibold text-sm hover:bg-primary-teal hover:text-white transition-all hover:-translate-y-0.5">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:scale-110">
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
            </svg>
            Instagram
          </a>
        </div>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden p-2 text-[#0D9488] hover:bg-teal-50 rounded-lg transition-colors"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Toggle Menu"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            {isOpen ? (
              <>
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </>
            ) : (
              <>
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
              </>
            )}
          </svg>
        </button>
      </div>

      {/* Mobile Nav Dropdown */}
      <div className={`md:hidden absolute w-full bg-white border-b border-teal-50 shadow-xl overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? 'max-h-[540px] opacity-100' : 'max-h-0 opacity-0'}`}>
        <nav className="flex flex-col px-6 py-6 gap-4">
          <Link href="/#beranda" onClick={() => setIsOpen(false)} className={`${activeSection === 'beranda' ? 'text-[#0D9488] font-bold' : 'text-slate-600 font-medium hover:text-[#0D9488]'} border-b border-slate-100 pb-3 transition-colors`}>Beranda</Link>
          <Link href="/#tentang" onClick={() => setIsOpen(false)} className={`${activeSection === 'tentang' ? 'text-[#0D9488] font-bold' : 'text-slate-600 font-medium hover:text-[#0D9488]'} border-b border-slate-100 pb-3 transition-colors`}>Tentang Kami</Link>
          <Link href="/#produk" onClick={() => setIsOpen(false)} className={`${activeSection === 'produk' ? 'text-[#0D9488] font-bold' : 'text-slate-600 font-medium hover:text-[#0D9488]'} border-b border-slate-100 pb-3 transition-colors`}>Produk</Link>
          <Link href="/#kegiatan" onClick={() => setIsOpen(false)} className={`${activeSection === 'kegiatan' ? 'text-[#0D9488] font-bold' : 'text-slate-600 font-medium hover:text-[#0D9488]'} border-b border-slate-100 pb-3 transition-colors`}>Kegiatan</Link>

          {user ? (
            <div className="flex flex-col gap-2 mt-2">
              <div className="flex items-center gap-3 rounded-xl bg-bg-card px-4 py-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-teal text-sm font-bold text-white">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-700">{user.name}</p>
                  <p className="text-xs text-slate-500">Role: {roleLabel}</p>
                </div>
              </div>
              <Link href="/dashboard" onClick={() => setIsOpen(false)} className="flex h-12 w-full items-center justify-center rounded-xl border-2 border-primary-teal text-primary-teal bg-white font-bold text-sm">
                Dashboard
              </Link>
              {isAdmin && (
                <Link href="/admin/users" onClick={() => setIsOpen(false)} className="flex h-12 w-full items-center justify-center rounded-xl bg-primary-teal font-bold text-sm text-white">
                  Dashboard Admin
                </Link>
              )}
              <form action={logoutAction}>
                <button type="submit" className="flex h-12 w-full items-center justify-center rounded-xl bg-red-600 font-bold text-sm text-white">
                  Keluar
                </button>
              </form>
            </div>
          ) : (
            <div className="flex flex-col gap-2 mt-2">
              <Link
                href="/login"
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-center gap-2 h-12 w-full rounded-xl bg-primary-teal text-white font-bold text-sm hover:bg-primary-dark transition-all"
              >
                Masuk
              </Link>
              <Link
                href="/register"
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-center h-12 w-full rounded-xl border-2 border-primary-teal text-primary-teal bg-white font-bold text-sm hover:bg-primary-teal hover:text-white transition-all"
              >
                Daftar
              </Link>
            </div>
          )}

          <div className="flex flex-col gap-2 mt-2">
            <a href="https://wa.me/6285776571945" target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 h-12 w-full rounded-xl border-2 border-primary-teal text-primary-teal bg-white font-bold text-sm hover:bg-primary-teal hover:text-white transition-all">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
              </svg>
              Hubungi via WhatsApp
            </a>
            <a href="https://www.instagram.com/official__setia?igsh=aW9sczhibWFwczY4" target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 h-12 w-full rounded-xl border-2 border-primary-teal text-primary-teal bg-white font-bold text-sm shadow-sm">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
              </svg>
              Kunjungi Instagram
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}

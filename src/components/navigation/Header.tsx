"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Menu, X } from "lucide-react";


const navLinks = [
  { label: "Overview", href: "#top" },
  { label: "Your experience", href: "#experience" },
  { label: "Our process", href: "#process" },
];

export const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[#0F172A]/[0.06] bg-[#F8F7F4]/95 shadow-[0_4px_18px_rgba(15,23,42,0.035)] backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] max-w-[1400px] items-center justify-between px-6 sm:px-10 lg:px-24">
        <Link
          href="/"
          aria-label="Artisanery Tech home"
          className="relative z-50 shrink-0"
          onClick={closeMenu}
        >
          <Image
            src="/images/logo/logo_textdark.png"
            alt="Artisanery Tech"
            width={190}
            height={52}
            priority
            className="h-auto w-[155px] object-contain sm:w-[175px]"
          />
        </Link>

        {/* Desktop navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-9 md:flex"
        >
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-[13px] font-medium text-[#64748B] transition-colors duration-200 hover:text-[#0F172A]"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop CTA */}
        <Link
          href="/login"
          className="group hidden items-center gap-3 rounded-full bg-[#0F172A] py-2.5 pl-5 pr-2.5 text-[12px] font-semibold text-white transition-colors duration-300 hover:bg-[#1B2944] md:flex"
        >
          Client portal
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#5FB3A2] text-[#0F172A] transition-transform duration-300 group-hover:rotate-45">
            <ArrowUpRight size={16} />
          </span>
        </Link>

        {/* Mobile menu toggle */}
        <button
          type="button"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((previous) => !previous)}
          className="relative z-50 flex h-10 w-10 items-center justify-center rounded-full border border-[#0F172A]/10 text-[#0F172A] transition-colors hover:bg-[#F4F2EE] md:hidden"
        >
          {menuOpen ? <X size={19} /> : <Menu size={19} />}
        </button>
      </div>

      {/* Mobile navigation */}
      <div
        id="mobile-navigation"
        className={`absolute left-0 right-0 top-full border-b border-[#0F172A]/10 bg-[#F8F7F4]/[0.98] px-6 shadow-lg shadow-[#0F172A]/[0.04] backdrop-blur-xl transition-all duration-300 md:hidden ${
          menuOpen
            ? "visible translate-y-0 opacity-100"
            : "invisible -translate-y-2 opacity-0"
        }`}
      >
        <nav
          aria-label="Mobile navigation"
          className="mx-auto flex max-w-[1400px] flex-col py-5"
        >
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              onClick={closeMenu}
              className="border-b border-[#0F172A]/[0.06] py-4 text-sm font-medium text-[#0F172A] transition-colors hover:text-[#5FB3A2]"
            >
              {link.label}
            </Link>
          ))}

          <Link
            href="/login"
            onClick={closeMenu}
            className="mt-5 flex min-h-12 items-center justify-between rounded-full bg-[#0F172A] px-5 text-sm font-semibold text-white"
          >
            Access client portal
            <ArrowUpRight size={17} className="text-[#5FB3A2]" />
          </Link>
        </nav>
      </div>
    </header>
  );
};

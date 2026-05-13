"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useState } from "react";

const links = [
  ["Home", "/"],
  ["About Us", "/#about"],
  ["Properties", "/properties"],
  ["Blog", "/#blog"],
  ["Contact Us", "/#contact"]
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed left-0 right-0 top-0 z-50 border-b border-white/10 bg-black/20 backdrop-blur-xl">
      <nav className="section-shell flex h-20 items-center justify-between">
        <Link href="/" className="font-playfair text-3xl font-bold tracking-wide">
          Nistula
        </Link>
        <div className="hidden items-center gap-8 md:flex">
          {links.map(([label, href]) => (
            <Link key={label} href={href} className="text-sm uppercase tracking-[0.18em] text-white/78 transition hover:text-nistula-ember">
              {label}
            </Link>
          ))}
          <Link href="/login" className="btn-ghost text-sm">
            Login
          </Link>
        </div>
        <button aria-label="Open menu" className="md:hidden" onClick={() => setOpen((value) => !value)}>
          {open ? <X /> : <Menu />}
        </button>
      </nav>
      {open && (
        <div className="glass mx-4 mb-4 grid gap-3 rounded-lg p-4 md:hidden">
          {links.map(([label, href]) => (
            <Link key={label} href={href} onClick={() => setOpen(false)} className="py-2 text-sm uppercase tracking-[0.18em] text-white/80">
              {label}
            </Link>
          ))}
          <Link href="/login" onClick={() => setOpen(false)} className="btn-primary">
            Login
          </Link>
        </div>
      )}
    </header>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/", label: "HOME" },
  { href: "/votes", label: "VOTES" },
  { href: "/parties", label: "PARTIES" },
  { href: "/mps", label: "MPS" },
];

export function Header() {
  const pathname = usePathname();

  return (
    <header className="border-b border-border bg-card">
      {/* German flag stripe */}
      <div className="editorial-rule" />

      <div className="px-8 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="flex gap-0.5">
              <div className="w-2 h-6 bg-[#000000]" />
              <div className="w-2 h-6 bg-[#dd0000]" />
              <div className="w-2 h-6 bg-[#ffcc00]" />
            </div>
            <span
              className="text-xl font-semibold tracking-tight"
              style={{ fontFamily: "var(--font-baskerville)" }}
            >
              BUNDESTAG TRUTH
            </span>
          </Link>

          {/* Navigation */}
          <nav className="flex items-center gap-8">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm tracking-wider transition-colors ${
                  pathname === item.href
                    ? "text-foreground border-b-2 border-foreground pb-0.5"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {item.label}
              </Link>
            ))}

            {/* Language toggle */}
            <div className="flex items-center gap-1 text-sm text-muted-foreground ml-4">
              <span className="text-foreground">DE</span>
              <span>/</span>
              <span className="hover:text-foreground cursor-pointer">EN</span>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}

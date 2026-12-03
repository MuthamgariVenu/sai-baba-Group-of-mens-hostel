"use client";

import { Phone, Home, MessageCircle } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function TopContactBar() {
  const pathname = usePathname();
  const isHomePage = pathname === "/";

  return (
    <div className="w-full sticky top-0 z-50 bg-gradient-to-r from-[#1e1d6a] to-[#2f2a8f] shadow-lg">
      <div className="max-w-7xl mx-auto px-3 py-2 flex items-center justify-between gap-2">

        {/* LEFT: brand or back button */}
        <div className="flex items-center gap-2 min-w-0">
          {!isHomePage ? (
            <Link
              href="/"
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15
                         text-white text-xs font-semibold hover:bg-white hover:text-[#1e1d6a] transition shrink-0"
            >
              <Home className="w-3.5 h-3.5" />
              Home
            </Link>
          ) : (
            <span className="text-white font-bold text-sm tracking-wide truncate">
              Sai Baba Men’s PG
            </span>
          )}
        </div>

        {/* RIGHT: call buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href="tel:8978499854"
            className="flex items-center gap-1 px-2.5 py-1 rounded-full
                       bg-yellow-400 text-gray-900 font-bold text-xs
                       active:scale-95 transition"
          >
            <Phone className="w-3 h-3" />
            <span className="hidden xs:inline">89784 99854</span>
            <span className="xs:hidden">Call 1</span>
          </a>

          <a
            href="tel:9985499864"
            className="flex items-center gap-1 px-2.5 py-1 rounded-full
                       bg-cyan-400 text-gray-900 font-bold text-xs
                       active:scale-95 transition"
          >
            <Phone className="w-3 h-3" />
            <span className="hidden xs:inline">99854 99864</span>
            <span className="xs:hidden">Call 2</span>
          </a>

          <a
            href="https://wa.me/918978499854"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center w-7 h-7 rounded-full
                       bg-green-500 text-white active:scale-95 transition"
            aria-label="WhatsApp"
          >
            <MessageCircle className="w-3.5 h-3.5" />
          </a>
        </div>

      </div>
    </div>
  );
}

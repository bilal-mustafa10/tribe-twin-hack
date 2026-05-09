/* Tribal Twin — Navbar
   Design: Dark navy with cyan accent, Space Grotesk font
   Blueprint Noir aesthetic — minimal, precise, technical
*/

import { useState, useEffect } from "react";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[#0a0f1e]/90 backdrop-blur-md border-b border-white/8"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="relative w-8 h-8">
              <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
                <rect x="2" y="2" width="28" height="28" rx="4" fill="oklch(0.82 0.18 195 / 0.15)" stroke="oklch(0.82 0.18 195)" strokeWidth="1.5"/>
                <circle cx="16" cy="16" r="5" fill="none" stroke="oklch(0.82 0.18 195)" strokeWidth="1.5"/>
                <circle cx="16" cy="16" r="2" fill="oklch(0.82 0.18 195)"/>
                <line x1="8" y1="8" x2="12" y2="12" stroke="oklch(0.82 0.18 75)" strokeWidth="1.5" strokeLinecap="round"/>
                <line x1="24" y1="8" x2="20" y2="12" stroke="oklch(0.82 0.18 75)" strokeWidth="1.5" strokeLinecap="round"/>
                <line x1="8" y1="24" x2="12" y2="20" stroke="oklch(0.82 0.18 75)" strokeWidth="1.5" strokeLinecap="round"/>
                <line x1="24" y1="24" x2="20" y2="20" stroke="oklch(0.82 0.18 75)" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </div>
            <span className="text-white font-semibold text-lg tracking-tight" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              Tribal<span className="text-[oklch(0.82_0.18_195)]">Twin</span>
            </span>
          </div>

          {/* Nav links */}
          <div className="hidden md:flex items-center gap-8">
            {["Problem", "Solution", "How It Works", "Architecture"].map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase().replace(/\s+/g, "-")}`}
                className="text-sm text-white/60 hover:text-white transition-colors duration-200 tracking-wide"
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
              >
                {item}
              </a>
            ))}
          </div>

          {/* CTA */}
          <div className="flex items-center gap-3">
            <span className="hidden sm:flex items-center gap-1.5 text-xs font-mono text-[oklch(0.82_0.18_75)] bg-[oklch(0.82_0.18_75_/_0.1)] border border-[oklch(0.82_0.18_75_/_0.3)] px-3 py-1.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-[oklch(0.82_0.18_75)] animate-pulse" />
              Hackathon 2026
            </span>
          </div>
        </div>
      </div>
    </nav>
  );
}

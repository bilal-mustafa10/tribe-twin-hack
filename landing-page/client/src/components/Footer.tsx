/* Tribal Twin — Footer
   Design: Dark blueprint, coordinate-style layout, minimal links
*/

export default function Footer() {
  return (
    <footer className="relative bg-[oklch(0.08_0.03_250)] border-t border-white/8 py-12">
      <div className="blueprint-grid absolute inset-0 opacity-10" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
          {/* Brand */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-8 h-8">
                <rect x="2" y="2" width="28" height="28" rx="4" fill="oklch(0.82 0.18 195 / 0.15)" stroke="oklch(0.82 0.18 195)" strokeWidth="1.5"/>
                <circle cx="16" cy="16" r="5" fill="none" stroke="oklch(0.82 0.18 195)" strokeWidth="1.5"/>
                <circle cx="16" cy="16" r="2" fill="oklch(0.82 0.18 195)"/>
                <line x1="8" y1="8" x2="12" y2="12" stroke="oklch(0.82 0.18 75)" strokeWidth="1.5" strokeLinecap="round"/>
                <line x1="24" y1="8" x2="20" y2="12" stroke="oklch(0.82 0.18 75)" strokeWidth="1.5" strokeLinecap="round"/>
                <line x1="8" y1="24" x2="12" y2="20" stroke="oklch(0.82 0.18 75)" strokeWidth="1.5" strokeLinecap="round"/>
                <line x1="24" y1="24" x2="20" y2="20" stroke="oklch(0.82 0.18 75)" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
              <span className="text-white font-semibold text-lg tracking-tight" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                Tribal<span className="text-[oklch(0.82_0.18_195)]">Twin</span>
              </span>
            </div>
            <p className="text-white/40 text-sm leading-relaxed max-w-xs">
              A voice-first knowledge capture layer for factories that turns senior operators'
              lived experience into structured, machine-specific operational memory.
            </p>
          </div>

          {/* Sections */}
          <div>
            <div className="zone-label mb-4">Navigation</div>
            <ul className="space-y-2">
              {["Problem", "Solution", "How It Works", "Architecture", "Vision"].map((item) => (
                <li key={item}>
                  <a
                    href={`#${item.toLowerCase().replace(/\s+/g, "-")}`}
                    className="text-sm text-white/45 hover:text-white/80 transition-colors duration-200"
                  >
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Hackathon info */}
          <div>
            <div className="zone-label mb-4">Project Info</div>
            <ul className="space-y-2 text-sm text-white/45">
              <li>Hackathon 2026</li>
              <li className="text-[oklch(0.82_0.18_195)]">Voice-First AI</li>
              <li>Industrial Knowledge</li>
              <li>On-Prem Secure</li>
              <li>Open Architecture</li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="font-mono text-xs text-white/25">
            © 2026 Tribal Twin · Hackathon Project · All factory knowledge preserved.
          </div>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-[oklch(0.82_0.18_195)] animate-pulse" />
            <span className="font-mono text-xs text-white/25">SYSTEM ONLINE · MEMORY CAPTURE ACTIVE</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

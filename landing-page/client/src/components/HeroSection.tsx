/* Tribal Twin — Hero Section
   Design: Full-bleed factory blueprint background, asymmetric layout
   Large display headline, live waveform animation, floor plan SVG nodes
*/

import { useEffect, useRef, useState } from "react";

const HERO_BG = "https://d2xsxph8kpxj0f.cloudfront.net/310519663228594789/TUrMxtXREkyG5XBfnhrjR7/hero-factory-blueprint-AoPNRkuUH49SMbwMhoZo66.webp";

function WaveformBar({ delay }: { delay: number }) {
  return (
    <div
      className="w-0.5 bg-[oklch(0.82_0.18_195)] rounded-full"
      style={{
        height: "100%",
        animation: `waveform 1.2s ease-in-out ${delay}s infinite`,
        minHeight: "4px",
      }}
    />
  );
}

export default function HeroSection() {
  const [nodesVisible, setNodesVisible] = useState(false);
  const [textVisible, setTextVisible] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setTextVisible(true), 200);
    const t2 = setTimeout(() => setNodesVisible(true), 800);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  const waveDelays = [0, 0.1, 0.2, 0.15, 0.3, 0.05, 0.25, 0.1, 0.35, 0.2, 0.08, 0.28];

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      {/* Background image */}
      <div className="absolute inset-0">
        <img
          src={HERO_BG}
          alt="Factory floor blueprint"
          className="w-full h-full object-cover object-center"
        />
        {/* Dark overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0f1e]/95 via-[#0a0f1e]/75 to-[#0a0f1e]/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0f1e] via-transparent to-[#0a0f1e]/30" />
      </div>

      {/* Blueprint grid overlay */}
      <div className="absolute inset-0 blueprint-grid opacity-40" />

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 pt-24 pb-16 w-full">
        <div className="max-w-3xl">
          {/* Zone label */}
          <div
            className={`zone-label mb-6 transition-all duration-700 ${textVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
          >
            ZONE A-0 · HACKATHON PROJECT · 2026
          </div>

          {/* Main headline */}
          <h1
            className={`text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-[1.05] tracking-tight mb-6 transition-all duration-700 delay-100 ${textVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            The knowledge
            <br />
            <span className="gradient-text-cyan">that retires</span>
            <br />
            with them.
          </h1>

          {/* Subheadline */}
          <p
            className={`text-lg sm:text-xl text-white/70 leading-relaxed mb-8 max-w-2xl transition-all duration-700 delay-200 ${textVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}
          >
            Tribal Twin is a voice-first AI system that captures senior operators' lived experience
            and attaches it directly to the factory floor — creating a secure, structured knowledge
            layer for every machine, every floor, every site.
          </p>

          {/* Recording indicator */}
          <div
            className={`flex items-center gap-4 mb-10 transition-all duration-700 delay-300 ${textVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}
          >
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-4 py-2">
              <div className="w-2 h-2 rounded-full bg-red-500 animate-recording-pulse" />
              <span className="text-xs font-mono text-white/60 tracking-wider">CAPTURING MEMORY</span>
            </div>
            {/* Waveform */}
            <div className="flex items-center gap-0.5 h-6">
              {waveDelays.map((delay, i) => (
                <WaveformBar key={i} delay={delay} />
              ))}
            </div>
          </div>

          {/* CTAs */}
          <div
            className={`flex flex-wrap gap-4 transition-all duration-700 delay-400 ${textVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}
          >
            <a
              href="#solution"
              className="inline-flex items-center gap-2 bg-[oklch(0.82_0.18_195)] text-[#0a0f1e] font-semibold px-6 py-3 rounded-lg hover:bg-[oklch(0.88_0.18_195)] transition-all duration-200 hover:shadow-[0_0_30px_oklch(0.82_0.18_195_/_0.4)]"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
              See How It Works
            </a>
            <a
              href="#architecture"
              className="inline-flex items-center gap-2 bg-white/5 border border-white/15 text-white/80 font-medium px-6 py-3 rounded-lg hover:bg-white/10 hover:border-white/25 transition-all duration-200"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              View Architecture
            </a>
          </div>
        </div>

        {/* Stats row */}
        <div
          className={`mt-16 grid grid-cols-2 sm:grid-cols-4 gap-6 border-t border-white/8 pt-10 transition-all duration-700 delay-500 ${textVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}
        >
          {[
            { value: "30%", label: "of workforce retires in 5 years", color: "cyan" },
            { value: "80%", label: "of plant knowledge is undocumented", color: "amber" },
            { value: "10×", label: "faster onboarding with captured memory", color: "cyan" },
            { value: "0", label: "knowledge lost when operators leave", color: "amber" },
          ].map((stat, i) => (
            <div key={i} className="flex flex-col gap-1">
              <div
                className={`text-3xl font-bold ${stat.color === "cyan" ? "gradient-text-cyan" : "gradient-text-amber"}`}
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
              >
                {stat.value}
              </div>
              <div className="text-xs text-white/50 leading-snug">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-40">
        <span className="zone-label">SCROLL</span>
        <div className="w-px h-8 bg-gradient-to-b from-[oklch(0.82_0.18_195)] to-transparent" />
      </div>
    </section>
  );
}

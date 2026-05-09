/* Tribal Twin — Vision Section
   Design: Dark factory image background, pitch quote, future roadmap
   Cinematic, inspiring, forward-looking
*/

import { useEffect, useRef, useState } from "react";

const FACTORY_IMG = "https://d2xsxph8kpxj0f.cloudfront.net/310519663228594789/TUrMxtXREkyG5XBfnhrjR7/factory-floor-dark-6ARYrBgYxyxoHw4UCycbM2.webp";

function useIntersectionObserver(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [threshold]);
  return { ref, visible };
}

const ROADMAP_ITEMS = [
  {
    phase: "Today",
    title: "Voice capture + floor plan UI",
    items: ["Operator interviews", "Machine memory cards", "Knowledge distillation score"],
    color: "cyan",
    active: true,
  },
  {
    phase: "Next",
    title: "Multi-source integration",
    items: ["Maintenance tickets", "SCADA events", "Shift handover notes", "Photos & videos"],
    color: "amber",
    active: false,
  },
  {
    phase: "Future",
    title: "Factory world model",
    items: ["Sensor anomaly correlation", "Autonomous agent memory", "Cross-site knowledge sharing"],
    color: "cyan",
    active: false,
  },
];

export default function VisionSection() {
  const { ref, visible } = useIntersectionObserver();

  return (
    <>
      {/* Pitch quote section */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={FACTORY_IMG}
            alt="Factory floor"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0a0f1e]/80 via-[#0a0f1e]/70 to-[#0a0f1e]/90" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0a0f1e]/60 to-transparent" />
        </div>
        <div className="blueprint-grid absolute inset-0 opacity-20" />

        <div className="relative z-10 max-w-4xl mx-auto px-6 lg:px-8 text-center">
          <div className="zone-label mb-8 text-center">THE PITCH</div>
          <blockquote
            className="text-xl sm:text-2xl lg:text-3xl text-white/90 leading-relaxed font-light italic mb-8"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            "Factories run on tribal knowledge. The most experienced operators know the real reasons
            machines fail, the workarounds that never made it into manuals, and the strange incidents
            that only live in people's memories.
            <br /><br />
            <span className="text-white font-medium not-italic">
              When they retire or leave, that knowledge disappears.
            </span>"
          </blockquote>
          <div className="w-16 h-px bg-[oklch(0.82_0.18_195_/_0.5)] mx-auto mb-8" />
          <p className="text-white/60 text-lg leading-relaxed max-w-2xl mx-auto">
            We are building a voice-first AI system that captures that knowledge and attaches it
            directly to the factory floor — creating a secure, structured knowledge layer for each
            machine, each floor, and each site.
          </p>
        </div>
      </section>

      {/* Roadmap section */}
      <section className="relative py-24 lg:py-32 bg-[#0a0f1e]" ref={ref}>
        <div className="blueprint-grid absolute inset-0 opacity-20" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
          <div className={`mb-16 transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
            <div className="zone-label mb-3">ZONE A-5 · LONG-TERM VISION</div>
            <h2
              className="text-4xl lg:text-5xl font-bold text-white leading-tight"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              The missing
              <br />
              <span className="gradient-text-cyan">human-memory layer.</span>
            </h2>
          </div>

          {/* Context paragraph */}
          <div className={`grid lg:grid-cols-2 gap-12 mb-16 transition-all duration-700 delay-100 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
            <div>
              <p className="text-white/65 text-lg leading-relaxed mb-6">
                Today, factories have machine data but not machine memory. SCADA, PLCs, MES, and
                maintenance systems capture signals and events — but not the human context around them.
              </p>
              <p className="text-white/65 text-lg leading-relaxed">
                Tribal Twin becomes the missing layer. Over time, it connects operator voice logs,
                maintenance tickets, SCADA events, sensor anomalies, manuals, photos, spare parts
                history, shift handover notes, and safety incidents.
              </p>
            </div>
            <div className="bg-[oklch(0.14_0.04_250)] border border-[oklch(0.82_0.18_195_/_0.2)] rounded-xl p-6">
              <div className="zone-label mb-4">THE WORLD MODEL ANGLE</div>
              <p className="text-white/70 text-sm leading-relaxed mb-4">
                When robots or autonomous agents are deployed, they do not start from zero.
              </p>
              <p className="text-[oklch(0.82_0.18_195)] font-semibold text-lg leading-relaxed" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                They inherit the factory's operational memory.
              </p>
              <div className="mt-6 grid grid-cols-2 gap-2">
                {[
                  "Operator voice logs",
                  "Maintenance tickets",
                  "SCADA events",
                  "Sensor anomalies",
                  "Manuals & docs",
                  "Spare parts history",
                  "Shift handovers",
                  "Safety incidents",
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs text-white/50">
                    <span className="w-1 h-1 rounded-full bg-[oklch(0.82_0.18_195_/_0.6)]" />
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Roadmap */}
          <div className={`grid sm:grid-cols-3 gap-6 transition-all duration-700 delay-200 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
            {ROADMAP_ITEMS.map((item, i) => (
              <div
                key={i}
                className={`relative rounded-xl p-6 border transition-all duration-300 ${
                  item.active
                    ? "bg-[oklch(0.82_0.18_195_/_0.05)] border-[oklch(0.82_0.18_195_/_0.4)] cyan-glow"
                    : "bg-[oklch(0.14_0.04_250)] border-white/8"
                }`}
              >
                {item.active && (
                  <div className="absolute -top-3 left-4 bg-[oklch(0.82_0.18_195)] text-[#0a0f1e] text-xs font-mono font-bold px-3 py-1 rounded-full">
                    CURRENT BUILD
                  </div>
                )}
                <div className={`zone-label mb-2 ${item.color === "cyan" ? "text-[oklch(0.82_0.18_195_/_0.7)]" : "text-[oklch(0.82_0.18_75_/_0.7)]"}`}>
                  {item.phase}
                </div>
                <h3
                  className="text-white font-semibold mb-4"
                  style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                >
                  {item.title}
                </h3>
                <ul className="space-y-2">
                  {item.items.map((point, j) => (
                    <li key={j} className="flex items-center gap-2 text-sm text-white/55">
                      <span
                        className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                          item.color === "cyan" ? "bg-[oklch(0.82_0.18_195)]" : "bg-[oklch(0.82_0.18_75)]"
                        }`}
                      />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

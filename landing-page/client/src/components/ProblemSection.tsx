/* Tribal Twin — Problem Section
   Design: Dark with operator photo, quote cards, asymmetric layout
   Human warmth (amber) against technical precision (navy/cyan)
*/

import { useEffect, useRef, useState } from "react";

const OPERATOR_IMG = "https://d2xsxph8kpxj0f.cloudfront.net/310519663228594789/TUrMxtXREkyG5XBfnhrjR7/operator-interview-dPTQx3YaDDzshyDaQjqTdz.webp";

const QUOTES = [
  {
    text: "Machine 4 sounds like that before the belt slips.",
    machine: "MACHINE-04",
    type: "Auditory Pattern",
  },
  {
    text: "That motor overheated once because a squirrel got into the housing.",
    machine: "MOTOR-B12",
    type: "Unusual Incident",
  },
  {
    text: "When the line jams after lunch, check the sensor near the old conveyor first.",
    machine: "CONVEYOR-01",
    type: "Workaround",
  },
  {
    text: "Only Maria knows the workaround for the filler valve.",
    machine: "FILLER-V3",
    type: "Expert Knowledge",
  },
];

function useIntersectionObserver(threshold = 0.2) {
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

export default function ProblemSection() {
  const { ref, visible } = useIntersectionObserver();

  return (
    <section id="problem" className="relative py-24 lg:py-32 bg-[#0a0f1e]" ref={ref}>
      <div className="blueprint-grid absolute inset-0 opacity-20" />
      
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
        {/* Section header */}
        <div className={`mb-16 transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <div className="zone-label mb-3">ZONE A-1 · THE PROBLEM</div>
          <h2
            className="text-4xl lg:text-5xl font-bold text-white leading-tight"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            Factories have machine data.
            <br />
            <span className="gradient-text-amber">They don't have machine memory.</span>
          </h2>
        </div>

        {/* Two-column layout */}
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
          {/* Left: operator photo + description */}
          <div className={`transition-all duration-700 delay-100 ${visible ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-8"}`}>
            <div className="relative mb-8">
              <img
                src={OPERATOR_IMG}
                alt="Senior factory operator sharing knowledge"
                className="w-full rounded-lg object-cover"
                style={{ maxHeight: "380px", objectPosition: "center top" }}
              />
              {/* Overlay badge */}
              <div className="absolute bottom-4 left-4 bg-[#0a0f1e]/90 border border-[oklch(0.82_0.18_75_/_0.4)] rounded-lg px-4 py-3 backdrop-blur-sm">
                <div className="font-mono text-xs text-[oklch(0.82_0.18_75)] mb-1">OPERATOR PROFILE</div>
                <div className="text-white font-semibold text-sm" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                  32 years of floor experience
                </div>
                <div className="text-white/50 text-xs mt-0.5">Retiring in 6 months</div>
              </div>
            </div>

            <p className="text-white/70 text-lg leading-relaxed mb-6">
              SCADA, PLCs, MES, and maintenance systems capture signals and events. But they do not
              capture the <strong className="text-white">human context</strong> around them.
            </p>
            <ul className="space-y-3">
              {[
                "Why operators ignored a specific alarm",
                "Which workaround actually fixed the issue",
                "Who knows the undocumented procedure",
                "What happened the last time this pattern appeared",
                "Which noises, smells, or seasonal conditions matter",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-white/60 text-sm">
                  <span className="mt-1 w-1.5 h-1.5 rounded-full bg-[oklch(0.82_0.18_75)] flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Right: quote cards */}
          <div className={`space-y-4 transition-all duration-700 delay-200 ${visible ? "opacity-100 translate-x-0" : "opacity-0 translate-x-8"}`}>
            <p className="text-white/50 text-sm font-mono mb-6">
              // Real knowledge that lives only in people's heads:
            </p>
            {QUOTES.map((quote, i) => (
              <div
                key={i}
                className="card-hover-glow bg-[oklch(0.16_0.04_250)] rounded-lg p-5"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 mt-1">
                    <svg className="w-4 h-4 text-[oklch(0.82_0.18_75)]" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z"/>
                    </svg>
                  </div>
                  <div>
                    <p className="text-white/85 text-sm leading-relaxed italic mb-3">"{quote.text}"</p>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs text-[oklch(0.82_0.18_195)] bg-[oklch(0.82_0.18_195_/_0.1)] px-2 py-0.5 rounded">
                        {quote.machine}
                      </span>
                      <span className="text-xs text-[oklch(0.82_0.18_75)] bg-[oklch(0.82_0.18_75_/_0.1)] px-2 py-0.5 rounded">
                        {quote.type}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* Loss indicator */}
            <div className="mt-6 bg-red-950/30 border border-red-500/20 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 rounded-full bg-red-500" />
                <span className="font-mono text-xs text-red-400 tracking-wider">KNOWLEDGE LOSS EVENT</span>
              </div>
              <p className="text-white/60 text-sm">
                When these operators retire, change shifts, or leave — that knowledge disappears.
                <strong className="text-white"> Forever.</strong>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

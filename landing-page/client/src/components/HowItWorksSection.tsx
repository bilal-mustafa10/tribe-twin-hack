/* Tribal Twin — How It Works Section
   Design: Horizontal pipeline flow, knowledge extraction example
   Shows the B-12 squirrel story being processed in real time
*/

import { useEffect, useRef, useState } from "react";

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

const PIPELINE_STEPS = [
  { id: "01", label: "Voice Input", icon: "🎙️", desc: "Operator speaks naturally about machines, incidents, procedures" },
  { id: "02", label: "Speech-to-Text", icon: "📝", desc: "Real-time transcription with speaker diarization" },
  { id: "03", label: "LLM Extraction", icon: "🧠", desc: "Entity detection: machine, location, issue, action, person" },
  { id: "04", label: "Knowledge Writer", icon: "💾", desc: "Structured Markdown + JSON memory layer per machine" },
  { id: "05", label: "Floor Plan UI", icon: "🗺️", desc: "Visual interface with clickable nodes and memory cards" },
];

const EXTRACTION_EXAMPLE = {
  input: "I remember one winter when Machine B-12 kept tripping. We thought it was the inverter, but actually a squirrel had nested near the motor housing.",
  extracted: [
    { field: "Machine", value: "B-12", color: "cyan" },
    { field: "Issue", value: "Repeated tripping", color: "cyan" },
    { field: "Suspected cause", value: "Inverter fault", color: "amber" },
    { field: "Actual cause", value: "Animal obstruction near motor housing", color: "amber" },
    { field: "Season / Context", value: "Winter", color: "cyan" },
    { field: "Recommended inspection", value: "Motor housing", color: "amber" },
    { field: "Source", value: "Senior operator interview", color: "cyan" },
    { field: "Confidence", value: "High", color: "amber" },
  ],
};

const KNOWLEDGE_CATEGORIES = [
  "Maintenance history",
  "Failure modes",
  "Workarounds",
  "Safety issues",
  "Known quirks",
  "Responsible experts",
  "Spare parts",
  "Startup/shutdown procedures",
  "Environmental factors",
  "Past unusual incidents",
];

export default function HowItWorksSection() {
  const { ref, visible } = useIntersectionObserver();
  const [progress, setProgress] = useState(0);
  const [filledCategories, setFilledCategories] = useState<number[]>([]);

  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => {
      const interval = setInterval(() => {
        setProgress(p => {
          if (p >= 62) { clearInterval(interval); return 62; }
          return p + 1;
        });
      }, 30);
      return () => clearInterval(interval);
    }, 600);
    return () => clearTimeout(timer);
  }, [visible]);

  useEffect(() => {
    if (progress > 0 && progress % 8 === 0) {
      const idx = Math.floor(progress / 8) - 1;
      if (idx < KNOWLEDGE_CATEGORIES.length) {
        setFilledCategories(prev => [...prev, idx]);
      }
    }
  }, [progress]);

  return (
    <section id="how-it-works" className="relative py-24 lg:py-32 bg-[#0a0f1e]" ref={ref}>
      <div className="blueprint-grid absolute inset-0 opacity-20" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
        {/* Section header */}
        <div className={`mb-16 transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <div className="zone-label mb-3">ZONE A-3 · HOW IT WORKS</div>
          <h2
            className="text-4xl lg:text-5xl font-bold text-white leading-tight"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            From spoken story
            <br />
            <span className="gradient-text-cyan">to structured memory.</span>
          </h2>
        </div>

        {/* Pipeline */}
        <div className={`mb-16 transition-all duration-700 delay-100 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <div className="relative">
            {/* Connecting line */}
            <div className="hidden lg:block absolute top-8 left-[10%] right-[10%] h-px bg-gradient-to-r from-transparent via-[oklch(0.82_0.18_195_/_0.3)] to-transparent" />

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
              {PIPELINE_STEPS.map((step, i) => (
                <div
                  key={step.id}
                  className={`flex flex-col items-center text-center transition-all duration-500 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
                  style={{ transitionDelay: `${i * 100 + 200}ms` }}
                >
                  {/* Node */}
                  <div className="relative mb-4">
                    <div className="w-16 h-16 rounded-xl bg-[oklch(0.16_0.04_250)] border border-[oklch(0.82_0.18_195_/_0.3)] flex items-center justify-center text-2xl cyan-glow">
                      {step.icon}
                    </div>
                    <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[oklch(0.82_0.18_195)] flex items-center justify-center">
                      <span className="font-mono text-[8px] font-bold text-[#0a0f1e]">{step.id}</span>
                    </div>
                  </div>
                  <div className="font-semibold text-white text-sm mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                    {step.label}
                  </div>
                  <div className="text-white/45 text-xs leading-snug">{step.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Extraction example */}
        <div className={`grid lg:grid-cols-2 gap-8 mb-16 transition-all duration-700 delay-300 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          {/* Input */}
          <div className="bg-[oklch(0.14_0.04_250)] border border-white/8 rounded-xl p-6">
            <div className="zone-label mb-4">OPERATOR VOICE INPUT</div>
            <div className="flex items-start gap-3 mb-6">
              <div className="w-8 h-8 rounded-full bg-[oklch(0.82_0.18_75_/_0.15)] border border-[oklch(0.82_0.18_75_/_0.4)] flex items-center justify-center flex-shrink-0 mt-0.5">
                <svg className="w-4 h-4 text-[oklch(0.82_0.18_75)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
                </svg>
              </div>
              <blockquote className="text-white/80 text-sm leading-relaxed italic border-l-2 border-[oklch(0.82_0.18_75_/_0.4)] pl-4">
                "{EXTRACTION_EXAMPLE.input}"
              </blockquote>
            </div>

            {/* Waveform visualization */}
            <div className="flex items-center gap-0.5 h-8 mb-4">
              {Array.from({ length: 40 }).map((_, i) => (
                <div
                  key={i}
                  className="flex-1 bg-[oklch(0.82_0.18_75_/_0.4)] rounded-full"
                  style={{
                    height: `${20 + Math.sin(i * 0.8) * 60}%`,
                    animationDelay: `${i * 0.05}s`,
                  }}
                />
              ))}
            </div>
            <div className="font-mono text-xs text-white/30">
              Duration: 00:00:48 · Speaker: Maria Rossi · Confidence: 97%
            </div>
          </div>

          {/* Extracted knowledge */}
          <div className="bg-[oklch(0.14_0.04_250)] border border-white/8 rounded-xl p-6">
            <div className="zone-label mb-4">EXTRACTED KNOWLEDGE CARD</div>
            <div className="font-mono text-xs text-[oklch(0.82_0.18_195)] mb-4">
              # Machine B-12 Memory · Incident Log
            </div>
            <div className="space-y-2">
              {EXTRACTION_EXAMPLE.extracted.map((item, i) => (
                <div key={i} className="flex items-start gap-3 text-sm">
                  <span className="text-white/40 font-mono text-xs w-36 flex-shrink-0 pt-0.5">
                    {item.field}:
                  </span>
                  <span
                    className={`font-medium ${
                      item.color === "cyan"
                        ? "text-[oklch(0.82_0.18_195)]"
                        : "text-[oklch(0.82_0.18_75)]"
                    }`}
                  >
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-white/8">
              <div className="font-mono text-xs text-white/30">
                🔗 Audio evidence: maria_2026-05-09.mp3 @ 00:03:22
              </div>
            </div>
          </div>
        </div>

        {/* Knowledge coverage */}
        <div className={`bg-[oklch(0.14_0.04_250)] border border-white/8 rounded-xl p-6 lg:p-8 transition-all duration-700 delay-400 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            <div>
              <div className="zone-label mb-3">KNOWLEDGE DISTILLATION SCORE</div>
              <h3
                className="text-2xl font-bold text-white mb-3"
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
              >
                Coverage across 10 categories
              </h3>
              <p className="text-white/55 text-sm leading-relaxed mb-6">
                The distillation score tracks how completely a machine's knowledge has been captured
                across all critical categories — from maintenance history to environmental factors.
              </p>
              {/* Big progress */}
              <div className="flex items-end gap-4 mb-4">
                <div
                  className="text-6xl font-bold gradient-text-cyan"
                  style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                >
                  {progress}%
                </div>
                <div className="text-white/40 text-sm pb-2">Machine B-12 · Floor 1</div>
              </div>
              <div className="h-2 bg-white/8 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[oklch(0.82_0.18_195)] to-[oklch(0.70_0.15_210)] transition-all duration-100"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* Category grid */}
            <div className="grid grid-cols-2 gap-2">
              {KNOWLEDGE_CATEGORIES.map((cat, i) => (
                <div
                  key={i}
                  className={`flex items-center gap-2 text-xs rounded-lg px-3 py-2 transition-all duration-500 ${
                    filledCategories.includes(i)
                      ? "bg-[oklch(0.82_0.18_195_/_0.1)] border border-[oklch(0.82_0.18_195_/_0.3)] text-[oklch(0.82_0.18_195)]"
                      : "bg-white/3 border border-white/6 text-white/30"
                  }`}
                >
                  <div
                    className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                      filledCategories.includes(i) ? "bg-[oklch(0.82_0.18_195)]" : "bg-white/20"
                    }`}
                  />
                  {cat}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

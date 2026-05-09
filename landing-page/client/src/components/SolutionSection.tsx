/* Tribal Twin — Solution Section
   Design: Interactive floor plan mockup, live transcript, knowledge cards
   Dark with cyan nodes, amber highlights, monospace data readouts
*/

import { useEffect, useRef, useState } from "react";

const UI_SCREENSHOT = "https://d2xsxph8kpxj0f.cloudfront.net/310519663228594789/TUrMxtXREkyG5XBfnhrjR7/knowledge-card-ui-Erg7kdx8FVCTJR8rUUGBkE.webp";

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

// Animated floor plan SVG
function FloorPlanDemo() {
  const [activeNode, setActiveNode] = useState<string | null>(null);
  const [pulsingNodes, setPulsingNodes] = useState<string[]>([]);

  const machines = [
    { id: "B-12", x: 120, y: 80, status: "active", memories: 8 },
    { id: "A-03", x: 240, y: 80, status: "normal", memories: 3 },
    { id: "C-07", x: 360, y: 80, status: "normal", memories: 5 },
    { id: "B-08", x: 120, y: 180, status: "warning", memories: 12 },
    { id: "A-11", x: 240, y: 180, status: "normal", memories: 2 },
    { id: "D-02", x: 360, y: 180, status: "normal", memories: 7 },
    { id: "E-15", x: 120, y: 280, status: "normal", memories: 4 },
    { id: "F-01", x: 240, y: 280, status: "active", memories: 9 },
  ];

  useEffect(() => {
    // Simulate nodes lighting up as operator speaks
    const sequence = ["B-12", "B-08", "F-01"];
    let i = 0;
    const interval = setInterval(() => {
      if (i < sequence.length) {
        setPulsingNodes(prev => [...prev, sequence[i]]);
        i++;
      } else {
        i = 0;
        setPulsingNodes([]);
      }
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  const getNodeColor = (machine: typeof machines[0]) => {
    if (pulsingNodes.includes(machine.id)) return "oklch(0.82 0.18 195)";
    if (machine.status === "active") return "oklch(0.82 0.18 195)";
    if (machine.status === "warning") return "oklch(0.82 0.18 75)";
    return "oklch(0.45 0.06 250)";
  };

  return (
    <div className="bg-[oklch(0.10_0.04_250)] border border-white/10 rounded-xl overflow-hidden">
      {/* Header bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/8 bg-[oklch(0.14_0.04_250)]">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-red-500" />
          <div className="w-2 h-2 rounded-full bg-yellow-500" />
          <div className="w-2 h-2 rounded-full bg-green-500" />
        </div>
        <span className="font-mono text-xs text-white/40">TRIBAL TWIN · FLOOR 1 · PLANT ALPHA</span>
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
          <span className="font-mono text-xs text-red-400">LIVE</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-0">
        {/* Floor plan */}
        <div className="col-span-2 p-4 border-r border-white/8">
          <div className="zone-label mb-3">FLOOR PLAN · INTERACTIVE</div>
          <svg viewBox="0 0 480 360" className="w-full" style={{ maxHeight: "280px" }}>
            {/* Grid lines */}
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="oklch(0.55 0.12 195 / 0.08)" strokeWidth="0.5"/>
              </pattern>
            </defs>
            <rect width="480" height="360" fill="url(#grid)" />

            {/* Floor zones */}
            <rect x="60" y="40" width="360" height="300" rx="4" fill="none" stroke="oklch(0.55 0.12 195 / 0.2)" strokeWidth="1" strokeDasharray="4,4"/>
            <text x="70" y="58" fill="oklch(0.55 0.12 195 / 0.5)" fontSize="8" fontFamily="JetBrains Mono, monospace">ASSEMBLY ZONE A</text>
            <rect x="60" y="220" width="360" height="120" rx="4" fill="none" stroke="oklch(0.82 0.18 75 / 0.15)" strokeWidth="1" strokeDasharray="4,4"/>
            <text x="70" y="238" fill="oklch(0.82 0.18 75 / 0.4)" fontSize="8" fontFamily="JetBrains Mono, monospace">MAINTENANCE BAY</text>

            {/* Connection lines */}
            {machines.slice(0, 6).map((m, i) => {
              if (i < machines.length - 1 && i !== 2 && i !== 5) {
                const next = machines[i + 1];
                return (
                  <line
                    key={`line-${i}`}
                    x1={m.x} y1={m.y}
                    x2={next.x} y2={next.y}
                    stroke="oklch(0.55 0.12 195 / 0.2)"
                    strokeWidth="1"
                    strokeDasharray="3,3"
                  />
                );
              }
              return null;
            })}

            {/* Machine nodes */}
            {machines.map((machine) => {
              const isPulsing = pulsingNodes.includes(machine.id);
              const color = getNodeColor(machine);
              return (
                <g
                  key={machine.id}
                  transform={`translate(${machine.x}, ${machine.y})`}
                  style={{ cursor: "pointer" }}
                  onClick={() => setActiveNode(activeNode === machine.id ? null : machine.id)}
                >
                  {/* Pulse ring */}
                  {isPulsing && (
                    <circle
                      r="20"
                      fill="none"
                      stroke={color}
                      strokeWidth="1"
                      opacity="0.4"
                      style={{ animation: "machine-pulse 1.5s ease-in-out infinite" }}
                    />
                  )}
                  {/* Node background */}
                  <circle r="12" fill={`${color.replace(")", " / 0.15)")}`} stroke={color} strokeWidth="1.5" />
                  {/* Node icon */}
                  <rect x="-5" y="-5" width="10" height="10" rx="1" fill={color} opacity="0.8" />
                  {/* Machine ID */}
                  <text
                    y="24"
                    textAnchor="middle"
                    fill={color}
                    fontSize="7"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="600"
                  >
                    {machine.id}
                  </text>
                  {/* Memory count badge */}
                  {machine.memories > 0 && (
                    <g transform="translate(8, -10)">
                      <circle r="6" fill="oklch(0.82 0.18 75)" />
                      <text textAnchor="middle" y="3" fill="#0a0f1e" fontSize="6" fontFamily="JetBrains Mono, monospace" fontWeight="700">
                        {machine.memories}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>

          {/* Legend */}
          <div className="flex items-center gap-4 mt-2">
            {[
              { color: "oklch(0.82 0.18 195)", label: "Active capture" },
              { color: "oklch(0.82 0.18 75)", label: "Has memories" },
              { color: "oklch(0.45 0.06 250)", label: "No data yet" },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="font-mono text-xs text-white/40">{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Live transcript panel */}
        <div className="p-4 flex flex-col gap-3">
          <div className="zone-label">LIVE TRANSCRIPT</div>
          <div className="space-y-3 flex-1">
            {[
              { time: "00:03:22", text: "Machine B-12 kept tripping every winter...", highlight: "B-12" },
              { time: "00:03:35", text: "We thought it was the inverter at first", highlight: null },
              { time: "00:03:48", text: "...actually a squirrel nested near the motor housing", highlight: "motor housing" },
            ].map((line, i) => (
              <div key={i} className="text-xs">
                <span className="font-mono text-white/30">{line.time} </span>
                <span className="text-white/70">
                  {line.highlight
                    ? line.text.split(line.highlight).map((part, j, arr) => (
                        <span key={j}>
                          {part}
                          {j < arr.length - 1 && (
                            <mark className="bg-[oklch(0.82_0.18_195_/_0.25)] text-[oklch(0.82_0.18_195)] rounded px-0.5">
                              {line.highlight}
                            </mark>
                          )}
                        </span>
                      ))
                    : line.text}
                </span>
              </div>
            ))}
          </div>

          {/* Distillation progress */}
          <div className="border-t border-white/8 pt-3">
            <div className="flex justify-between items-center mb-2">
              <span className="font-mono text-xs text-white/40">DISTILLATION</span>
              <span className="font-mono text-xs text-[oklch(0.82_0.18_195)]">62%</span>
            </div>
            <div className="h-1.5 bg-white/8 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[oklch(0.82_0.18_195)] to-[oklch(0.70_0.15_210)]"
                style={{ width: "62%" }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SolutionSection() {
  const { ref, visible } = useIntersectionObserver();

  return (
    <section id="solution" className="relative py-24 lg:py-32 bg-[oklch(0.10_0.03_250)]" ref={ref}>
      <div className="blueprint-grid absolute inset-0 opacity-15" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
        {/* Section header */}
        <div className={`mb-12 transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <div className="zone-label mb-3">ZONE A-2 · THE SOLUTION</div>
          <div className="grid lg:grid-cols-2 gap-8 items-end">
            <h2
              className="text-4xl lg:text-5xl font-bold text-white leading-tight"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              A voice AI that
              <br />
              <span className="gradient-text-cyan">interviews the floor.</span>
            </h2>
            <p className="text-white/60 text-lg leading-relaxed">
              As an operator talks, machines light up on a floor-plan interface, stories are
              transcribed, and machine-specific memories are created automatically — with links
              back to the original audio.
            </p>
          </div>
        </div>

        {/* Demo UI */}
        <div className={`mb-16 transition-all duration-700 delay-100 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <FloorPlanDemo />
        </div>

        {/* Feature grid */}
        <div className={`grid sm:grid-cols-2 lg:grid-cols-3 gap-6 transition-all duration-700 delay-200 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          {[
            {
              icon: (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
                </svg>
              ),
              title: "Voice-First Capture",
              desc: "Operators speak naturally. The AI listens, transcribes, and extracts structured knowledge in real time.",
              color: "cyan",
            },
            {
              icon: (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 6.75V15m6-6v8.25m.503 3.498l4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 00-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0z" />
                </svg>
              ),
              title: "Floor Plan Interface",
              desc: "Machines light up as they're mentioned. Click any node to see its full memory — incidents, workarounds, quirks.",
              color: "cyan",
            },
            {
              icon: (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                </svg>
              ),
              title: "AI Entity Extraction",
              desc: "Automatically identifies machines, issues, causes, workarounds, people, and timestamps from natural speech.",
              color: "amber",
            },
            {
              icon: (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
                </svg>
              ),
              title: "Intelligent Follow-ups",
              desc: "The AI acts as an interviewer — asking follow-up questions to fill knowledge gaps and increase confidence scores.",
              color: "amber",
            },
            {
              icon: (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 9.776c.112-.017.227-.026.344-.026h15.812c.117 0 .232.009.344.026m-16.5 0a2.25 2.25 0 00-1.883 2.542l.857 6a2.25 2.25 0 002.227 1.932H19.05a2.25 2.25 0 002.227-1.932l.857-6a2.25 2.25 0 00-1.883-2.542m-16.5 0V6A2.25 2.25 0 016 3.75h3.879a1.5 1.5 0 011.06.44l2.122 2.12a1.5 1.5 0 001.06.44H18A2.25 2.25 0 0120.25 9v.776" />
                </svg>
              ),
              title: "Structured Memory Files",
              desc: "Knowledge is stored as Markdown + JSON — machine-specific, version-controlled, and linked to audio evidence.",
              color: "cyan",
            },
            {
              icon: (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                </svg>
              ),
              title: "On-Prem & Secure",
              desc: "Factory knowledge never leaves the site. Local LLM option, encrypted recordings, and role-based access control.",
              color: "amber",
            },
          ].map((feature, i) => (
            <div key={i} className="card-hover-glow bg-[oklch(0.14_0.04_250)] rounded-xl p-6">
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center mb-4 ${
                  feature.color === "cyan"
                    ? "bg-[oklch(0.82_0.18_195_/_0.1)] text-[oklch(0.82_0.18_195)]"
                    : "bg-[oklch(0.82_0.18_75_/_0.1)] text-[oklch(0.82_0.18_75)]"
                }`}
              >
                {feature.icon}
              </div>
              <h3
                className="text-white font-semibold mb-2"
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
              >
                {feature.title}
              </h3>
              <p className="text-white/55 text-sm leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

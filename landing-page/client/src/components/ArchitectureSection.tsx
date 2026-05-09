/* Tribal Twin — Architecture Section
   Design: Code-like folder structure, RBAC table, security callouts
   Monospace heavy, technical precision aesthetic
*/

import { useEffect, useRef, useState } from "react";

function useIntersectionObserver(threshold = 0.1) {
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

const FOLDER_STRUCTURE = `factory_memory/
  floor_1/
    machine_b12/
      machine_memory.md
      incidents.md
      procedures.md
      evidence_index.json
      operator_stories/
        maria_2026-05-09.md
        john_2026-05-08.md
      audio/
        maria_2026-05-09.mp3
        john_2026-05-08.mp3`;

const MEMORY_FILE = `# Machine B-12 Memory

## Known failure modes
- Repeated tripping during winter may be
  caused by obstruction near motor housing.

## Operator workarounds
- Inspect motor housing before replacing
  inverter.

## Unusual incidents
- Animal nest discovered near motor housing
  during a prior outage (winter 2023).

## Source evidence
- Maria Rossi interview, 2026-05-09
  Timestamp: 00:03:22–00:04:10`;

const RBAC_ROLES = [
  { role: "Operator", permissions: ["Add shift logs", "View own machine zone"], color: "cyan" },
  { role: "Maintenance Lead", permissions: ["Edit machine memory", "View all incidents"], color: "cyan" },
  { role: "Plant Manager", permissions: ["View all machines", "Export reports"], color: "amber" },
  { role: "Vendor", permissions: ["View approved procedures only"], color: "amber" },
  { role: "Executive", permissions: ["Aggregated risk/coverage view", "No raw recordings"], color: "amber" },
];

const TECH_STACK = [
  { layer: "Frontend", items: ["React", "SVG floor plan", "Framer Motion", "Recharts"] },
  { layer: "Backend", items: ["FastAPI", "WebSocket stream", "File writer (.md/.json)"] },
  { layer: "AI Layer", items: ["Whisper STT", "GPT-4o / Local LLM", "Entity extraction"] },
  { layer: "Storage", items: ["Markdown files", "JSON metadata", "Vector DB (optional)"] },
];

export default function ArchitectureSection() {
  const { ref, visible } = useIntersectionObserver();

  return (
    <section id="architecture" className="relative py-24 lg:py-32 bg-[oklch(0.10_0.03_250)]" ref={ref}>
      <div className="blueprint-grid absolute inset-0 opacity-15" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
        {/* Section header */}
        <div className={`mb-16 transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <div className="zone-label mb-3">ZONE A-4 · ARCHITECTURE</div>
          <h2
            className="text-4xl lg:text-5xl font-bold text-white leading-tight"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            Built for the factory floor.
            <br />
            <span className="gradient-text-amber">Secure by design.</span>
          </h2>
        </div>

        {/* Two-column: folder structure + memory file */}
        <div className={`grid lg:grid-cols-2 gap-6 mb-12 transition-all duration-700 delay-100 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          {/* Folder structure */}
          <div className="bg-[oklch(0.12_0.04_250)] border border-white/8 rounded-xl overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-white/8 bg-[oklch(0.14_0.04_250)]">
              <svg className="w-4 h-4 text-[oklch(0.82_0.18_195)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
              </svg>
              <span className="font-mono text-xs text-white/60">Knowledge Structure</span>
            </div>
            <pre className="p-5 font-mono text-xs text-[oklch(0.82_0.18_195)] leading-relaxed overflow-x-auto">
              {FOLDER_STRUCTURE}
            </pre>
          </div>

          {/* Memory file */}
          <div className="bg-[oklch(0.12_0.04_250)] border border-white/8 rounded-xl overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-white/8 bg-[oklch(0.14_0.04_250)]">
              <svg className="w-4 h-4 text-[oklch(0.82_0.18_75)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span className="font-mono text-xs text-white/60">machine_memory.md</span>
            </div>
            <pre className="p-5 font-mono text-xs text-white/70 leading-relaxed overflow-x-auto whitespace-pre-wrap">
              {MEMORY_FILE}
            </pre>
          </div>
        </div>

        {/* Tech stack */}
        <div className={`grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12 transition-all duration-700 delay-200 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          {TECH_STACK.map((layer, i) => (
            <div key={i} className="bg-[oklch(0.14_0.04_250)] border border-white/8 rounded-xl p-5">
              <div className="zone-label mb-3">{layer.layer}</div>
              <ul className="space-y-2">
                {layer.items.map((item, j) => (
                  <li key={j} className="flex items-center gap-2 text-sm text-white/70">
                    <span className="w-1 h-1 rounded-full bg-[oklch(0.82_0.18_195)] flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Security + RBAC */}
        <div className={`grid lg:grid-cols-2 gap-8 transition-all duration-700 delay-300 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          {/* Security callout */}
          <div className="bg-[oklch(0.14_0.04_250)] border border-[oklch(0.82_0.18_75_/_0.2)] rounded-xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-[oklch(0.82_0.18_75_/_0.1)] flex items-center justify-center">
                <svg className="w-5 h-5 text-[oklch(0.82_0.18_75)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                </svg>
              </div>
              <div>
                <div className="font-semibold text-white text-sm" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                  Factory knowledge is sensitive.
                </div>
                <div className="text-white/45 text-xs">It should not leave the site unless approved.</div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                "Local LLM option",
                "On-prem deployment",
                "Encrypted recordings",
                "Role-based access",
                "Audit logs",
                "Redaction controls",
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-white/60">
                  <svg className="w-3.5 h-3.5 text-[oklch(0.82_0.18_75)] flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                  {item}
                </div>
              ))}
            </div>
          </div>

          {/* RBAC table */}
          <div className="bg-[oklch(0.14_0.04_250)] border border-white/8 rounded-xl p-6">
            <div className="zone-label mb-4">ROLE-BASED ACCESS CONTROL</div>
            <div className="space-y-3">
              {RBAC_ROLES.map((role, i) => (
                <div key={i} className="flex items-start gap-3">
                  <span
                    className={`font-mono text-xs px-2 py-1 rounded flex-shrink-0 mt-0.5 ${
                      role.color === "cyan"
                        ? "bg-[oklch(0.82_0.18_195_/_0.1)] text-[oklch(0.82_0.18_195)]"
                        : "bg-[oklch(0.82_0.18_75_/_0.1)] text-[oklch(0.82_0.18_75)]"
                    }`}
                  >
                    {role.role}
                  </span>
                  <div className="text-xs text-white/55 leading-relaxed">
                    {role.permissions.join(" · ")}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

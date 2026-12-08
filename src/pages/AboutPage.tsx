import { BookOpen, Database, ExternalLink, Info, ShieldAlert } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-xl border border-white/10 bg-[#0B1921]/90 p-6 backdrop-blur-md">
        <span className="font-mono text-xs tracking-widest text-[#00D9B5] uppercase">
          Methodology &amp; Data Integrity Charter
        </span>
        <h2 className="mt-2 font-display text-2xl font-bold text-[#F1F5F9]">
          About NARMADA — Environmental Intelligence System
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1]">
          NARMADA is an educational and hackathon environmental intelligence
          platform focused on the Jabalpur stretch of the Narmada River. Inspired
          by findings from joint committee reviews submitted to the National
          Green Tribunal (NGT) regarding sewer connectivity gaps and drain
          diversion to treatment facilities, it demonstrates how transparent
          analytics, geospatial tools, and citizen participation can support
          river conservation.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-[#10232C]/90 p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-[#F1F5F9]">
            <Database className="h-4 w-4 text-[#00D9B5]" />
            Dataset Structure &amp; Limitations
          </div>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#94A3B8]">
            <li>
              <strong className="text-[#F1F5F9]">90-Day Synthetic Telemetry:</strong>{' '}
              540 daily records spanning 6 verified Jabalpur locations (Bargi
              Dam, Jilhari Ghat, Gwarighat, Tilwara Ghat, Lamheta Ghat, and
              Bhedaghat).
            </li>
            <li>
              <strong className="text-[#F1F5F9]">Missing Data &amp; Anomalies:</strong>{' '}
              Includes realistic null sensor gaps (~2.5%) left uninterpolated in
              charts and simulated organic/turbidity anomaly spikes to exercise
              detection rules.
            </li>
            <li>
              <strong className="text-[#F1F5F9]">Strict Demo Labeling:</strong>{' '}
              All sensor telemetry and seeded reports are synthetic
              demonstrations and do not represent official laboratory readings
              or assert real-world pollution at any ghat.
            </li>
          </ul>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#10232C]/90 p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-[#F1F5F9]">
            <BookOpen className="h-4 w-4 text-[#38BDF8]" />
            Scoring &amp; Model Transparency
          </div>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#94A3B8]">
            <li>
              <strong className="text-[#F1F5F9]">River Health Score (0–100):</strong>{' '}
              Weighted demonstration sub-index: Dissolved Oxygen (30%), BOD
              (28%), pH (16%), COD (14%), and Turbidity (12%).
            </li>
            <li>
              <strong className="text-[#F1F5F9]">Hotspot Engine (0–100):</strong>{' '}
              Deterministic rule-based scoring combining Water Quality Deviation
              (40 pts), Active Citizen Reports (30 pts), 14-day Trend (15 pts),
              and Recent Anomalies (15 pts). Not a trained ML model.
            </li>
            <li>
              <strong className="text-[#F1F5F9]">River Futures Simulator:</strong>{' '}
              Educational mathematical model projecting hypothetical score
              deltas from user-controlled treatment and participation sliders.
            </li>
          </ul>
        </div>
      </div>

      {/* Citizen Observations vs Verified Measurements */}
      <div className="rounded-xl border border-white/10 bg-[#10232C]/90 p-5">
        <div className="flex items-center gap-2 text-sm font-bold text-[#F1F5F9]">
          <Info className="h-4 w-4 text-[#00D9B5]" />
          Citizen Observations vs. Verified Environmental Measurements
        </div>
        <p className="mt-2 text-xs leading-relaxed text-[#CBD5E1]">
          Citizen reports submitted in this platform capture visual community
          observations (plastic accumulation, suspected drain discharge, or
          floral waste) stored locally in your browser&apos;s LocalStorage. They
          are{' '}
          <strong className="text-[#F1F5F9]">
            qualitative community signals
          </strong>
          —distinct from accredited laboratory water sampling (APHA/CPCB
          methods) conducted by statutory pollution control boards. Status
          transitions in the Citizen Reports registry occur only within the
          explicit Demonstration Administrator Interface and are never forwarded
          to government portals.
        </p>
      </div>

      {/* Safety Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-[#EF4444]/35 bg-[#EF4444]/10 p-5">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#EF4444]" />
        <div>
          <h3 className="font-display text-sm font-bold text-[#F1F5F9]">
            Water Safety Disclaimer
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[#FECACA]">
            Do not use the demonstration River Health Score or any simulated
            station indicator in this application to judge whether river water
            is safe for drinking, bathing, swimming, or domestic use. Always
            rely on official advisories from municipal authorities, MPPCB, and
            CPCB.
          </p>
        </div>
      </div>

      {/* Credible Institutional References */}
      <div className="rounded-xl border border-white/10 bg-[#10232C]/90 p-5">
        <h3 className="font-display text-sm font-bold text-[#F1F5F9]">
          Institutional &amp; Regulatory References
        </h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {[
            {
              org: 'CPCB',
              name: 'Central Pollution Control Board',
              note: 'National water quality monitoring criteria & designated best-use classes.',
              url: 'https://cpcb.nic.in',
            },
            {
              org: 'MPPCB',
              name: 'Madhya Pradesh Pollution Control Board',
              note: 'State environmental monitoring and river basin compliance oversight.',
              url: 'https://mppcb.mp.gov.in',
            },
            {
              org: 'NGT',
              name: 'National Green Tribunal',
              note: 'Orders and joint committee oversight on drain interception & STP connectivity.',
              url: 'https://greentribunal.gov.in',
            },
          ].map((ref) => (
            <a
              key={ref.org}
              href={ref.url}
              target="_blank"
              rel="noreferrer"
              className="group rounded-lg border border-white/10 bg-[#050D12]/60 p-3.5 transition hover:border-[#00D9B5]/40"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[#00D9B5]">
                  {ref.org}
                </span>
                <ExternalLink className="h-3.5 w-3.5 text-[#94A3B8] group-hover:text-[#00D9B5]" />
              </div>
              <div className="mt-1 text-xs font-semibold text-[#F1F5F9]">
                {ref.name}
              </div>
              <p className="mt-1 text-[11px] text-[#94A3B8]">{ref.note}</p>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

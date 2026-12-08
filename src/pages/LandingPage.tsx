import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Compass,
  Droplets,
  FileWarning,
  Globe,
  Layers,
  MapPin,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import AnimatedContent from '@/components/reactbits/AnimatedContent';
import CountUp from '@/components/reactbits/CountUp';
import DecryptedText from '@/components/reactbits/DecryptedText';
import GlareHover from '@/components/reactbits/GlareHover';
import GooeyNav from '@/components/reactbits/GooeyNav';
import LiquidEther from '@/components/reactbits/LiquidEther';
import ScrollReveal from '@/components/reactbits/ScrollReveal';
import SpotlightCard from '@/components/reactbits/SpotlightCard';
import { WebGLSafeWrapper } from '@/components/common/WebGLSafeWrapper';
import type { AppRoute, Language } from '@/types';

interface LandingPageProps {
  onNavigate: (route: AppRoute) => void;
  stats: {
    monitoringLocations: number;
    citizenReports: number;
    identifiedHotspots: number;
    riverHealthScore: number;
  };
  language: Language;
  onToggleLanguage: () => void;
  reducedMotion: boolean;
  t: {
    systemTag: string;
    heroHeadline: string;
    heroSubtitle: string;
    exploreBtn: string;
    reportBtn: string;
  };
}

export function LandingPage({
  onNavigate,
  stats,
  language,
  onToggleLanguage,
  reducedMotion,
  t,
}: LandingPageProps) {
  const navItems: Array<{ label: string; route: AppRoute }> = [
    { label: 'Overview', route: 'overview' },
    { label: 'River Map', route: 'map' },
    { label: 'Analytics', route: 'analytics' },
    { label: 'Hotspots', route: 'hotspots' },
    { label: 'Reports', route: 'reports' },
    { label: 'Narmada AI', route: 'ai' },
    { label: 'Conservation', route: 'conservation' },
    { label: 'River Futures', route: 'simulator' },
  ];

  const statCards = [
    {
      label: 'Monitoring Locations',
      value: stats.monitoringLocations,
      suffix: ' Nodes',
      detail: 'Jabalpur River Corridor (Demo)',
      icon: MapPin,
      accent: '#00D9B5',
    },
    {
      label: 'Citizen Reports',
      value: stats.citizenReports,
      suffix: '',
      detail: 'Stored locally in browser',
      icon: FileWarning,
      accent: '#38BDF8',
    },
    {
      label: 'Identified Hotspots',
      value: stats.identifiedHotspots,
      suffix: ' Elevated',
      detail: 'Rule-based demo risk > 30',
      icon: AlertTriangle,
      accent: '#F59E0B',
    },
    {
      label: 'River Health Score',
      value: stats.riverHealthScore,
      suffix: '/100',
      detail: 'Simplified demonstration index',
      icon: Activity,
      accent: '#22C55E',
    },
  ];

  const pillars = [
    {
      icon: Compass,
      title: 'Geospatial Ghat Telemetry',
      description:
        'Interactive Jabalpur corridor mapping across Bargi Dam, Jilhari Ghat, Gwarighat, Tilwara Ghat, Lamheta Ghat, and Bhedaghat.',
      route: 'map' as AppRoute,
      cta: 'Open River Map',
    },
    {
      icon: Layers,
      title: '90-Day Water Quality Lab',
      description:
        'Inspect pH, Dissolved Oxygen, BOD, COD, turbidity, and temperature trends with anomaly flags and CSV export.',
      route: 'analytics' as AppRoute,
      cta: 'Explore Analytics',
    },
    {
      icon: Sparkles,
      title: 'Narmada AI & River Futures',
      description:
        'Ask plain-language environmental questions and simulate how sewage diversion or plastic reduction shifts the river health score.',
      route: 'simulator' as AppRoute,
      cta: 'Launch Simulator',
    },
  ];

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#050D12] text-[#F1F5F9]">
      {/* Top Navigation */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-[#050D12]/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#00D9B5]/40 bg-[#00D9B5]/10 text-[#00D9B5]">
              <Droplets className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display text-sm font-bold tracking-wider text-[#F1F5F9]">
                NARMADA
              </div>
              <div className="font-mono text-[10px] tracking-widest text-[#00D9B5] uppercase">
                Environmental Intelligence
              </div>
            </div>
          </div>

          <div className="hidden lg:block">
            <GooeyNav
              items={navItems.map((n) => ({ label: n.label, href: `#${n.route}` }))}
              activeIndex={0}
              onChange={(idx) => {
                const target = navItems[idx];
                if (target) onNavigate(target.route);
              }}
              theme="dark"
              color="#00D9B5"
              activeTextColor="#050D12"
              size="sm"
              frame={false}
            />
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleLanguage}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#0B1921] px-2.5 py-1.5 font-mono text-xs text-[#94A3B8] transition hover:border-[#00D9B5]/40 hover:text-[#F1F5F9]"
              aria-label="Switch language"
            >
              <Globe className="h-3.5 w-3.5 text-[#00D9B5]" />
              {language === 'en' ? 'EN / हिं' : 'हिं / EN'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('overview')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#00D9B5] px-3.5 py-1.5 text-xs font-semibold text-[#050D12] transition hover:bg-[#00f0c8]"
            >
              Command Centre
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Cinematic Full-Screen Hero */}
      <section className="relative flex min-h-screen items-center justify-center overflow-hidden pt-20">
        {!reducedMotion ? (
          <div className="pointer-events-none absolute inset-0 z-0 opacity-85">
            <WebGLSafeWrapper>
              <LiquidEther
                colors={['#050D12', '#043934', '#00D9B5', '#0C4A6E']}
                backgroundColor="#050D12"
                intensity={1.1}
                mouseForce={18}
                autoDemo
                autoSpeed={0.35}
                autoIntensity={1.6}
                resolution={0.45}
              />
            </WebGLSafeWrapper>
          </div>
        ) : (
          <div className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top,_rgba(0,217,181,0.18),_#050D12_70%)]" />
        )}

        {/* Vignette for guaranteed contrast */}
        <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-[#050D12]/55 via-[#050D12]/40 to-[#050D12]" />

        <div className="relative z-10 mx-auto max-w-5xl px-4 py-16 text-center sm:px-6">
          <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-[#00D9B5]/30 bg-[#0B1921]/80 px-4 py-1.5 backdrop-blur-md">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#00D9B5]" />
            <span className="font-mono text-[11px] font-medium tracking-[0.2em] text-[#00D9B5] uppercase">
              {t.systemTag}
            </span>
          </div>

          <h1 className="font-display text-4xl font-bold tracking-tight text-[#F1F5F9] sm:text-6xl lg:text-7xl">
            {reducedMotion ? (
              t.heroHeadline
            ) : (
              <DecryptedText
                text={t.heroHeadline}
                animateOn="view"
                speed={42}
                maxIterations={14}
                sequential
                revealDirection="start"
                scrambleColor="#00D9B5"
                className="text-[#F1F5F9]"
                encryptedClassName="text-[#00D9B5]/70"
              />
            )}
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#94A3B8] sm:text-lg">
            {t.heroSubtitle}
          </p>

          <p className="mt-3 font-mono text-xs tracking-wider text-[#38BDF8] uppercase">
            Intelligence for a Living River · Jabalpur Watershed Demonstration
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <button
              type="button"
              onClick={() => onNavigate('overview')}
              className="group inline-flex w-full items-center justify-center gap-2.5 rounded-xl bg-[#00D9B5] px-7 py-3.5 text-sm font-semibold text-[#050D12] shadow-[0_0_30px_rgba(0,217,181,0.3)] transition hover:bg-[#0af0ca] sm:w-auto"
            >
              <span>{t.exploreBtn}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('reports')}
              className="inline-flex w-full items-center justify-center gap-2.5 rounded-xl border border-[#38BDF8]/40 bg-[#0B1921]/80 px-7 py-3.5 text-sm font-semibold text-[#F1F5F9] backdrop-blur-md transition hover:border-[#00D9B5]/60 hover:bg-[#10232C] sm:w-auto"
            >
              <FileWarning className="h-4 w-4 text-[#38BDF8]" />
              <span>{t.reportBtn}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Live Demonstration Statistics Strip */}
      <section className="relative z-10 mx-auto -mt-12 max-w-7xl px-4 pb-20 sm:px-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs tracking-widest text-[#94A3B8] uppercase">
            Live Dataset Snapshot (Demonstration Data)
          </span>
          <span className="rounded border border-[#38BDF8]/30 bg-[#0B1921] px-2.5 py-1 font-mono text-[11px] text-[#38BDF8]">
            Simulated 90-Day Dataset · Not Official Telemetry
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((card, i) => {
            const Icon = card.icon;
            return (
              <AnimatedContent
                key={card.label}
                distance={32}
                delay={i * 0.08}
                duration={0.6}
                trigger="scroll"
              >
                <SpotlightCard
                  spotlightColor="rgba(0, 217, 181, 0.22)"
                  className="h-full rounded-xl p-5"
                  style={
                    {
                      '--spotlight-card-surface': 'rgba(16, 35, 44, 0.88)',
                      '--spotlight-card-border': 'rgba(56, 189, 248, 0.16)',
                    } as React.CSSProperties
                  }
                >
                  <div className="flex items-start justify-between">
                    <span className="text-xs font-medium tracking-wide text-[#94A3B8] uppercase">
                      {card.label}
                    </span>
                    <div
                      className="rounded-lg p-2"
                      style={{
                        backgroundColor: `${card.accent}18`,
                        color: card.accent,
                      }}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-baseline gap-1 font-mono text-3xl font-semibold text-[#F1F5F9]">
                    <CountUp
                      to={card.value}
                      duration={1.4}
                      trigger="view"
                    />
                    {card.suffix && (
                      <span className="text-sm font-normal text-[#94A3B8]">
                        {card.suffix}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-xs text-[#94A3B8]">{card.detail}</p>
                </SpotlightCard>
              </AnimatedContent>
            );
          })}
        </div>
      </section>

      {/* Environmental Challenge & Platform Response */}
      <section className="border-t border-white/10 bg-[#0B1921]/50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <span className="font-mono text-xs tracking-widest text-[#00D9B5] uppercase">
                The Jabalpur Context
              </span>
              <h2 className="mt-3 font-display text-3xl font-bold text-[#F1F5F9] sm:text-4xl">
                Closing the Visibility Gap Between Drains, Ghats & Citizens
              </h2>
              <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#94A3B8] sm:text-base">
                {reducedMotion ? (
                  <p>
                    Joint committee reviews submitted to the National Green Tribunal highlighted
                    gaps in household sewer connections and diversion of urban drains into sewage
                    treatment facilities. When untreated greywater or solid waste reaches river
                    ghats, oxygen levels drop and aquatic ecosystems suffer.
                  </p>
                ) : (
                  <ScrollReveal
                    baseOpacity={0.3}
                    enableBlur={false}
                    baseRotation={0}
                    mode="enter"
                    textClassName="text-sm sm:text-base text-[#CBD5E1] leading-relaxed font-normal"
                  >
                    Joint committee reviews submitted to the National Green Tribunal highlighted gaps in household sewer connections and diversion of urban drains into sewage treatment facilities. When untreated greywater or solid waste reaches river ghats, oxygen levels drop and aquatic ecosystems suffer.
                  </ScrollReveal>
                )}
                <p>
                  Project Narmada transforms synthetic multi-parameter water quality records,
                  transparent rule-based hotspot scoring, and persistent citizen reporting into a
                  unified command interface for students, researchers, and local communities.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
              {[
                {
                  title: 'Sewer & Drain Gaps',
                  desc: 'Track how simulated BOD/COD spikes and DO dips correlate with urban drain pressure.',
                  badge: 'Wastewater Stress',
                  color: '#EF4444',
                },
                {
                  title: 'Plastic & Ritual Waste',
                  desc: 'Map shoreline waste observations and guide composting of biodegradable offerings.',
                  badge: 'Ghat Stewardship',
                  color: '#F59E0B',
                },
                {
                  title: 'Citizen Verification',
                  desc: 'Empower students and citizens to log timestamped, geotagged pollution reports.',
                  badge: 'Participatory Data',
                  color: '#38BDF8',
                },
                {
                  title: 'Transparent Modeling',
                  desc: 'Every score, anomaly alert, and future scenario explains its exact formula openly.',
                  badge: 'Open Methodology',
                  color: '#22C55E',
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-white/10 bg-[#10232C]/80 p-5"
                >
                  <span
                    className="inline-block rounded px-2 py-0.5 font-mono text-[10px] font-semibold uppercase"
                    style={{
                      backgroundColor: `${item.color}1F`,
                      color: item.color,
                    }}
                  >
                    {item.badge}
                  </span>
                  <h3 className="mt-3 font-display text-base font-semibold text-[#F1F5F9]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#94A3B8]">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive GlareHover Action Cards */}
          <div className="mt-16 grid gap-6 md:grid-cols-3">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <GlareHover
                  key={pillar.title}
                  width="100%"
                  height="auto"
                  background="rgba(16, 35, 44, 0.85)"
                  borderColor="rgba(56, 189, 248, 0.18)"
                  borderRadius="14px"
                  glareColor="#00D9B5"
                  glareOpacity={0.22}
                  className="p-6 text-left"
                >
                  <div className="flex h-full flex-col justify-between">
                    <div>
                      <div className="inline-flex rounded-lg border border-[#00D9B5]/30 bg-[#00D9B5]/10 p-2.5 text-[#00D9B5]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="mt-4 font-display text-lg font-semibold text-[#F1F5F9]">
                        {pillar.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
                        {pillar.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate(pillar.route)}
                      className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#00D9B5] transition hover:text-[#38BDF8]"
                    >
                      {pillar.cta}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </GlareHover>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer Disclaimer */}
      <footer className="border-t border-white/10 bg-[#050D12] px-4 py-8 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5 text-xs text-[#94A3B8]">
            <ShieldCheck className="h-4 w-4 text-[#00D9B5]" />
            <span>
              NARMADA Environmental Intelligence System · Demonstration Platform
              (Simulated Telemetry Only)
            </span>
          </div>
          <div className="flex flex-wrap gap-4 text-xs text-[#94A3B8]">
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="transition hover:text-[#00D9B5]"
            >
              Dataset & Methodology
            </button>
            <button
              type="button"
              onClick={() => onNavigate('conservation')}
              className="transition hover:text-[#00D9B5]"
            >
              Conservation Hub
            </button>
            <button
              type="button"
              onClick={() => onNavigate('ai')}
              className="transition hover:text-[#00D9B5]"
            >
              Narmada AI
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

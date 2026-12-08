import { useState, type ReactNode } from 'react';
import {
  Activity,
  BarChart3,
  Bell,
  BookOpen,
  Bot,
  ChevronLeft,
  ChevronRight,
  Compass,
  Droplets,
  FileWarning,
  Flame,
  Globe,
  Home,
  Info,
  Menu,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import Aurora from '@/components/reactbits/Aurora';
import ClickSpark from '@/components/reactbits/ClickSpark';
import Dock from '@/components/reactbits/Dock';
import GridScan from '@/components/reactbits/GridScan';
import Waves from '@/components/reactbits/Waves';
import { DemoNoticeBanner } from '@/components/common/DemoNoticeBanner';
import { PageErrorBoundary } from '@/components/common/PageErrorBoundary';
import { WebGLSafeWrapper } from '@/components/common/WebGLSafeWrapper';
import type { AppRoute, Language } from '@/types';
import { cn } from '@/utils/cn';

interface DashboardLayoutProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  language: Language;
  onToggleLanguage: () => void;
  activeAlertCount: number;
  onOpenAlertsDrawer: () => void;
  reducedMotion: boolean;
  demoNotice: string;
  navLabels: {
    overview: string;
    map: string;
    analytics: string;
    hotspots: string;
    reports: string;
    ai: string;
    conservation: string;
    simulator: string;
    about: string;
  };
  children: ReactNode;
}

export function DashboardLayout({
  activeRoute,
  onNavigate,
  language,
  onToggleLanguage,
  activeAlertCount,
  onOpenAlertsDrawer,
  reducedMotion,
  demoNotice,
  navLabels,
  children,
}: DashboardLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: Array<{
    route: AppRoute;
    label: string;
    icon: typeof Activity;
  }> = [
    { route: 'overview', label: navLabels.overview, icon: Activity },
    { route: 'map', label: navLabels.map, icon: Compass },
    { route: 'analytics', label: navLabels.analytics, icon: BarChart3 },
    { route: 'hotspots', label: navLabels.hotspots, icon: Flame },
    { route: 'reports', label: navLabels.reports, icon: FileWarning },
    { route: 'ai', label: navLabels.ai, icon: Bot },
    { route: 'conservation', label: navLabels.conservation, icon: BookOpen },
    { route: 'simulator', label: navLabels.simulator, icon: SlidersHorizontal },
    { route: 'about', label: navLabels.about, icon: Info },
  ];

  const currentNav =
    navItems.find((n) => n.route === activeRoute) ?? navItems[0];

  const renderBackground = () => {
    if (reducedMotion) {
      return (
        <div className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(circle_at_top_right,_rgba(0,217,181,0.08),_#050D12_65%)]" />
      );
    }

    if (activeRoute === 'ai') {
      return (
        <div className="pointer-events-none fixed inset-0 z-0 opacity-45">
          <WebGLSafeWrapper>
            <Aurora
              colorStops={['#050D12', '#00D9B5', '#0B1921', '#38BDF8']}
              amplitude={0.9}
              blend={0.55}
              speed={0.6}
              opacity={0.7}
            />
          </WebGLSafeWrapper>
        </div>
      );
    }

    if (activeRoute === 'conservation') {
      return (
        <div className="pointer-events-none fixed inset-0 z-0 opacity-30">
          <WebGLSafeWrapper>
            <Waves
              lineColor="rgba(0, 217, 181, 0.28)"
              accentColor="rgba(56, 189, 248, 0.35)"
              backgroundColor="#050D12"
              speed={0.45}
              amplitude={16}
              opacity={0.65}
            />
          </WebGLSafeWrapper>
        </div>
      );
    }

    // Overview, Map, Analytics, Hotspots, Reports, Simulator, About -> subtle GridScan
    return (
      <div className="pointer-events-none fixed inset-0 z-0 opacity-25">
        <WebGLSafeWrapper>
            <GridScan
              linesColor="#133341"
              scanColor="#00D9B5"
              cells={16}
              lineThickness={1}
              scanDuration={4.5}
              scanDelay={1.5}
              glow={0.35}
              dpr={1}
              autoScan
              interactive={false}
            />
        </WebGLSafeWrapper>
      </div>
    );
  };

  const dockItems = [
    {
      icon: <Activity className="h-5 w-5" />,
      label: 'Overview',
      active: activeRoute === 'overview',
      onClick: () => onNavigate('overview'),
    },
    {
      icon: <Compass className="h-5 w-5" />,
      label: 'Map',
      active: activeRoute === 'map',
      onClick: () => onNavigate('map'),
    },
    {
      icon: <BarChart3 className="h-5 w-5" />,
      label: 'Analytics',
      active: activeRoute === 'analytics',
      onClick: () => onNavigate('analytics'),
    },
    {
      icon: <FileWarning className="h-5 w-5" />,
      label: 'Report',
      active: activeRoute === 'reports',
      onClick: () => onNavigate('reports'),
    },
    {
      icon: <Bot className="h-5 w-5" />,
      label: 'Narmada AI',
      active: activeRoute === 'ai',
      onClick: () => onNavigate('ai'),
    },
  ];

  return (
    <ClickSpark
      sparkColor={['#00D9B5', '#38BDF8']}
      sparkSize={8}
      sparkRadius={16}
      sparkCount={7}
      duration={380}
      disabled={reducedMotion}
    >
      <div className="relative flex min-h-screen bg-[#050D12] text-[#F1F5F9]">
        {renderBackground()}

        {/* Desktop Sidebar */}
        <aside
          className={cn(
            'sticky top-0 z-30 hidden h-screen shrink-0 flex-col border-r border-white/10 bg-[#0B1921]/90 backdrop-blur-xl transition-all duration-200 md:flex',
            collapsed ? 'w-[74px]' : 'w-64'
          )}
        >
          <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
            <button
              type="button"
              onClick={() => onNavigate('landing')}
              className="flex items-center gap-2.5 text-left"
              title="Return to Landing Page"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#00D9B5]/40 bg-[#00D9B5]/10 text-[#00D9B5]">
                <Droplets className="h-5 w-5" />
              </div>
              {!collapsed && (
                <div>
                  <div className="font-display text-sm font-bold tracking-wider text-[#F1F5F9]">
                    NARMADA
                  </div>
                  <div className="font-mono text-[10px] tracking-widest text-[#00D9B5] uppercase">
                    Jabalpur Node
                  </div>
                </div>
              )}
            </button>
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="rounded-md p-1 text-[#94A3B8] transition hover:bg-white/5 hover:text-[#F1F5F9]"
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          </div>

          <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Sidebar Navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => onNavigate(item.route)}
                  title={collapsed ? item.label : undefined}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition',
                    isActive
                      ? 'border border-[#00D9B5]/35 bg-[#00D9B5]/12 text-[#00D9B5]'
                      : 'border border-transparent text-[#94A3B8] hover:bg-white/5 hover:text-[#F1F5F9]'
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </button>
              );
            })}
          </nav>

          <div className="border-t border-white/10 p-3">
            <button
              type="button"
              onClick={() => onNavigate('landing')}
              className={cn(
                'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs text-[#94A3B8] transition hover:bg-white/5 hover:text-[#F1F5F9]',
                collapsed && 'justify-center'
              )}
            >
              <Home className="h-4 w-4 shrink-0" />
              {!collapsed && <span>Landing Hero</span>}
            </button>
          </div>
        </aside>

        {/* Mobile Drawer Overlay */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            <div
              className="fixed inset-0 bg-black/65 backdrop-blur-sm"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative z-10 flex w-72 flex-col border-r border-white/10 bg-[#0B1921] p-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2.5">
                  <Droplets className="h-5 w-5 text-[#00D9B5]" />
                  <span className="font-display text-sm font-bold tracking-wider">
                    NARMADA SYSTEM
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="rounded p-1 text-[#94A3B8] hover:text-[#F1F5F9]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="mt-4 flex-1 space-y-1 overflow-y-auto">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeRoute === item.route;
                  return (
                    <button
                      key={item.route}
                      type="button"
                      onClick={() => {
                        onNavigate(item.route);
                        setMobileMenuOpen(false);
                      }}
                      className={cn(
                        'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition',
                        isActive
                          ? 'bg-[#00D9B5]/15 text-[#00D9B5]'
                          : 'text-[#94A3B8] hover:bg-white/5 hover:text-[#F1F5F9]'
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
        )}

        {/* Main Workspace */}
        <div className="relative z-10 flex min-w-0 flex-1 flex-col">
          {/* Top Bar */}
          <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-white/10 bg-[#050D12]/80 px-4 backdrop-blur-xl sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="rounded-lg border border-white/10 bg-[#0B1921] p-2 text-[#94A3B8] hover:text-[#F1F5F9] md:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate font-display text-base font-semibold text-[#F1F5F9] sm:text-lg">
                  {currentNav.label}
                </h1>
                <p className="hidden font-mono text-[11px] text-[#94A3B8] sm:block">
                  NARMADA WATERSHED · JABALPUR CORRIDOR (DEMONSTRATION MODE)
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={onOpenAlertsDrawer}
                className="relative inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#0B1921] px-2.5 py-1.5 text-xs font-medium text-[#F1F5F9] transition hover:border-[#F59E0B]/50"
                aria-label="Open environmental alerts"
              >
                <Bell className="h-4 w-4 text-[#F59E0B]" />
                <span className="hidden sm:inline">Alerts</span>
                {activeAlertCount > 0 && (
                  <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#EF4444] px-1 font-mono text-[10px] font-bold text-white">
                    {activeAlertCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={onToggleLanguage}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#0B1921] px-2.5 py-1.5 font-mono text-xs text-[#94A3B8] transition hover:border-[#00D9B5]/40 hover:text-[#F1F5F9]"
                aria-label="Switch language"
              >
                <Globe className="h-3.5 w-3.5 text-[#00D9B5]" />
                {language === 'en' ? 'EN' : 'हिं'}
              </button>

              <button
                type="button"
                onClick={() => onNavigate('reports')}
                className="hidden items-center gap-1.5 rounded-lg bg-[#00D9B5] px-3 py-1.5 text-xs font-semibold text-[#050D12] transition hover:bg-[#0af0ca] sm:inline-flex"
              >
                <FileWarning className="h-3.5 w-3.5" />
                Report Issue
              </button>
            </div>
          </header>

          {/* Content Container */}
          <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-5 pb-24 sm:px-6 md:pb-12">
            <div className="mb-5">
              <DemoNoticeBanner text={demoNotice} compact />
            </div>
            <PageErrorBoundary resetKey={activeRoute}>
              {children}
            </PageErrorBoundary>
          </main>
        </div>

        {/* Mobile Bottom Dock Navigation */}
        <div className="fixed inset-x-0 bottom-2 z-30 flex justify-center md:hidden">
          <Dock
            items={dockItems}
            position="bottom"
            theme="dark"
            baseItemSize={42}
            magnification={54}
            panelHeight={58}
            accentColor="#00D9B5"
          />
        </div>
      </div>
    </ClickSpark>
  );
}

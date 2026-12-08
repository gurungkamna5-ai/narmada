import { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Download,
  Leaf,
  Plus,
  Users,
} from 'lucide-react';
import AnimatedContent from '@/components/reactbits/AnimatedContent';
import ScrollReveal from '@/components/reactbits/ScrollReveal';
import SpotlightCard from '@/components/reactbits/SpotlightCard';
import {
  CONSERVATION_CHECKLIST_TEXT,
  CONSERVATION_GUIDES,
  CONSERVATION_QUIZ,
} from '@/data/knowledgeBase';
import { downloadTextFile } from '@/services/csvExport';
import { loadPledges, savePledges } from '@/services/reportStorage';
import type { PledgeItem } from '@/types';

interface CleanupEvent {
  id: string;
  ghat: string;
  date: string;
  groupName: string;
  volunteers: number;
  focus: string;
}

const CLEANUP_STORAGE_KEY = 'narmada_cleanup_events_v1';

const DEFAULT_CLEANUPS: CleanupEvent[] = [
  {
    id: 'cln-1',
    ghat: 'Gwarighat',
    date: '2026-12-14',
    groupName: 'Jabalpur Eco-Students Collective',
    volunteers: 24,
    focus: 'Nirmalya segregation & dry plastic collection',
  },
  {
    id: 'cln-2',
    ghat: 'Bhedaghat',
    date: '2026-12-21',
    groupName: 'Marble Rocks River Guardians',
    volunteers: 18,
    focus: 'Viewpoint trail & PET bottle sweep',
  },
];

export function ConservationHubPage({
  reducedMotion,
  onNotify,
}: {
  reducedMotion: boolean;
  onNotify: (msg: {
    type: 'success' | 'info' | 'warning' | 'error';
    title: string;
    description?: string;
  }) => void;
}) {
  // Pledges
  const [pledges, setPledges] = useState<PledgeItem[]>(() => loadPledges());
  useEffect(() => {
    savePledges(pledges);
  }, [pledges]);

  const togglePledge = (id: string) => {
    setPledges((prev) =>
      prev.map((p) => (p.id === id ? { ...p, completed: !p.completed } : p))
    );
  };

  // Quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  const currentQuestion = CONSERVATION_QUIZ[quizIndex];

  const handleAnswerOption = (optIdx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(optIdx);
    if (optIdx === currentQuestion.correctIndex) {
      setQuizScore((s) => s + 1);
    }
  };

  const handleNextQuestion = () => {
    if (quizIndex + 1 < CONSERVATION_QUIZ.length) {
      setQuizIndex((i) => i + 1);
      setSelectedOption(null);
    } else {
      setQuizDone(true);
    }
  };

  const handleRestartQuiz = () => {
    setQuizIndex(0);
    setSelectedOption(null);
    setQuizScore(0);
    setQuizDone(false);
  };

  // Cleanup Planner state
  const [cleanups, setCleanups] = useState<CleanupEvent[]>(() => {
    try {
      const raw = localStorage.getItem(CLEANUP_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CleanupEvent[]) : DEFAULT_CLEANUPS;
    } catch {
      return DEFAULT_CLEANUPS;
    }
  });
  const [ghat, setGhat] = useState('Gwarighat');
  const [date, setDate] = useState('2026-12-28');
  const [groupName, setGroupName] = useState('');
  const [volunteers, setVolunteers] = useState(15);
  const [focus, setFocus] = useState('Shoreline dry waste audit');

  useEffect(() => {
    try {
      localStorage.setItem(CLEANUP_STORAGE_KEY, JSON.stringify(cleanups));
    } catch {
      // ignore
    }
  }, [cleanups]);

  const handleAddCleanup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim()) return;
    const item: CleanupEvent = {
      id: `cln-${Date.now()}`,
      ghat,
      date,
      groupName: groupName.trim(),
      volunteers: Math.max(1, volunteers),
      focus: focus.trim() || 'Shoreline cleanup',
    };
    setCleanups((prev) => [item, ...prev]);
    setGroupName('');
    onNotify({
      type: 'success',
      title: 'Cleanup drive scheduled locally',
      description: `${item.groupName} at ${item.ghat} on ${item.date}.`,
    });
  };

  const completedPledgesCount = pledges.filter((p) => p.completed).length;

  return (
    <div className="space-y-8">
      {/* Intro & Checklist Download */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#00D9B5]/25 bg-[#0B1921]/85 p-6 backdrop-blur-md md:flex-row md:items-center">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 font-mono text-xs text-[#00D9B5] uppercase">
            <Leaf className="h-4 w-4" />
            Citizen &amp; Student Stewardship
          </div>
          <h2 className="mt-1 font-display text-2xl font-bold text-[#F1F5F9]">
            Narmada Conservation Hub
          </h2>
          {reducedMotion ? (
            <p className="mt-2 text-sm text-[#CBD5E1]">
              Explore practical river conservation science, commit to local
              stewardship pledges, test your watershed literacy, and plan
              community cleanup drives along Jabalpur ghats.
            </p>
          ) : (
            <ScrollReveal
              baseOpacity={0.35}
              enableBlur={false}
              baseRotation={0}
              mode="enter"
              textClassName="mt-2 text-sm text-[#CBD5E1] font-normal"
            >
              Explore practical river conservation science, commit to local stewardship pledges, test your watershed literacy, and plan community cleanup drives along Jabalpur ghats.
            </ScrollReveal>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            downloadTextFile(
              CONSERVATION_CHECKLIST_TEXT,
              'narmada-conservation-action-checklist.txt'
            );
            onNotify({
              type: 'info',
              title: 'Checklist downloaded',
              description: 'narmada-conservation-action-checklist.txt saved.',
            });
          }}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#00D9B5] px-5 py-3 text-xs font-semibold text-[#050D12] transition hover:bg-[#0af0ca]"
        >
          <Download className="h-4 w-4" />
          Download Action Checklist
        </button>
      </div>

      {/* Conservation Guides */}
      <div>
        <div className="mb-4 flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-[#38BDF8]" />
          <h3 className="font-display text-lg font-bold text-[#F1F5F9]">
            Environmental Awareness &amp; Ghat Stewardship Guides
          </h3>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {CONSERVATION_GUIDES.map((guide, i) => (
            <AnimatedContent
              key={guide.id}
              distance={24}
              delay={i * 0.06}
              duration={0.5}
              trigger="scroll"
            >
              <SpotlightCard
                spotlightColor="rgba(0, 217, 181, 0.2)"
                className="h-full rounded-xl p-5"
                style={
                  {
                    '--spotlight-card-surface': 'rgba(16, 35, 44, 0.88)',
                    '--spotlight-card-border': 'rgba(56, 189, 248, 0.16)',
                  } as React.CSSProperties
                }
              >
                <span className="rounded bg-[#00D9B5]/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#00D9B5] uppercase">
                  {guide.tag}
                </span>
                <h4 className="mt-3 font-display text-base font-bold text-[#F1F5F9]">
                  {guide.title}
                </h4>
                <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">
                  {guide.summary}
                </p>
                <ul className="mt-3 space-y-1.5 text-xs text-[#CBD5E1]">
                  {guide.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00D9B5]" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </SpotlightCard>
            </AnimatedContent>
          ))}
        </div>
      </div>

      {/* Interactive Pledge Tracker & Quiz */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Pledge System */}
        <div className="rounded-xl border border-white/10 bg-[#10232C]/90 p-5 lg:col-span-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div>
              <h3 className="font-display text-base font-bold text-[#F1F5F9]">
                Personal River Conservation Pledge
              </h3>
              <p className="text-xs text-[#94A3B8]">
                Commitments saved locally in your browser
              </p>
            </div>
            <span className="font-mono text-sm font-bold text-[#00D9B5]">
              {completedPledgesCount}/{pledges.length} Active
            </span>
          </div>

          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#050D12]">
            <div
              className="h-full bg-[#00D9B5] transition-all duration-500"
              style={{
                width: `${(completedPledgesCount / pledges.length) * 100}%`,
              }}
            />
          </div>

          <div className="mt-4 space-y-2.5">
            {pledges.map((pledge) => (
              <label
                key={pledge.id}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition ${
                  pledge.completed
                    ? 'border-[#00D9B5]/40 bg-[#00D9B5]/10'
                    : 'border-white/10 bg-[#050D12]/50 hover:border-white/25'
                }`}
              >
                <input
                  type="checkbox"
                  checked={pledge.completed}
                  onChange={() => togglePledge(pledge.id)}
                  className="mt-1 h-4 w-4 accent-[#00D9B5]"
                />
                <div>
                  <div className="text-xs font-semibold text-[#F1F5F9]">
                    {pledge.title}
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#94A3B8]">
                    {pledge.description}
                  </p>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Interactive Environmental Awareness Quiz */}
        <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#10232C]/90 p-5 lg:col-span-6">
          <div>
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-[#F59E0B]" />
                <h3 className="font-display text-base font-bold text-[#F1F5F9]">
                  Watershed Science Quick Quiz
                </h3>
              </div>
              {!quizDone && (
                <span className="font-mono text-xs text-[#94A3B8]">
                  Question {quizIndex + 1} / {CONSERVATION_QUIZ.length}
                </span>
              )}
            </div>

            {quizDone ? (
              <div className="py-10 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#00D9B5]/40 bg-[#00D9B5]/15 text-[#00D9B5]">
                  <Award className="h-7 w-7" />
                </div>
                <h4 className="mt-4 font-display text-xl font-bold text-[#F1F5F9]">
                  Score: {quizScore} / {CONSERVATION_QUIZ.length}
                </h4>
                <p className="mt-2 text-xs text-[#94A3B8]">
                  {quizScore === CONSERVATION_QUIZ.length
                    ? 'Excellent watershed literacy! Share these principles during campus or ghat awareness drives.'
                    : 'Great effort! Review the conservation guides to master dissolved oxygen and drain interception.'}
                </p>
                <button
                  type="button"
                  onClick={handleRestartQuiz}
                  className="mt-6 rounded-lg bg-[#00D9B5] px-5 py-2 text-xs font-semibold text-[#050D12]"
                >
                  Retake Quiz
                </button>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                <p className="text-sm font-medium text-[#F1F5F9]">
                  {currentQuestion.question}
                </p>
                <div className="space-y-2">
                  {currentQuestion.options.map((opt, idx) => {
                    const isSelected = selectedOption === idx;
                    const isCorrect = idx === currentQuestion.correctIndex;
                    let cls =
                      'border-white/10 bg-[#050D12]/60 text-[#CBD5E1] hover:border-white/25';
                    if (selectedOption !== null) {
                      if (isCorrect) {
                        cls =
                          'border-[#22C55E]/60 bg-[#22C55E]/15 text-[#F1F5F9]';
                      } else if (isSelected) {
                        cls =
                          'border-[#EF4444]/60 bg-[#EF4444]/15 text-[#F1F5F9]';
                      }
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleAnswerOption(idx)}
                        className={`w-full rounded-lg border px-3.5 py-2.5 text-left text-xs transition ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {selectedOption !== null && (
                  <div className="rounded-lg border border-[#38BDF8]/30 bg-[#38BDF8]/10 p-3 text-xs text-[#CBD5E1]">
                    {currentQuestion.explanation}
                  </div>
                )}
              </div>
            )}
          </div>

          {!quizDone && selectedOption !== null && (
            <button
              type="button"
              onClick={handleNextQuestion}
              className="mt-5 w-full rounded-lg bg-[#00D9B5] py-2.5 text-xs font-semibold text-[#050D12]"
            >
              {quizIndex + 1 < CONSERVATION_QUIZ.length
                ? 'Next Question →'
                : 'View Quiz Result'}
            </button>
          )}
        </div>
      </div>

      {/* Community Cleanup Activity Planner */}
      <div className="rounded-xl border border-white/10 bg-[#10232C]/90 p-5">
        <div className="mb-4 flex items-center gap-2">
          <Users className="h-4 w-4 text-[#00D9B5]" />
          <h3 className="font-display text-base font-bold text-[#F1F5F9]">
            Community &amp; Student Cleanup Activity Planner
          </h3>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleAddCleanup}
            className="space-y-3 rounded-xl border border-white/10 bg-[#050D12]/60 p-4 lg:col-span-5"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="cln-ghat"
                  className="mb-1 block text-[11px] text-[#94A3B8]"
                >
                  Target Ghat
                </label>
                <select
                  id="cln-ghat"
                  value={ghat}
                  onChange={(e) => setGhat(e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-[#0B1921] px-3 py-2 text-xs text-[#F1F5F9]"
                >
                  {[
                    'Gwarighat',
                    'Tilwara Ghat',
                    'Bhedaghat',
                    'Lamheta Ghat',
                    'Jilhari Ghat',
                    'Bargi Dam',
                  ].map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="cln-date"
                  className="mb-1 block text-[11px] text-[#94A3B8]"
                >
                  Planned Date
                </label>
                <input
                  id="cln-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-[#0B1921] px-3 py-2 text-xs text-[#F1F5F9]"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label
                  htmlFor="cln-group"
                  className="mb-1 block text-[11px] text-[#94A3B8]"
                >
                  Student / Citizen Group Name *
                </label>
                <input
                  id="cln-group"
                  type="text"
                  required
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="e.g., Science Club Jabalpur"
                  className="w-full rounded-lg border border-white/15 bg-[#0B1921] px-3 py-2 text-xs text-[#F1F5F9]"
                />
              </div>
              <div>
                <label
                  htmlFor="cln-vol"
                  className="mb-1 block text-[11px] text-[#94A3B8]"
                >
                  Volunteers
                </label>
                <input
                  id="cln-vol"
                  type="number"
                  min={1}
                  max={500}
                  value={volunteers}
                  onChange={(e) => setVolunteers(Number(e.target.value))}
                  className="w-full rounded-lg border border-white/15 bg-[#0B1921] px-3 py-2 text-xs text-[#F1F5F9]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="cln-focus"
                className="mb-1 block text-[11px] text-[#94A3B8]"
              >
                Activity Focus
              </label>
              <input
                id="cln-focus"
                type="text"
                value={focus}
                onChange={(e) => setFocus(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-[#0B1921] px-3 py-2 text-xs text-[#F1F5F9]"
              />
            </div>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#00D9B5] px-4 py-2.5 text-xs font-semibold text-[#050D12]"
            >
              <Plus className="h-3.5 w-3.5" />
              Schedule Community Cleanup (Local Demo)
            </button>
          </form>

          <div className="space-y-2.5 lg:col-span-7">
            {cleanups.map((ev) => (
              <div
                key={ev.id}
                className="flex flex-col justify-between gap-2 rounded-xl border border-white/10 bg-[#050D12]/50 p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display text-sm font-semibold text-[#F1F5F9]">
                      {ev.groupName}
                    </span>
                    <span className="rounded bg-[#38BDF8]/15 px-2 py-0.5 font-mono text-[10px] text-[#38BDF8]">
                      {ev.ghat}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#94A3B8]">{ev.focus}</p>
                </div>
                <div className="flex items-center gap-4 font-mono text-xs text-[#CBD5E1]">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-[#00D9B5]" />
                    {ev.date}
                  </span>
                  <span>{ev.volunteers} vols</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

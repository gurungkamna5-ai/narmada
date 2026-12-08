import { useState } from 'react';
import { Bot, Info, Send, Sparkles, User } from 'lucide-react';
import { askNarmadaAI } from '@/services/aiService';
import type {
  CitizenReport,
  HotspotAssessment,
  WaterQualityReading,
} from '@/types';

interface NarmadaAIPageProps {
  readings: WaterQualityReading[];
  reports: CitizenReport[];
  hotspots: HotspotAssessment[];
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  source?: string;
  disclaimer?: string;
  timestamp: string;
}

const SUGGESTED_PROMPTS = [
  'What is the current health of the river in this demo?',
  'Why is dissolved oxygen important?',
  'How does untreated sewage affect aquatic life?',
  'Which monitoring location has the highest simulated risk?',
  'How can students help conserve the Narmada?',
];

export function NarmadaAIPage({
  readings,
  reports,
  hotspots,
}: NarmadaAIPageProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome-ai',
      role: 'assistant',
      text: 'Welcome to **Narmada AI**. I synthesize live demonstration metrics from the 6 Jabalpur nodes alongside curated environmental science guides. Ask a question below or pick a prompt to explore water quality, pollution impacts, or citizen conservation actions.',
      source: 'local-knowledge-engine',
      disclaimer:
        'AI-assisted educational responses are clearly separated from measured environmental records.',
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const sendPrompt = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await askNarmadaAI(trimmed, {
        readings,
        reports,
        hotspots,
      });
      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        text: response.text,
        source: response.source,
        disclaimer: response.disclaimer,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendPrompt(input);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      {/* Header Banner */}
      <div className="rounded-xl border border-[#00D9B5]/25 bg-[#0B1921]/85 p-5 backdrop-blur-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#00D9B5]/40 bg-[#00D9B5]/15 text-[#00D9B5]">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#F1F5F9]">
                Narmada AI — Environmental Intelligence Assistant
              </h2>
              <p className="text-xs text-[#94A3B8]">
                Context-aware environmental education grounded in live
                demonstration telemetry
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-3 py-1 font-mono text-[11px] text-[#38BDF8]">
            <Sparkles className="h-3 w-3" />
            {import.meta.env.VITE_AI_ENDPOINT
              ? 'Server Gemini Endpoint Connected'
              : 'Offline Knowledge Engine Active'}
          </span>
        </div>
      </div>

      {/* Suggested Prompts */}
      <div className="flex flex-wrap gap-2">
        {SUGGESTED_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => void sendPrompt(prompt)}
            className="rounded-full border border-white/15 bg-[#10232C]/85 px-3.5 py-1.5 text-xs text-[#CBD5E1] transition hover:border-[#00D9B5]/50 hover:bg-[#00D9B5]/10 hover:text-[#F1F5F9]"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Chat Stream */}
      <div className="flex h-[500px] flex-col rounded-2xl border border-white/10 bg-[#0B1921]/85 backdrop-blur-xl">
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {msg.role === 'assistant' && (
                <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#00D9B5]/35 bg-[#00D9B5]/10 text-[#00D9B5]">
                  <Bot className="h-4 w-4" />
                </div>
              )}

              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-[#00D9B5] font-medium text-[#050D12]'
                    : 'border border-white/10 bg-[#10232C]/95 text-[#F1F5F9]'
                }`}
              >
                <div className="whitespace-pre-line">{renderFormattedText(msg.text)}</div>

                {msg.role === 'assistant' && msg.disclaimer && (
                  <div className="mt-3 flex items-start gap-1.5 border-t border-white/10 pt-2 text-[11px] text-[#94A3B8]">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#38BDF8]" />
                    <span>{msg.disclaimer}</span>
                  </div>
                )}
              </div>

              {msg.role === 'user' && (
                <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-[#10232C] text-[#38BDF8]">
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
              <Bot className="h-4 w-4 animate-pulse text-[#00D9B5]" />
              <span>Analyzing demonstration telemetry...</span>
            </div>
          )}
        </div>

        {/* Input Form */}
        <form
          onSubmit={handleFormSubmit}
          className="flex items-center gap-2 border-t border-white/10 p-3.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about Dissolved Oxygen, sewage impacts, hotspots, or student conservation..."
            aria-label="Ask Narmada AI"
            className="flex-1 rounded-xl border border-white/15 bg-[#050D12]/80 px-4 py-2.5 text-sm text-[#F1F5F9] placeholder:text-[#94A3B8] focus:border-[#00D9B5] focus:outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#00D9B5] px-4 py-2.5 text-sm font-semibold text-[#050D12] transition hover:bg-[#0af0ca] disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
}

/** Lightweight safe bold/bullet formatter without dangerouslySetInnerHTML */
function renderFormattedText(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-[#00D9B5]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

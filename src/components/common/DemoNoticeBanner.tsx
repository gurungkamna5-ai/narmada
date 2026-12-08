import { Info } from 'lucide-react';

interface DemoNoticeBannerProps {
  text: string;
  compact?: boolean;
}

export function DemoNoticeBanner({ text, compact = false }: DemoNoticeBannerProps) {
  return (
    <div
      role="status"
      className={`flex items-start gap-2.5 rounded-lg border border-[#38BDF8]/25 bg-[#0B1921]/85 backdrop-blur-md ${
        compact ? 'px-3 py-2 text-xs' : 'px-4 py-2.5 text-xs sm:text-sm'
      } text-[#94A3B8]`}
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" />
      <span>
        <strong className="font-medium text-[#F1F5F9]">Demo Telemetry:</strong>{' '}
        {text}
      </span>
    </div>
  );
}

import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  resetKey: string;
  onResetRoute?: () => void;
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class PageErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected rendering issue occurred.',
    };
  }

  componentDidUpdate(prevProps: Props) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false, message: '' });
    }
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Handled gracefully in fallback UI
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-xl border border-[#EF4444]/35 bg-[#0B1921] p-6 text-center">
          <AlertTriangle className="mx-auto h-8 w-8 text-[#EF4444]" />
          <h2 className="mt-3 font-display text-lg font-bold text-[#F1F5F9]">
            Unable to render this view
          </h2>
          <p className="mt-1 text-xs text-[#94A3B8]">{this.state.message}</p>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false, message: '' });
              this.props.onResetRoute?.();
            }}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#00D9B5] px-4 py-2 text-xs font-semibold text-[#050D12]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reload View
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

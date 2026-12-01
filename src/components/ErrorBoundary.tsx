import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let displayMessage = 'An unexpected error occurred while loading the archive.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed.error) {
        displayMessage = parsed.error.includes('permission')
          ? 'Access to this archive record requires verified sanctuary approval.'
          : parsed.error;
      }
    } catch {
      if (error.message) {
        displayMessage = error.message;
      }
    }
    return { hasError: true, message: displayMessage };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#110A18] text-[#F7F1EB] flex items-center justify-center px-6">
          <div className="max-w-lg w-full bg-[#1A1024] border border-[#F7F1EB]/12 rounded-2xl p-8 text-center">
            <p className="text-xs tracking-[0.22em] uppercase text-[#E6C79C] mb-3">
              Archive Notice
            </p>
            <h1 className="font-display text-3xl text-[#F7F1EB] mb-3">
              A Momentary Pause
            </h1>
            <p className="text-sm text-[#C4B7CE] leading-relaxed mb-6">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 text-sm font-medium rounded-lg bg-[#E6C79C] text-[#110A18] hover:bg-[#F2B8C6] transition-colors cursor-pointer"
            >
              Go Back Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

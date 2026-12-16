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
    return {
      hasError: true,
      message: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF7F2] text-[#1F181A] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E5DDD0] rounded-xl p-6 space-y-4">
            <h1 className="font-editorial text-2xl font-semibold text-[#6B1D2F]">
              Studio Recovery Notice
            </h1>
            <p className="text-sm text-[#5B4E51] leading-relaxed">
              CareerCraft encountered an unexpected error: {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              className="px-4 py-2 text-xs font-semibold text-[#FAF7F2] bg-[#6B1D2F] hover:bg-[#4A111F] rounded-lg cursor-pointer"
            >
              Return to CareerCraft
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

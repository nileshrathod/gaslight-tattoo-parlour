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

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Application error boundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#F6F4F0] text-[#141311] dark:bg-[#0A0A0A] dark:text-[#F3F1EC]">
          <div className="max-w-md w-full border border-[#DDD7CC] dark:border-[#242424] bg-white dark:bg-[#121212] p-8">
            <p className="text-xs text-[#6B655B] dark:text-[#9A9388] mb-2">
              Gaslight Tattoo Parlour
            </p>
            <h1 className="font-serif text-3xl mb-3">Something went wrong</h1>
            <p className="text-sm text-[#555047] dark:text-[#ADA69B] mb-6">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 text-sm font-medium bg-[#141311] text-[#F6F4F0] dark:bg-[#F3F1EC] dark:text-[#0A0A0A] hover:opacity-90 transition-opacity"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  {children: React.ReactNode},
  ErrorBoundaryState
> {
  constructor(props: {children: React.ReactNode}) {
    super(props);
    this.state = {hasError: false};
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return {hasError: true};
  }

  componentDidCatch(error: Error) {
    console.error('Application error caught by ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-canvas flex items-center justify-center p-6 font-body text-ink">
          <div className="max-w-md rounded-3xl border border-ink/10 bg-white/85 p-8 text-center">
            <h1 className="font-display text-2xl font-medium text-ink">
              Ndodhi një pengesë e vogël
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-inksoft">
              Ju lutem rifreskoni faqen për të vazhduar. Të dhënat tuaja lokale
              mbeten të ruajtura në pajisje.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 min-h-[44px] rounded-xl bg-sagedeep px-5 py-2.5 text-sm font-semibold text-canvas hover:bg-sagedeep/90 cursor-pointer"
            >
              Rifresko faqen
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

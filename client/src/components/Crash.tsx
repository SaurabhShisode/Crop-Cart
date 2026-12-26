import { Component, type ReactNode } from 'react';

/** When a page breaks, or a new version was published while this one was open, say so instead of showing nothing. */
export default class Crash extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false };
  static getDerivedStateFromError() {
    return { broken: true };
  }
  render() {
    if (!this.state.broken) return this.props.children;
    return (
      <main className="wrap flex min-h-dvh flex-col items-start justify-center gap-4" role="alert">
        <h1 className="title-1">This page broke</h1>
        <p className="max-w-prose text-lg text-muted">Your cart is safe. Loading the page again usually fixes it.</p>
        <div className="flex gap-3">
          <button type="button" className="btn-main" onClick={() => window.location.reload()}>Load it again</button>
          <a href="/" className="btn-soft">Front page</a>
        </div>
      </main>
    );
  }
}

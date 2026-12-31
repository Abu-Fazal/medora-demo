import { Component } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { storageAdapter } from '../../core/storage/storage.adapter';
import Button from './Button';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected interface error' };
  }

  componentDidCatch(error, info) {
    console.error('[Medora ErrorBoundary]', error, info);
  }

  handleResetDemo = () => {
    storageAdapter.resetAll();
    this.setState({ hasError: false, message: '' });
    window.location.href = '/';
  };

  handleRetry = () => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="max-w-medora mx-auto px-4 md:px-6 lg:px-page-x min-h-[70vh] flex items-center justify-center py-16">
        <div className="bg-card-surface border border-border-architectural rounded-lg max-w-[520px] w-full p-8 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded bg-terracotta-tint text-accent-terracotta-strong inline-flex items-center justify-center shrink-0">
              <AlertTriangle size={20} />
            </span>
            <h1 className="font-display text-headline-md text-ink-charcoal">Something went wrong</h1>
          </div>
          <p className="font-body text-body-md text-muted-slate">{this.state.message}</p>
          <div className="flex flex-wrap gap-3 mt-2">
            <Button variant="accent" onClick={this.handleResetDemo}>
              <RotateCcw size={16} />
              <span>Reset Demo State</span>
            </Button>
            <Button variant="secondary" onClick={this.handleRetry}>
              Try Again
            </Button>
          </div>
        </div>
      </div>
    );
  }
}

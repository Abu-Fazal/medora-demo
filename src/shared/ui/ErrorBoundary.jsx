import { Component } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { backupService } from '../../services';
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
    backupService.resetDemoData();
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
      <div
        className="medora-container"
        style={{
          minHeight: '70vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          paddingBlock: 64
        }}
      >
        <div
          className="medora-card"
          style={{
            maxWidth: 520,
            width: '100%',
            padding: 32,
            display: 'flex',
            flexDirection: 'column',
            gap: 16
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span
              style={{
                width: 40,
                height: 40,
                borderRadius: 8,
                background: 'var(--color-terracotta-tint)',
                color: 'var(--color-accent-terracotta-strong)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <AlertTriangle size={20} />
            </span>
            <h1 className="headline-md">Something went wrong</h1>
          </div>
          <p className="body-md" style={{ color: 'var(--color-muted-slate)' }}>
            {this.state.message}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 8 }}>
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

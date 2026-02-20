import React from 'react';
import { FaExclamationTriangle } from 'react-icons/fa';
import Button from './Button';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    this.setState({
      error,
      errorInfo
    });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-bg-page dark:bg-dark-bg-page p-6">
          <div className="max-w-md w-full bg-bg-card dark:bg-dark-bg-card rounded-lg shadow-lg p-8 text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-danger/10 rounded-full flex items-center justify-center">
                <FaExclamationTriangle className="text-danger text-3xl" />
              </div>
            </div>
            
            <h1 className="text-2xl font-bold text-text-primary dark:text-dark-text-primary mb-2">
              Oops! Something went wrong
            </h1>
            
            <p className="text-text-secondary dark:text-dark-text-secondary mb-6">
              We encountered an error while loading this page. Please try again.
            </p>

            {process.env.NODE_ENV === 'development' && this.state.error && (
              <div className="mb-6 p-4 bg-danger/10 rounded-lg text-left">
                <p className="text-sm font-mono text-danger mb-2">
                  {this.state.error.toString()}
                </p>
                {this.state.errorInfo && (
                  <pre className="text-xs text-danger/80 overflow-auto max-h-40">
                    {this.state.errorInfo.componentStack}
                  </pre>
                )}
              </div>
            )}

            <div className="space-y-3">
              <Button
                variant="primary"
                fullWidth
                onClick={() => window.location.reload()}
              >
                Reload Page
              </Button>
              
              <Button
                variant="outline"
                fullWidth
                onClick={() => window.location.href = '/'}
              >
                Go to Dashboard
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

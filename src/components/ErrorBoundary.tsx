import { Component, type ReactNode } from 'react';

interface Props { children: ReactNode; }
interface State { error: Error | null; }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error) {
    if (import.meta.env.DEV) console.error('ErrorBoundary:', error);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50">
          <div className="max-w-lg w-full card text-center">
            <div className="text-5xl mb-4">⚠️</div>
            <h2 className="text-lg font-bold text-primary-900 mb-2">Xatolik yuz berdi</h2>
            <p className="text-sm text-primary-400 mb-4">Sahifani yangilashga harakat qiling</p>
            {import.meta.env.DEV && (
              <pre className="text-left text-xs bg-red-50 text-red-700 p-3 rounded-xl overflow-auto max-h-48 whitespace-pre-wrap">
                {this.state.error.message}
              </pre>
            )}
            <button onClick={() => { this.setState({ error: null }); window.location.href = '/'; }}
              className="btn-primary mt-4">Bosh sahifaga qaytish</button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

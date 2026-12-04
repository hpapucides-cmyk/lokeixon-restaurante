import React from 'react';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error.message || 'Erro inesperado na aplicação.' };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    console.error('Application ErrorBoundary:', error, errorInfo);
  }

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0D0A08] text-[#F7F3EB] flex items-center justify-center p-6">
          <div className="max-w-lg w-full border border-[#2C241E] bg-[#17110E] p-8 rounded-xl">
            <p className="text-xs uppercase tracking-[0.2em] text-[#C99A49] mb-2">
              Lokeixon Restaurante &amp; Bar
            </p>
            <h1 className="font-display text-3xl mb-3">Ocorreu um erro ao carregar a página</h1>
            <p className="text-sm text-[#C8BEB0] mb-6 leading-relaxed">
              {this.state.errorMessage}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#C99A49] text-[#0D0A08] text-sm font-semibold rounded-lg hover:bg-[#D4A95E] transition-colors"
            >
              Recarregar Aplicação
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

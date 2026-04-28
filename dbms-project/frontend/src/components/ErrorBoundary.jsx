import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'Произошла непредвиденная ошибка интерфейса.'
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error('UI error caught by ErrorBoundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
          <div className="w-full max-w-lg rounded-lg border border-slate-200 bg-white p-6">
            <h1 className="text-lg font-semibold text-slate-900">Ошибка интерфейса</h1>
            <p className="mt-2 text-sm text-slate-600">
              Приложение столкнулось с ошибкой и было остановлено для защиты от некорректного состояния.
            </p>
            <p className="mt-3 rounded-md bg-slate-100 p-3 text-sm text-slate-700 break-words">
              {this.state.message}
            </p>
            <button
              className="mt-4 rounded-md bg-slate-800 text-white px-3 py-2 hover:bg-slate-700"
              onClick={() => window.location.reload()}
            >
              Перезагрузить страницу
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

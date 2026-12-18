import { Component } from 'react';

// Shows the real error on screen instead of a blank page.
export default class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    console.error('App crashed:', error, info?.componentStack);
  }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div style={{ padding: 24, fontFamily: 'system-ui', maxWidth: 800 }}>
        <h1>Something broke</h1>
        <p>Copy the text below and send it over.</p>
        <pre style={{ whiteSpace: 'pre-wrap', background: '#fee', padding: 12 }}>
          {String(this.state.error?.stack || this.state.error)}
        </pre>
        <button onClick={() => { localStorage.clear(); location.href = '/'; }}>Clear saved data and reload</button>
      </div>
    );
  }
}

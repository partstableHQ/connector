import { useState, useEffect } from 'react';
import HomeView from './views/HomeView';
import ExchangeMapView from './views/ExchangeMapView';
import UploadStockView from './views/UploadStockView';
import SettingsView from './views/SettingsView';
import { API, type Health } from './api';

type View = 'home' | 'exchange' | 'upload' | 'settings';

export type Theme = 'light' | 'dark';

export default function App() {
  const [view, setView] = useState<View>('home');
  const [health, setHealth] = useState<Health | null>(null);
  const [theme, setTheme] = useState<Theme>(
    () => (localStorage.getItem('pt-theme') as Theme) || 'light',
  );

  useEffect(() => {
    fetch(`${API}/health`)
      .then((r) => r.json())
      .then(setHealth)
      .catch(() => {});
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('pt-theme', theme);
  }, [theme]);

  const tabStyle = (active: boolean) => ({
    padding: '6px 12px',
    borderRadius: 7,
    border: 'none',
    background: active ? '#0055DD' : 'transparent',
    color: active ? '#fff' : 'inherit',
    fontSize: 12.5,
    fontWeight: 600,
    cursor: 'pointer',
  });

  return (
    <>
      <header className="topbar">
        <div className="brand" role="button" tabIndex={0}
          onClick={() => setView('home')}
          onKeyDown={(e) => { if (e.key === 'Enter') setView('home'); }}
          title="PartsTable Connector — home"
        >
          <span className="brand-mark">PT</span>
          <span className="brand-name">
            PartsTable <span className="brand-sub">Connector</span>
          </span>
        </div>
        <nav aria-label="Primary" style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
          <button type="button" style={tabStyle(view === 'home')} onClick={() => setView('home')}>Multi-Part Search</button>
          <button type="button" style={tabStyle(view === 'exchange')} onClick={() => setView('exchange')}>Broker Exchange &amp; Map</button>
          <button type="button" style={tabStyle(view === 'upload')} onClick={() => setView('upload')}>List Your Stock</button>
        </nav>
        <span className="account">{health?.auth?.signed_in ? health.auth.email : ''}</span>
        <span className="vintage">
          {health?.compendium
            ? `reference rev ${health.compendium.vintage.slice(0, 10)} · ${health.compendium.part_count.toLocaleString()} parts`
            : 'live reference'}
        </span>
        <button
          className="theme-toggle"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          title="Toggle light/dark"
        >
          {theme === 'dark' ? '☀' : '☾'}
        </button>
        <button
          className={`gear-btn ${view === 'settings' ? 'active' : ''}`}
          onClick={() => setView(view === 'settings' ? 'home' : 'settings')}
          title="Settings"
          aria-label="Settings"
        >
          ⚙
        </button>
      </header>
      <main className="content">
        {view === 'home' && <HomeView />}
        {view === 'exchange' && <ExchangeMapView />}
        {view === 'upload' && <UploadStockView />}
        {view === 'settings' && (
          <SettingsView health={health} onHealth={setHealth} theme={theme} onTheme={setTheme} />
        )}
      </main>
    </>
  );
}

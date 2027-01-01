import { useState } from 'react';

interface ParsedPart {
  pn: string;
}

const REGION_BANDS = [
  { label: 'Own Warehouse', lead: '1–2 Days', count: 'ERP Sync', color: '#10b981' },
  { label: 'US Domestic Peers', lead: '3–5 Days', count: '8,311 mapped', color: '#3b82f6' },
  { label: 'Global / LatAm / EU', lead: '7–10 Days', count: '1,553 mapped', color: '#f59e0b' },
];

export default function ExchangeMapView({ initialParts }: { initialParts?: string[] }) {
  const [input, setInput] = useState((initialParts ?? []).join('\n'));
  const [results, setResults] = useState<ParsedPart[]>(
    (initialParts ?? []).map((pn) => ({ pn })),
  );

  const runSearch = () => {
    const tokens = input
      .split(/[\n,;\t]+/)
      .map((s) => s.trim().toUpperCase().replace(/[^A-Z0-9-]/g, ''))
      .filter(Boolean);
    const uniq = Array.from(new Set(tokens)).slice(0, 50);
    setResults(uniq.map((pn) => ({ pn })));
  };

  const boardSearchUrl = results.length
    ? `https://partstable.com/board/app?pn=${encodeURIComponent(results.slice(0, 25).map((r) => r.pn).join(','))}`
    : 'https://partstable.com/board/app';

  return (
    <section className="panel" style={{ maxWidth: 1120, margin: '0 auto', padding: 20 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 20 }}>Peer Broker Exchange &amp; Vendor Map</h2>
          <p style={{ margin: '4px 0 0', fontSize: 13, opacity: 0.75 }}>
            Paste multiple part numbers to check peer availability across 9,864 mapped broker locations. Zero fees · 0% deal cut · prices stay private.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <a href={boardSearchUrl} target="_blank" rel="noopener noreferrer"
             style={{ padding: '8px 14px', borderRadius: 8, background: '#0055DD', color: '#fff', textDecoration: 'none', fontSize: 13, fontWeight: 600 }}>
            Open Live Exchange ↗
          </a>
          <a href="https://partstable.com/board/join" target="_blank" rel="noopener noreferrer"
             style={{ padding: '8px 14px', borderRadius: 8, border: '1px solid #cbd5e1', color: 'inherit', textDecoration: 'none', fontSize: 13, fontWeight: 600 }}>
            Join Free
          </a>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
        <div style={{ border: '1px solid rgba(148,163,184,0.35)', borderRadius: 12, padding: 14 }}>
          <label htmlFor="ex-multi-pn" style={{ display: 'block', fontSize: 12, fontWeight: 700, letterSpacing: '0.04em', marginBottom: 6 }}>
            MULTI-PART PASTE SEARCH (ONE PN PER LINE)
          </label>
          <textarea
            id="ex-multi-pn"
            rows={7}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={'9TMRF\n652565-B21\n95Y4812\nST9500620NS'}
            style={{ width: '100%', boxSizing: 'border-box', borderRadius: 8, border: '1px solid rgba(148,163,184,0.45)', padding: 10, fontFamily: "'JetBrains Mono', monospace", fontSize: 13 }}
          />
          <div style={{ marginTop: 10, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <button type="button" onClick={runSearch}
              style={{ padding: '8px 14px', borderRadius: 8, border: 'none', background: '#0055DD', color: '#fff', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>
              Prepare Exchange Query
            </button>
            {results.length > 0 && (
              <span style={{ fontSize: 12, opacity: 0.75 }}>{results.length} unique part(s) ready</span>
            )}
          </div>
          {results.length > 0 && (
            <div style={{ marginTop: 12, maxHeight: 160, overflowY: 'auto', borderTop: '1px solid rgba(148,163,184,0.25)', paddingTop: 8 }}>
              {results.map((r) => (
                <div key={r.pn} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0', fontSize: 12.5 }}>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 600 }}>{r.pn}</span>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <a href={`https://partstable.com/parts/${encodeURIComponent(r.pn)}`} target="_blank" rel="noopener noreferrer" style={{ color: '#2563eb' }}>TDS ↗</a>
                    <a href={`https://partstable.com/board/app?pn=${encodeURIComponent(r.pn)}`} target="_blank" rel="noopener noreferrer" style={{ color: '#059669' }}>Peers ↗</a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ border: '1px solid rgba(148,163,184,0.35)', borderRadius: 12, padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700 }}>
            <span>GEOGRAPHIC VENDOR COVERAGE MAP</span>
            <span style={{ opacity: 0.7 }}>9,864 mapped locations</span>
          </div>
          <svg viewBox="0 0 640 260" role="img" aria-label="Geographic peer broker network coverage map"
               style={{ width: '100%', height: 'auto', borderRadius: 10, background: 'linear-gradient(180deg,#081020 0%,#0c172b 100%)' }}>
            <g stroke="rgba(148,163,184,0.1)" strokeWidth="1">
              <line x1="0" y1="65" x2="640" y2="65" />
              <line x1="0" y1="130" x2="640" y2="130" />
              <line x1="0" y1="195" x2="640" y2="195" />
              <line x1="160" y1="0" x2="160" y2="260" />
              <line x1="320" y1="0" x2="320" y2="260" />
              <line x1="480" y1="0" x2="480" y2="260" />
            </g>
            <g fill="rgba(51,65,85,0.5)" stroke="rgba(148,163,184,0.25)" strokeWidth="1">
              <path d="M55 54 L182 44 L215 88 L175 130 L138 140 L110 116 L65 98 Z" />
              <path d="M150 150 L205 157 L222 202 L188 242 L165 227 L154 185 Z" />
              <path d="M292 48 L390 44 L412 84 L372 104 L302 98 Z" />
              <path d="M300 112 L385 114 L405 172 L360 220 L318 198 L295 148 Z" />
              <path d="M415 50 L568 54 L585 124 L525 144 L430 128 Z" />
              <path d="M500 178 L575 182 L582 220 L515 224 Z" />
            </g>
            <g fill="none" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.75">
              <path d="M158 108 Q255 42 344 78" stroke="#60a5fa" />
              <path d="M158 108 Q145 170 184 224" stroke="#34d399" />
              <path d="M158 108 Q340 20 496 104" stroke="#fbbf24" />
            </g>
            <circle cx="158" cy="108" r="6" fill="#3b82f6" stroke="#eff6ff" strokeWidth="2" />
            <circle cx="344" cy="78" r="5" fill="#8b5cf6" stroke="#f5f3ff" strokeWidth="1.5" />
            <circle cx="184" cy="224" r="5" fill="#10b981" stroke="#ecfdf5" strokeWidth="1.5" />
            <circle cx="496" cy="104" r="4.5" fill="#f59e0b" stroke="#fffbeb" strokeWidth="1.5" />
            <g fontFamily="ui-monospace, monospace" fontSize="11" fill="#e2e8f0">
              <text x="64" y="124" fontWeight="700" fill="#93c5fd">US · 8,311 mapped</text>
              <text x="312" y="38" fontWeight="700" fill="#c4b5fd">EU / UK</text>
              <text x="200" y="228" fontWeight="700" fill="#6ee7b7">LatAm / Local</text>
              <text x="454" y="160" fontWeight="700" fill="#fcd34d">Global · 1,553 intl</text>
            </g>
          </svg>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {REGION_BANDS.map((b) => (
              <div key={b.label} style={{ border: `1px solid ${b.color}`, borderRadius: 8, padding: '8px 10px', textAlign: 'center' }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: b.color }}>{b.lead}</div>
                <div style={{ fontSize: 11, fontWeight: 600 }}>{b.label}</div>
                <div style={{ fontSize: 10, opacity: 0.7 }}>{b.count}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

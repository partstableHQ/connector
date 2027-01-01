import { useState } from 'react';

interface StockRow {
  pn: string;
  qty: string;
  condition: string;
  price: string;
  description: string;
}

function parseCsvLine(line: string): string[] {
  const delim = line.includes('\t') ? '\t' : line.includes(';') ? ';' : ',';
  return line.split(delim).map((c) => c.trim().replace(/^"|"$/g, ''));
}

export default function UploadStockView() {
  const [shareEnabled, setShareEnabled] = useState(true);
  const [rows, setRows] = useState<StockRow[]>([]);
  const [fileName, setFileName] = useState('');
  const [status, setStatus] = useState('');

  const ingestText = (text: string, name: string) => {
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (!lines.length) { setStatus('No rows found.'); return; }
    const header = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
    const idx = (keys: string[]) => header.findIndex((h) => keys.some((k) => h.includes(k)));
    const iPn = idx(['pn', 'part', 'mpn', 'sku']);
    const hasHeader = iPn >= 0;
    const pIdx = hasHeader ? iPn : 0;
    const qIdx = hasHeader ? idx(['qty', 'quant', 'stock', 'count']) : 1;
    const cIdx = hasHeader ? idx(['cond', 'grade']) : 2;
    const prIdx = hasHeader ? idx(['price', 'cost', 'usd']) : 3;
    const dIdx = hasHeader ? idx(['desc', 'title', 'name']) : 4;
    const body = hasHeader ? lines.slice(1) : lines;
    const parsed: StockRow[] = body.slice(0, 5000).map((line) => {
      const cols = parseCsvLine(line);
      return {
        pn: (cols[pIdx] ?? '').trim().toUpperCase(),
        qty: (qIdx >= 0 ? cols[qIdx] : '') || '1',
        condition: (cIdx >= 0 ? cols[cIdx] : '') || '',
        price: (prIdx >= 0 ? cols[prIdx] : '') || '',
        description: (dIdx >= 0 ? cols[dIdx] : '') || '',
      };
    }).filter((r) => r.pn.length > 0);
    setRows(parsed);
    setFileName(name);
    setStatus(`Previewed ${parsed.length} stock row(s) from ${name}.`);
  };

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => ingestText(String(reader.result ?? ''), f.name);
    reader.readAsText(f);
  };

  const exportBoardCsv = () => {
    if (!rows.length) return;
    const esc = (v: string) => `"${(v ?? '').replace(/"/g, '""')}"`;
    const out = ['pn,qty,condition,price,description']
      .concat(rows.map((r) => [r.pn, r.qty, r.condition, r.price, r.description].map(esc).join(',')))
      .join('\n');
    const blob = new Blob([out], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'partstable-board-inventory.csv';
    a.click();
    URL.revokeObjectURL(url);
    setStatus(`Exported ${rows.length} row(s) as partstable-board-inventory.csv — upload at partstable.com/board/upload.`);
  };

  return (
    <section className="panel" style={{ maxWidth: 960, margin: '0 auto', padding: 20 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 20 }}>List Your Stock on the Free Peer Broker Exchange</h2>
          <p style={{ margin: '4px 0 0', fontSize: 13, opacity: 0.75 }}>
            Drop any CSV or TSV inventory export. Prices stay private, listings auto-expire after 5 days, and you hold the ON/OFF switch.
          </p>
        </div>
        <a href="https://partstable.com/board/upload" target="_blank" rel="noopener noreferrer"
           style={{ padding: '8px 14px', borderRadius: 8, background: '#059669', color: '#fff', textDecoration: 'none', fontSize: 13, fontWeight: 600 }}>
          Upload Directly on Web ↗
        </a>
      </div>

      <div style={{ border: '1px solid rgba(148,163,184,0.35)', borderRadius: 12, padding: 16, marginBottom: 16 }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, fontWeight: 600, marginBottom: 12, cursor: 'pointer' }}>
          <input type="checkbox" checked={shareEnabled} onChange={(e) => setShareEnabled(e.target.checked)} />
          Peer Broadcast: {shareEnabled ? 'ON (quantities visible to approved peers, prices private)' : 'OFF (local preview only)'}
        </label>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <input type="file" accept=".csv,.tsv,.txt" onChange={onFile} />
          {rows.length > 0 && (
            <button type="button" onClick={exportBoardCsv}
              style={{ padding: '8px 14px', borderRadius: 8, border: 'none', background: '#0055DD', color: '#fff', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>
              Export Exchange-Ready CSV ({rows.length})
            </button>
          )}
        </div>
        {status && <p style={{ margin: '10px 0 0', fontSize: 12.5, opacity: 0.85 }}>{status}</p>}
      </div>

      {rows.length > 0 && (
        <div style={{ border: '1px solid rgba(148,163,184,0.35)', borderRadius: 12, overflowX: 'auto' }}>
          <div style={{ padding: '8px 12px', fontSize: 12, fontWeight: 700, borderBottom: '1px solid rgba(148,163,184,0.25)' }}>
            Preview ({fileName}) — showing first {Math.min(rows.length, 25)} of {rows.length} rows
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5 }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '1px solid rgba(148,163,184,0.25)' }}>
                <th style={{ padding: '8px 10px' }}>Part Number</th>
                <th style={{ padding: '8px 10px' }}>Qty</th>
                <th style={{ padding: '8px 10px' }}>Condition</th>
                <th style={{ padding: '8px 10px' }}>Description</th>
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, 25).map((r, i) => (
                <tr key={`${r.pn}-${i}`} style={{ borderBottom: '1px solid rgba(148,163,184,0.15)' }}>
                  <td style={{ padding: '6px 10px', fontFamily: "'JetBrains Mono', monospace", fontWeight: 600 }}>{r.pn}</td>
                  <td style={{ padding: '6px 10px' }}>{r.qty}</td>
                  <td style={{ padding: '6px 10px' }}>{r.condition || '—'}</td>
                  <td style={{ padding: '6px 10px' }}>{r.description || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

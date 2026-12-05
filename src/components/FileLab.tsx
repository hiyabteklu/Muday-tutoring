// TEMPORARY test page for Supabase connection and file upload/serving. Open with ?lab=files.
// No login: the private preview code is sent in x-client-info and checked by storage policies.
import { useState, type ChangeEvent, type CSSProperties } from 'react';

const URL_BASE = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;
const BUCKET = 'test-files';
const STORE = 'muday.testcode';

const button: CSSProperties = { padding: '10px 16px', borderRadius: 999, border: 0, background: '#059669', color: '#fff', fontWeight: 600 };

function saved() {
  try {
    return localStorage.getItem(STORE) || '';
  } catch {
    return '';
  }
}

export default function FileLab() {
  const [code, setCode] = useState(saved);
  const [files, setFiles] = useState<string[]>([]);
  const [link, setLink] = useState<{ name: string; url: string } | null>(null);
  const [log, setLog] = useState('Enter the preview code, then tap Connect.');
  const [busy, setBusy] = useState(false);

  async function api(path: string, init: RequestInit = {}) {
    if (!URL_BASE || !KEY) throw new Error('Supabase settings are missing in this build.');
    const res = await fetch(`${URL_BASE}${path}`, {
      ...init,
      headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'x-client-info': code.trim(), ...(init.headers || {}) },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`${res.status}: ${data.message || data.error || 'Request failed'}`);
    return data;
  }

  async function run(task: () => Promise<string>) {
    setBusy(true);
    setLog('Working...');
    try {
      setLog(await task());
    } catch (error) {
      setLog(`Failed. ${(error as Error).message}`);
    } finally {
      setBusy(false);
    }
  }

  const json = (body: unknown): RequestInit => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

  async function refresh() {
    const list: { name: string }[] = await api(
      `/storage/v1/object/list/${BUCKET}`,
      json({ prefix: '', limit: 100, sortBy: { column: 'created_at', order: 'desc' } })
    );
    setFiles(list.map((f) => f.name));
    return list.length;
  }

  const connect = () =>
    run(async () => {
      try {
        localStorage.setItem(STORE, code.trim());
      } catch {
        // ignore
      }
      const levels: unknown[] = await api('/rest/v1/levels?select=id');
      const count = await refresh();
      return `Database OK (${levels.length} levels). Files listed: ${count}. A wrong code also shows 0 files.`;
    });

  const upload = (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    run(async () => {
      const name = `${Date.now()}-${file.name.replace(/[^A-Za-z0-9._-]/g, '_')}`;
      await api(`/storage/v1/object/${BUCKET}/${name}`, { method: 'POST', headers: { 'Content-Type': file.type }, body: file });
      await refresh();
      return `Uploaded ${file.name}`;
    }).finally(() => {
      input.value = '';
    });
  };

  const open = (name: string) =>
    run(async () => {
      const data = await api(`/storage/v1/object/sign/${BUCKET}/${name}`, json({ expiresIn: 300 }));
      setLink({ name, url: `${URL_BASE}/storage/v1${data.signedURL}` });
      return 'Temporary link ready (works for 5 minutes).';
    });

  const remove = (name: string) =>
    run(async () => {
      await api(`/storage/v1/object/${BUCKET}/${name}`, { method: 'DELETE' });
      setLink(null);
      await refresh();
      return 'Deleted.';
    });

  return (
    <main style={{ minHeight: '100dvh', background: '#0f172a', color: '#f8fafc', padding: 16, display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 560, margin: '0 auto' }}>
      <h1 style={{ fontSize: 22, fontWeight: 700 }}>File test</h1>
      <p style={{ opacity: 0.75 }}>Dummy files only. JPG, PNG, WebP or PDF, up to 5 MB.</p>
      <input type="password" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Preview code" style={{ padding: 12, borderRadius: 12, border: 0, color: '#0f172a', background: '#fff' }} />
      <button style={button} disabled={busy || !code.trim()} onClick={connect}>Connect</button>
      <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" disabled={busy || !code.trim()} onChange={upload} />
      <p role="status">{log}</p>
      {link && (
        <a href={link.url} target="_blank" rel="noreferrer" style={{ color: '#6ee7b7', textDecoration: 'underline', wordBreak: 'break-all' }}>
          Tap to view {link.name}
        </a>
      )}
      {files.map((name) => (
        <div key={name} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ flex: 1, wordBreak: 'break-all' }}>{name}</span>
          <button style={button} disabled={busy} onClick={() => open(name)}>Open</button>
          <button style={{ ...button, background: '#be123c' }} disabled={busy} onClick={() => remove(name)}>Delete</button>
        </div>
      ))}
    </main>
  );
}

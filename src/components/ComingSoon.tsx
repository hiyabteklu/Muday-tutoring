// Temporary curtain shown while the site is unfinished.
// This hides the UI from casual visitors. It is NOT security: data stays protected by Supabase RLS.
// To launch: render the app directly in main.tsx and restore the index.html meta tags.

const FLAG = 'muday.preview';
// SHA-256 of the private preview code. The code itself is not stored in the repo.
const CODE_HASH = '276ee7f1fd2373c67256a26e42dae8cdeee1ba9982b485d3a84f7dc4fad05459';

async function sha256(text: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** True when this browser may see the unfinished site. Handles ?preview=CODE and ?preview=off. */
export async function hasPreviewAccess(): Promise<boolean> {
  const url = new URL(window.location.href);
  const code = url.searchParams.get('preview');
  let allowed = false;
  try {
    allowed = localStorage.getItem(FLAG) === CODE_HASH;
  } catch {
    // storage unavailable: the preview link works until reload
  }
  if (code === null) return allowed;

  allowed = (await sha256(code)) === CODE_HASH;
  try {
    if (allowed) localStorage.setItem(FLAG, CODE_HASH);
    else localStorage.removeItem(FLAG);
  } catch {
    // ignore
  }
  url.searchParams.delete('preview');
  window.history.replaceState(null, '', url.pathname + url.search + url.hash);
  return allowed;
}

export default function ComingSoon() {
  return (
    <main
      style={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        padding: 24,
        textAlign: 'center',
        background: '#0f172a',
        color: '#f8fafc',
        fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
      }}
    >
      <h1 style={{ fontSize: 32, fontWeight: 700, margin: 0 }}>Under development</h1>
      <p style={{ margin: 0, opacity: 0.75, maxWidth: 320 }}>Something is on the way. Please check back later.</p>
    </main>
  );
}

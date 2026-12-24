import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Recover cleanly if a stale tab requests an outdated Vite chunk after a rebuild
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  try {
    const key = 'uikit_vite_preload_reload_ts';
    const lastTs = Number(window.sessionStorage.getItem(key) || '0');
    if (Date.now() - lastTs > 15_000) {
      window.sessionStorage.setItem(key, String(Date.now()));
      window.location.reload();
    }
  } catch {
    // Ignore storage errors
  }
});

createRoot(document.getElementById('root')!).render(<App />);

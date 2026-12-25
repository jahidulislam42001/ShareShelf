import { StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { createAppRouter } from './app/router';
import './styles/index.css';

// After an update, an open page can ask for a file that is gone. Reloading once gets the new version.
window.addEventListener('vite:preloadError', (event) => {
  const last = Number(sessionStorage.getItem('reloaded-at') ?? 0);
  if (Date.now() - last < 10_000) return;
  event.preventDefault();
  sessionStorage.setItem('reloaded-at', String(Date.now()));
  window.location.reload();
});

async function start() {
  const router = createAppRouter();
  let tools: ReactNode = null;
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    // Tested against the raw variable so that builds with mocks off leave this code out entirely.
    const [{ installMocks }, { DemoPanel }] = await Promise.all([import('./mocks'), import('./mocks/DemoPanel')]);
    installMocks({ persistent: true });
    tools = <DemoPanel navigate={(path) => void router.navigate(path)} />;
  }
  const root = document.getElementById('root');
  if (root) createRoot(root).render(<StrictMode><App router={router}>{tools}</App></StrictMode>);
}
void start();

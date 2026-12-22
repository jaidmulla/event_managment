import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/glass.css';
import './styles/global.css';
import './styles/admin.css';
import App from './App';

// Home refreshes restart the cinematic banner. Links to a section still work on normal navigation.
const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
if (window.location.pathname === '/' && navigation?.type === 'reload') {
  const { history, location } = window;
  if ('scrollRestoration' in history) {
    const previous = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    const restoreDefault = () => window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => { history.scrollRestoration = previous; });
    });
    if (document.readyState === 'complete') restoreDefault();
    else window.addEventListener('load', restoreDefault, { once: true });
  }
  if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
  window.scrollTo({ top: 0, behavior: 'instant' });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

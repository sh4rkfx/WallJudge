// @vitest-environment jsdom
/* Die App in jsdom rendern – mit eigenem Store, damit Tests den Stand vorgeben und die Uhr stellen können. */
import { render, cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';
import { App } from '../../src/walljudge/ui/App.jsx';
import { device } from '../helpers.mjs';

afterEach(() => cleanup());

export function renderApp(state, layout, opts) {
  const d = device(state, opts);
  const r = render(<App store={d.S} layout={layout || 'mobile'} />);
  return Object.assign(d, r);
}

export const texts = (els) => Array.from(els).map(e => e.textContent.trim());

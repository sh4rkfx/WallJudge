import { useSyncExternalStore } from 'react';

/* Breakpoints: unter 768 px Handy, bis 1023 px Tablet hoch, bis 1279 px Tablet quer, darüber Desktop. */
export function layoutFor(width) {
  return width < 768 ? 'mobile' : width < 1024 ? 'tablet-hoch' : width < 1280 ? 'tablet-quer' : 'desktop';
}

const subscribe = (fn) => { window.addEventListener('resize', fn); return () => window.removeEventListener('resize', fn); };

export function useLayout() {
  return useSyncExternalStore(subscribe, () => layoutFor(window.innerWidth), () => 'mobile');
}

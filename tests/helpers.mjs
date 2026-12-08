/* Ein „Gerät“ für Tests: Store mit einsehbarem Speicher und steuerbarer Uhr. */
import { Store } from '../src/walljudge/store.mjs';
import { buildView } from '../src/walljudge/view/index.mjs';
import { memoryStorage } from './fixtures.mjs';

export const T0 = new Date(2026, 11, 8, 10, 0, 0).getTime();

export function device(state, opts) {
  const o = opts || {};
  const clock = { t: o.now === undefined ? T0 : o.now };
  const storage = o.storage || memoryStorage();
  const S = new Store({ storage: storage, now: () => clock.t, random: o.random || (() => 0.123456789) });
  if (state) S.state = Object.assign(S.state, state);
  return { S, clock, storage, v: (layout) => buildView(S, layout || o.layout || 'mobile'), saved: () => JSON.parse(storage.data['walljudge-v1'] || 'null') };
}

/* Alle Werte für die Oberfläche: Anzeigetexte, Stile und Aktionen. Die Komponenten zeigen sie nur an. */
import { context } from './context.mjs';
import { header } from './header.mjs';
import { setup } from './setup.mjs';
import { entry } from './entry.mjs';
import { ranking } from './ranking.mjs';
import { boulderLive } from './boulder-live.mjs';
import { leadPanel } from './lead.mjs';
import { closeView } from './close.mjs';
import { mineView } from './mine.mjs';
import { exchangeView } from './exchange.mjs';

export function buildView(S, layout) {
  const c = context(S, layout);
  const v = Object.assign({}, header(c), setup(c));
  Object.assign(v, ranking(c), entry(c));
  if (v.pIsB && !v.pNa) Object.assign(v, boulderLive(c));
  if (v.pIsL) Object.assign(v, leadPanel(c));
  Object.assign(v, closeView(c));
  Object.assign(v, mineView(c));
  Object.assign(v, exchangeView(c));
  return v;
}

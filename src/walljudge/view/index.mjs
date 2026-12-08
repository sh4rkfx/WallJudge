/* Alle Werte für die Oberfläche: Anzeigetexte, Stile und Aktionen. Die Komponenten zeigen sie nur an. */
import { context } from './context.mjs';
import { header } from './header.mjs';
import { setup } from './setup.mjs';
import { entry } from './entry.mjs';
import { ranking } from './ranking.mjs';

export function buildView(S, layout) {
  const c = context(S, layout);
  const v = Object.assign({}, header(c), setup(c));
  Object.assign(v, ranking(c), entry(c));
  return v;
}

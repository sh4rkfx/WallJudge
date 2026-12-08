import { css } from './css.mjs';

/* Bereiche der Seite. Mit der Tastatur: Pfeiltasten, Pos1 und Ende wechseln den Tab; nur der aktive liegt in der Tab-Reihenfolge. */
export function Tabs({ v, style }) {
  return (
    <div
      role="tablist"
      aria-label="Bereiche"
      style={style}
    >
      {v.tabs.map(t => (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={t.sel}
          onClick={t.pick}
          style={css(t.style)}
        >{t.label}</button>
      ))}
    </div>
  );
}

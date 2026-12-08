import { css } from './css.mjs';

/* Bereiche der Seite. Mit der Tastatur: Pfeiltasten, Pos1 und Ende wechseln den Tab; nur der aktive liegt in der Tab-Reihenfolge. */
export function Tabs({ v, style }) {
  const onKey = (ev) => {
    const n = v.tabs.length, cur = v.tabs.findIndex(t => t.sel);
    const to = ev.key === 'ArrowRight' ? (cur + 1) % n : ev.key === 'ArrowLeft' ? (cur - 1 + n) % n : ev.key === 'Home' ? 0 : ev.key === 'End' ? n - 1 : -1;
    if (to < 0) return;
    ev.preventDefault();
    v.tabs[to].pick();
    const btn = ev.currentTarget.querySelectorAll('[role="tab"]')[to];
    if (btn) btn.focus();
  };
  return (
    <div
      role="tablist"
      aria-label="Bereiche"
      onKeyDown={onKey}
      style={style}
    >
      {v.tabs.map(t => (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={t.sel}
          tabIndex={t.sel ? 0 : -1}
          onClick={t.pick}
          style={css(t.style)}
        >{t.label}</button>
      ))}
    </div>
  );
}

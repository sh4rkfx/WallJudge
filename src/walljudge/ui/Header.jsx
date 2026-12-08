import { css } from './css.mjs';
import { Logo } from './Logo.jsx';
import { Tabs } from './Tabs.jsx';

export function Header({ v }) {
  return (
    <header style={css(v.headerStyle)}>
      <div style={css("display: flex; flex-direction: column; gap: 8px; min-width: 0")}>
        <div style={css("display: flex; align-items: center; gap: 8px 16px; flex-wrap: wrap")}>
          <Logo style={css(v.logoStyle)} />
          <p style={css("margin: 0; font-size: 12px; color: #555555; letter-spacing: 0.02em")}>{/* Bewusst kein next/link: In die Website eingebaut gehört „/“ zu einer anderen App und muss neu geladen werden. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" style={css("color: #4A6B70")}>johannesvollmer.de</a> / walljudge</p>
        </div>
        {v.hasTitle && <h1 style={css(v.h1Style)}>{v.h1Text}</h1>}
        {v.noTitle && <h1 style={css("position: absolute; width: 1px; height: 1px; margin: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap")}>WallJudge</h1>}
        {v.showSubline && <p style={css("margin: 0; font-size: 16px; line-height: 1.55; color: #555555; max-width: 60ch")}>Boulder und Lead live werten – nach den Regeln von World Climbing 2026.</p>}
      </div>
      {v.splitHeaderControls && (
        <div style={css("display: flex; flex-direction: column; align-items: flex-end; gap: 6px")}>
          <span style={css("font: 500 12px 'IBM Plex Mono', monospace; color: #555555")}>{v.compLabel}</span>
          <Tabs v={v} style={css("display: flex; gap: 4px; border-bottom: 1px solid #D0D7E0")} />
        </div>
      )}
    </header>
  );
}

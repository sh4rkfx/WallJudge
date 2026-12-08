'use client';

import { useSyncExternalStore } from 'react';
import { useEffect } from 'react';
import { Store } from '../store.mjs';
import { buildView } from '../view/index.mjs';
import { css } from './css.mjs';
import { useLayout } from './useLayout.mjs';
import { Header } from './Header.jsx';
import { Tabs } from './Tabs.jsx';
import { Setup } from './Setup.jsx';
import { Entry } from './Entry.jsx';
import { Ranking } from './Ranking.jsx';
import { LockSetup } from './LockSetup.jsx';
import { Closing } from './Closing.jsx';
import { LockEntry } from './LockEntry.jsx';
import { Exchange } from './Exchange.jsx';
import { Scanner } from './Scanner.jsx';

let shared = null;
const clientStore = () => shared || (shared = new Store({ storage: window.localStorage }));
const noSubscribe = () => () => {};

/* Der Stand liegt nur im Browser (localStorage). Deshalb erscheint die App erst nach dem Laden im Browser. */
export function App({ store, layout }) {
  const mounted = useSyncExternalStore(noSubscribe, () => true, () => false);
  if (!mounted) return <div className="wj-root" style={css("min-height: 100vh; background: #FFFFFF")}><h1 className="wj-sr">WallJudge</h1></div>;
  return <Loaded store={store || clientStore()} layout={layout} />;
}

function Loaded({ store, layout }) {
  useSyncExternalStore(store.subscribe, store.getRev, store.getRev);
  const auto = useLayout();
  useEffect(() => {
    store.start();
    return () => store.stop();
  }, [store]);
  useEffect(() => {
    /* Link mit Daten: Vorschau zeigen und das Fragment aus der Adresse entfernen */
    if (store.openHash(window.location.hash)) window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }, [store]);
  const v = buildView(store, layout || auto);
  return (
    <div className="wj-root" style={css(v.rootStyle)}>
      <div style={css(v.wrapStyle)}>
        <Header v={v} />
        {v.hasDisc && (
          <div style={css("display: flex; flex-direction: column; gap: 16px")}>
            {v.stackTabs && (
              <>
                {v.showCompLine && <p style={css("margin: 0; font: 500 12px 'IBM Plex Mono', monospace; color: #555555")}>{v.compLabel}</p>}
                <Tabs v={v} style={css("display: flex; border-bottom: 1px solid #D0D7E0; background: #FFFFFF; position: sticky; top: 0; z-index: 1; margin: 0 -16px; padding: 0 8px")} />
              </>
            )}
            {v.showSetup && <Setup v={v} />}
            {v.showLockSetup && <LockSetup v={v} />}
            {v.closing && <Closing v={v} />}
            {v.showX && <Exchange v={v} />}
            {v.showMain && (
              <div style={css(v.mainStyle)}>
                {v.showLockE && <LockEntry v={v} />}
                {v.showE && <Entry v={v} />}
                <div style={css(v.rightStyle)}>
                  {v.showR && <Ranking v={v} />}
                </div>
              </div>
            )} 
          </div>
        )}
        <p aria-live="polite" className="wj-sr">{v.announce}</p>
      </div>
      {v.scan && <Scanner store={store} scan={v.scan} />}
    </div>
  );
}

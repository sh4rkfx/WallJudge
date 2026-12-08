/* Boulder live: Versuche mitzählen, Zeit je Boulder als Countdown. */
import { clock } from '../core/format.mjs';
import { sans, TA } from './context.mjs';

export function boulderLive(ctx) {
  const { S, s, big, sel, sa } = ctx;
  const id = sa.id, k = sel.k, c = sa.b[k];
  const att = Math.max(c.a || 0, c.z, c.t);
  const done = c.t > 0;
  const lb = (dis, primary) => 'min-height: ' + (big ? 64 : 56) + 'px; padding: 0 16px; border-radius: 4px; cursor: pointer; font: 600 16px ' + sans + '; ' + (dis ? 'background: #F5F7FA; color: #7D8C99; border: 1px dashed #B9C3CF' : primary ? 'background: #4A6B70; color: #FFFFFF; border: 0' : 'background: #FFFFFF; color: #22383C; border: 2px solid #22383C') + TA;
  return {
    liveAtt: String(att), liveAttLabel: att === 0 ? 'Noch kein Versuch' : (att === 1 ? 'Versuch' : 'Versuche') + (done ? ' – Top, Boulder abgeschlossen' : c.z ? ' – Zone im ' + c.z + '. Versuch' : ''),
    liveGridStyle: 'display: grid; gap: 8px; grid-template-columns: ' + (big ? 'repeat(3, minmax(0, 1fr))' : '1fr 1fr'),
    liveNewDis: done || !!c.over, liveZoneDis: att === 0 || c.z > 0 || done, liveTopDis: att === 0 || done,
    liveNewStyle: lb(done || !!c.over, true) + (big ? '' : '; grid-column: 1 / -1'), liveZoneStyle: lb(att === 0 || c.z > 0 || done, false), liveTopStyle: lb(att === 0 || done, false),
    liveNew: () => { if (done || c.over) return; S.setCell(id, k, x => ({ a: Math.max(x.a || 0, x.z, x.t) + 1, t0: x.t0 || S.now() })); },
    bStart: () => S.setCell(id, k, x => ({ t0: x.t0 || S.now(), over: false })), bReset: () => S.setCell(id, k, () => ({ t0: 0, over: false })),
    bCanStart: !c.t0 && !done, bCanReset: !!c.t0 && !done, bOver: !!c.over && !done,
    bClock: done ? 'Top' : clock(c.t0 ? Math.max(0, (s.limitB || 300) * 1000 - (S.now() - c.t0)) : (s.limitB || 300) * 1000),
    bClockLabel: done ? 'Boulder abgeschlossen' : c.over ? 'Zeit abgelaufen' : c.t0 ? 'Restzeit' : 'Zeit je Boulder', bClockAria: 'Restzeit am Boulder',
    bClockColor: c.over ? '#8A4B24' : '#22383C', bTimerBox: c.t0 && !c.over && !done ? 'border: 2px solid #22383C; background: #FFFFFF' : 'border: 1px solid #D0D7E0; background: #F5F7FA',
    liveZone: () => { if (att === 0 || c.z || done) return; S.setCell(id, k, () => ({ z: att, a: att })); },
    liveTop: () => { if (att === 0 || done) return; S.setCell(id, k, () => ({ t: att, a: att })); },
    liveUndo: () => S.setCell(id, k, x => { const a2 = Math.max(0, Math.max(x.a || 0, x.z, x.t) - 1); return { a: a2, z: x.z > a2 ? 0 : x.z, t: x.t > a2 ? 0 : x.t }; })
  };
}

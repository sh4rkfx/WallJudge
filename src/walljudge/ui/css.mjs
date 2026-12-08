/* Stilangaben stehen wie im Prototyp als CSS-Text bei den Elementen; React braucht dafür Objekte. */
const cache = new Map();

export function css(text) {
  if (!text) return undefined;
  let o = cache.get(text);
  if (o) return o;
  o = {};
  String(text).split(';').forEach(part => {
    const i = part.indexOf(':');
    if (i < 0) return;
    const k = part.slice(0, i).trim(), val = part.slice(i + 1).trim();
    if (!k || !val) return;
    o[k.replace(/^-webkit-/, 'Webkit-').replace(/-([a-z])/g, (_, ch) => ch.toUpperCase())] = val;
  });
  cache.set(text, o);
  return o;
}

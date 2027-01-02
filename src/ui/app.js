// The page: what the player sees and touches. It sends what was painted to the
// worker and shows what comes back. It computes no rule: every number and every
// word of advice comes from src/engine/view.js and report.js through the worker.
import { makeScene } from './scene.js';
import { registerSW, installPrompt } from './sw-register.js';
import { LOOK, FORM, SOIL } from '../render/look.js';
import { LANDS, MEET } from '../data/lands.js';
import { withinReach, LEAST } from '../engine/reach.js';

const $ = (s) => document.querySelector(s), app = $('#app'), esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SEASON = ['Spring', 'Summer', 'Autumn', 'Winter'], COLOUR = { savanna: '#c98a1c', forest: '#2f6b4a', shrubland: '#8a5aa8', prairie: '#a9a03a' };
const long = []; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) long.push(e.duration); }).observe({ type: 'longtask', buffered: true }); } catch { /* not every browser */ }

// ---- the worker: one question, one answer ----
const src = document.getElementById('worker-src');
const worker = src ? new Worker(URL.createObjectURL(new Blob([src.textContent], { type: 'text/javascript' }))) : new Worker(new URL('../render/worker.js', import.meta.url), { type: 'module' });
const waiting = new Map(); let ids = 0;
worker.onmessage = ({ data }) => { const p = waiting.get(data.id); waiting.delete(data.id); if (data.error) p.no(new Error(data.error)); else p.ok(data.answer); };
worker.onerror = (e) => { for (const p of waiting.values()) p.no(new Error(e.message || 'the game stopped')); waiting.clear(); };
const ask = (what, more = {}) => new Promise((ok, no) => { const id = ++ids; waiting.set(id, { ok, no }); worker.postMessage({ id, ask: what, ...more }); });

// ---- state ----
let V = null, scene = null, busy = true, open = null, brush = null, plant = null, stroke = null, pictures = {}, looking = null, aim = null, rings = [], other = null, stopNow = false, lastReport = [], canInstall = null, skip = null, as = 'tree', kind = null, close = true;
let acts = []; // what was painted this turn, in order: undo takes the last away
const MAX = 6;
const paint = () => { const p = { sow: [], trees: [], rain: null, hold: false, call: null, where: null }; for (const a of acts) { if (a.sow) p.sow.push(a.sow); else if (a.tree) p.trees.push(a.tree); else if ('rain' in a) p.rain = a.rain; else if ('hold' in a) p.hold = a.hold; else if ('call' in a) { p.call = a.call; p.where = a.where ?? null; } else if (a.answer) p.answer = a.answer; } return p; };

// ---- drawing the small things ----
const ICON = {
  sow: '<path d="M13 23v-9M13 15c-5 0-8-3-8.5-8C10 7 13 10 13 15zM13 13c0-4 2.500-7 8-7.500C21 10 18 13 13 13z" fill="currentColor" stroke="currentColor" stroke-width="1.600" stroke-linecap="round" stroke-linejoin="round"/>',
  rain: '<path d="M13 3.500c4 5 7 8.500 7 12.500a7 7 0 0 1-14 0c0-4 3-7.500 7-12.500z" fill="currentColor"/>',
  call: '<path d="M4 9c3-1 6 1 9 5 3-4 6-6 9-5-2 1-3 3-4 6-1 2-3 4-5 6-2-2-4-4-5-6-1-3-2-5-4-6z" fill="currentColor"/>',
  years: '<path d="M4 6l8 7-8 7zM13 6l8 7-8 7z" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>',
  tale: '<path d="M5 5h16v12H13l-5 5v-5H5z" fill="currentColor"/>',
  undo: '<path d="M9 6L4 11l5 5M5 11h10a6 6 0 0 1 0 12h-3" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>',
  land: '<path d="M2 21l8-13 5 8 3-4 6 9z" fill="currentColor"/>', near: '<path d="M13 24v-7M13 2l7 15H6z" fill="currentColor" stroke="currentColor" stroke-width="2.400" stroke-linejoin="round"/>',
  x: '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>', menu: '<path d="M5 8h14M5 13h14M5 18h14" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>',
};
const icon = (n) => `<svg viewBox="0 0 26 26" aria-hidden="true">${ICON[n]}</svg>`;
// A plant, drawn small in this season's colours.
function sketch(id) {
  const L = LOOK[id], leaf = L.leaf, f = FORM[id], tree = (d, trunk = '#7a5a42') => `<path d="M28 44V24" stroke="${trunk}" stroke-width="4"/>${d}`, b = L.bloom, dots = (pts) => (b ? pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${b}" stroke="#0003" stroke-width=".6"/>`).join('') : '');
  const conifer = (w) => tree(`<path d="M28 2L${28 + w * 0.7} 18H${28 - w * 0.7}Z" fill="${leaf}"/><path d="M28 10L${28 + w} 34H${28 - w}Z" fill="${leaf}"/><path d="M28 2V34H${28 - w}Z" fill="#fff" opacity=".12"/>`);
  const body = f === 'pine' ? conifer(13) : f === 'spire' ? conifer(8) : f === 'fir' ? conifer(11)
    : f === 'aspen' ? tree(`<ellipse cx="28" cy="16" rx="11" ry="14" fill="${leaf}"/>`, '#d8d2c4') : f === 'broad' || f === 'oak' ? tree(`<circle cx="20" cy="18" r="10" fill="${leaf}"/><circle cx="36" cy="18" r="10" fill="${leaf}"/><circle cx="28" cy="11" r="10" fill="${leaf}"/>`)
      : ['bush', 'thorn', 'sage'].includes(f) ? `<circle cx="18" cy="33" r="11" fill="${leaf}"/><circle cx="37" cy="33" r="11" fill="${leaf}"/><circle cx="28" cy="25" r="12" fill="${leaf}"/>${dots([[18, 28], [30, 20], [38, 30], [27, 33]])}`
        : `<g stroke="${leaf}" stroke-width="3.400" stroke-linecap="round" fill="none"><path d="M28 44Q26 28 28 14M26 44Q20 30 14 22M30 44Q36 30 42 22M24 44Q16 36 8 34M32 44Q40 36 48 34"/></g>${dots([[28, 12], [14, 20], [42, 20], [28, 20]])}`;
  return `<svg viewBox="0 0 56 44" aria-hidden="true">${body}</svg>`;
}
const pips = (n) => `<span class="pips" aria-label="${['cannot take yet', 'takes poorly', 'takes', 'takes well'][n]}">${[1, 2, 3].map((k) => `<i class="${k <= n ? 'y' : ''}"></i>`).join('')}</span>`;
// A cut through the trunk: one ring a year, wide in a good one, black where fire got in.
function rings3(t) {
  if (!t.rings || t.rings.length < 2) return '';
  const w = t.rings.map((v) => 0.18 + v), all = w.reduce((a, v) => a + v, 0), R = 44; let r = 2; const cut = [];
  t.rings.forEach((v, k) => { r += w[k] / all * (R - 2); cut.push(`<circle cx="50" cy="50" r="${r.toFixed(1)}" fill="none" stroke="#8a5a34" stroke-width="${v < 0.4 ? 1.3 : 0.7}"/>`); if (t.scars.includes(k + 1)) cut.push(`<path d="M${50 + r * 0.5} ${50 - r * 0.87}A${r} ${r} 0 0 1 ${50 + r} 50" fill="none" stroke="#2a1c14" stroke-width="2.6"/>`); });
  return `<div class="cut"><svg viewBox="0 0 100 100" role="img" aria-label="${t.rings.length} growth rings"><circle cx="50" cy="50" r="48" fill="#6d4a30"/><circle cx="50" cy="50" r="45" fill="#e6c596"/>${cut.join('')}<circle cx="50" cy="50" r="1.6" fill="#6d4a30"/></svg><p>${t.rings.length} rings so far. ${esc(t.ring ?? '')}</p></div>`;
}
function dial(c) { // one ring a biome, filling as the land nears the share that wins
  const rings_ = c.biomes.map((b, i) => { const r = 37 - 9 * i, len = 2 * Math.PI * r; return `<circle cx="42" cy="42" r="${r}" fill="none" stroke="#e3dac7" stroke-width="6"/><circle cx="42" cy="42" r="${r}" fill="none" stroke="${COLOUR[b.id]}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${Math.max(0.01, b.near * len)} ${len}" transform="rotate(-90 42 42)"${b.near < 0.01 ? ' opacity="0"' : ''}/>`; }).join('');
  return `<svg viewBox="0 0 84 84" aria-hidden="true">${rings_}<circle cx="42" cy="42" r="6" fill="${c.lead ? COLOUR[c.lead] : '#a39a88'}"/></svg>`;
}
// The large map: one country, a part to a land, in the colour of what grows there now.
function landMap() {
  const L = SHEETS.lands_, pick = L.find((l) => l.id === SHEETS.land) ?? L[0], d = LANDS[pick.id], done = pick.best?.grade === 'restored';
  const parts = L.map((l) => { const q = LANDS[l.id], won = l.best?.grade === 'restored'; return `<g data-land="${l.id}" class="${l.id === pick.id ? 'on' : ''}"><path d="${q.shape}" fill="${won ? COLOUR[l.best.lead] : SOIL[l.id]}"/><path class="marks" d="${q.marks}"/><text x="${q.at[0]}" y="${q.at[1]}">${esc(q.name)}</text></g>`; }).join('');
  // Seed on its way over a border, in the colour of the land it comes from.
  const blown = MEET.flatMap(([a, b, x, y, dx, dy]) => [[a, b, 1], [b, a, -1]].filter(([to, from]) => L.find((l) => l.id === to).gifts.some((g) => g.from === from)).map(([, from, way]) => [0, 1, 2, 3, 4, 5, 6].map((n) => { const go = way * (n * 6 - 14) * -1, off = [-9, 7, -2, 11, -12, 3, -6][n] + way * 5; return `<circle class="seed" cx="${(x + dx * go - dy * off).toFixed(1)}" cy="${(y + dy * go + dx * off).toFixed(1)}" r="${(4 - n * 0.3).toFixed(1)}" fill="${COLOUR[L.find((l) => l.id === from).best.lead]}"/>`; }).join(''))).join('');
  const can = pick.reach.length > 1 ? `${pick.reach.slice(0, -1).join(', ')} or ${pick.reach.at(-1)}` : pick.reach[0];
  const state = done ? `Restored, as ${pick.best.name.toLowerCase()}.` : pick.best?.grade === 'holding' ? 'It came close last time.' : pick.best ? 'It did not hold last time.' : pick.gifts.length ? '' : d.start;
  return `<svg class="map" viewBox="4 4 352 200" aria-hidden="true">${parts}${blown}</svg><div class="kinds" role="group" aria-label="Lands">${L.map((l) => `<button data-land="${l.id}" aria-pressed="${l.id === pick.id}">${esc(LANDS[l.id].name)}</button>`).join('')}</div>
    ${pick.gifts.length ? '' : `<p class="tale">${esc(d.line)}</p>`}<p>It can become ${can}. You have about ${pick.years} years. ${esc(state)}</p>${pick.year ? `<button class="big" data-act="goon">Go on from year ${pick.year}</button><button class="big plain" data-act="sure">Start it again</button>` : '<button class="big" data-act="new">Begin here</button>'}${pick.gifts.map((g) => `<p class="over">${esc(g.text)}</p>`).join('')}`;
}
let noteT = 0;
function say(text, ms = 3200) { const n = $('#note'); n.textContent = text; n.classList.add('on'); clearTimeout(noteT); noteT = setTimeout(() => n.classList.remove('on'), ms); }

const cap = (s) => s[0].toUpperCase() + s.slice(1);

// ---- the top and the bar ----
function drawTop() {
  const s = looking ?? V.season, p = pictures[s], w = V.weather, back = looking !== null && looking !== V.season, c = V.compass, full = Math.min(1, c.lost / c.lostMax);
  if (other) { $('#top').innerHTML = `<div class="when other"><h2>${other.which === 'without' ? 'Without you' : 'Ten years on'}</h2><p>${other.which === 'without' ? 'Not your land' : 'A guess, not your land yet'}</p></div>`; return; }
  $('#top').innerHTML = `<div class="when"><h2>Year ${back ? p.year : V.year}</h2><p>${back ? `Looking back at ${SEASON[s].toLowerCase()}` : V.over ? 'The section is finished' : `${SEASON[s]}. ${esc(w.rain)}, ${esc(w.wind)}`}</p>
    <div class="year" role="group" aria-label="Seasons">${SEASON.map((n, k) => `<button data-season="${k}" aria-label="See ${n.toLowerCase()}" aria-current="${k === s}" ${pictures[k] ? '' : 'disabled'}><i class="s${k}"></i></button>`).join('')}</div>
    <div class="loss" aria-label="Ground lost"><span class="meter" style="--c:${full >= 1 ? '#a3431c' : full >= 0.5 ? '#c9781a' : '#8a8172'}"><i style="width:${100 * full}%"></i></span><small>${Math.round(100 * c.lost)}% of the ground lost${full >= 1 ? '' : `, ${Math.round(100 * c.lostMax)}% allowed`}</small></div></div>
    <div class="corner"><button class="dial" data-act="compass" aria-label="The compass: what this land is becoming">${dial(V.compass)}</button><button class="round" data-act="menu" aria-label="Menu">${icon('menu')}</button>${V.story && !V.over ? `<button class="round tale ${V.story.picks.length && !paint().answer ? 'waits' : ''}" data-act="story" aria-label="What is happening: ${esc(V.story.title)}">${icon('tale')}</button>` : ''}<button class="round" data-act="${close ? 'whole' : 'closer'}" aria-label="${close ? 'See the whole land' : 'Come down to the land'}">${icon(close ? 'land' : 'near')}</button></div>`;
}
function drawBar() {
  const p = paint(), b = $('#bar'), btn = (id, name, spent) => `<button class="${id} ${brush === id ? 'on' : ''} ${spent ? 'spent' : ''}" data-brush="${id}" aria-pressed="${brush === id}">${icon(id)}<span>${name}</span></button>`;
  if (busy && (carding || !V?.over)) { b.innerHTML = `<button class="watch" data-act="skip">${resting ? 'Stop here' : carding ? esc(carding) : 'Watching the season turn'}</button>`; return; }
  if (V.over) { b.innerHTML = '<button class="watch" data-act="ending">How it ended</button>'; return; }
  if (V.trial) { b.innerHTML = '<button class="watch end" data-act="trial">Watch the Trial</button>'; return; }
  b.innerHTML = btn('sow', 'Plant', p.sow.length + p.trees.length) + btn('rain', 'Rain', p.rain || p.hold) + btn('call', 'Call', p.call) + (acts.length ? `<button class="undo" data-act="undo">${icon('undo')}<span>Undo</span></button>` : `<button class="undo years" data-act="years" aria-label="Let years pass">${icon('years')}<span>Years</span></button>`) + '<button class="end" data-act="end">End turn</button>';
}

// ---- the sheet ----
const SHEETS = {
  sow() {
    const p = paint(), n = p.sow.length + p.trees.length, sp = V.palette.find((x) => x.id === plant), full = room() <= 0, row = V.palette.filter((x) => x.layer === kind);
    const hint = full ? 'Your hands are empty for this turn. Undo one to move it.' : SHEETS.spoke && n ? SHEETS.spoke : !sp ? 'Pick a plant. The land that suits it will light up.' : sp.take === 0 ? (sp.layer === 'canopy' && as === 'tree' ? `Few would live yet. It needs ${esc(sp.needs)}.` : `It cannot take here yet. It needs ${esc(sp.needs)}.`)
      : sp.layer === 'canopy' ? (as === 'tree' ? 'Tap where each one should stand.' : 'Tap to scatter a small handful. A few will come up.') + (n ? '' : ` ${esc(sp.crown)}.`) : 'Tap for a patch, or drag a line. Bright ground suits it best.';
    return [sp ? cap(sp.name) : 'Plant', `<p class="hint">${hint}</p>
      <div class="seed"><span>In your hands</span><span class="meter" style="--c:#3f7a3a"><i style="width:${100 * seedLeft() / V.seedReach}%"></i></span></div>
      <div class="kinds" role="group" aria-label="Kinds of plant">${[['canopy', 'Trees'], ['shrub', 'Shrubs'], ['ground', 'Low plants']].map(([k, t]) => `<button data-kind="${k}" aria-pressed="${k === kind}">${t}</button>`).join('')}</div>
      ${kind === 'canopy' ? `<div class="kinds how" role="group" aria-label="How to plant">${[['tree', 'One sapling'], ['seeds', 'A pinch of seed']].map(([k, t]) => `<button data-as="${k}" aria-pressed="${k === as}">${t}</button>`).join('')}</div>` : ''}
      <div class="plants">${row.map((x) => `<button class="plant" data-plant="${x.id}" aria-pressed="${x.id === plant}">${sketch(x.id)}<b>${esc(cap(x.name))}</b>${pips(x.take)}<small>${x.take === 0 ? 'Not yet' : x.holds >= 0.01 ? `On ${Math.round(100 * x.holds)}% of the land` : x.fix ? 'Feeds the soil' : { ground: 'Ground cover', shrub: 'Shrub', canopy: 'Tree' }[x.layer]}</small></button>`).join('')}</div>`];
  },
  rain() {
    const p = paint(), g = V.season === 0;
    return ['Rain', `<p class="hint">${p.rain ? 'Rain gathers where you tapped. The rest of the land gets less.' : 'Tap the land to pull this half-year’s rain toward a place. None is made, only moved.'}</p><div class="rows"><button class="row" data-act="hold" aria-pressed="${p.hold}" style="--rowtint:var(--rain)"><b>Hold some back for ${g ? 'summer' : 'winter'}</b><small>${g ? 'Less runs off in the spring melt, more in the dry months' : 'Less in autumn, more snow'}</small><span class="tail">${p.hold ? 'Held' : ''}</span></button></div>`];
  },
  call() {
    const p = paint(), c = V.animals.find((a) => a.id === p.call), it = c && esc(c.name.toLowerCase());
    return ['Call animals', `<p class="hint">${!c ? 'One kind a turn. They stay only while the land can hold them.' : p.where?.away ? `Driven off from the ring. They keep away about two years. Tap to move it.` : p.where ? `Called to the ring. They keep to it about two years. Tap to move it.` : `Now tap where the ${it} should come, or leave it to them.`}</p><div class="rows">${V.animals.filter((a) => !c || a === c).map((a) => `<button class="row" data-call="${a.id}" aria-pressed="${p.call === a.id}" ${a.ready ? '' : 'disabled'}><b>${esc(a.name)}</b><small>${!a.ready ? `They need ${esc(a.needs)}` : a.here ? 'Living here' : a.settled ? 'A few are here' : a.only ? 'They come only when called' : 'The land could hold them'}</small><span class="tail">${p.call === a.id ? (p.where?.away ? 'Driven off' : 'Called') : ''}</span></button>`).join('')}</div>${c ? '<button class="big plain" data-act="uncall">Choose another kind</button>' : ''}`];
  },
  compass() {
    const c = V.compass, pc = (v) => `${Math.round(100 * v)}%`;
    if (aim) { const b = c.biomes.find((x) => x.id === aim.biome), sow = aim.painted?.sow[0] ?? aim.painted?.trees[0];
      return [b.name, `<p class="hint">Holds ${pc(b.share)} of the land. It wins at ${pc(c.win)}, held through the Trial.</p><ul class="says" style="--c:${COLOUR[b.id]}">${aim.lines.length ? aim.lines.map((l) => `<li>${esc(l.text)}</li>`).join('') : '<li>Your hands are off the land now.</li>'}</ul>${sow ? '<button class="big" data-act="showme">Show me where</button>' : ''}<button class="big plain" data-act="compass">All of the compass</button>`]; }
    const ok = (t, v, bar, good) => `<div><span>${t}</span><b style="color:${good ? '#2f6b34' : '#a3431c'}">${v} <small style="font-weight:400;color:var(--soft)">${bar}</small></b></div>`;
    return ['What this land could be', `<div class="rows">${c.biomes.map((b) => `<button class="row" data-biome="${b.id}"><b>${b.name}</b><small>${b.near >= 1 ? 'Enough to win, if it lasts' : b.share < 0.01 ? (b.grows > 0.35 ? 'Not yet, but this ground would grow it' : 'Not yet. The soil must come first') : `Holds ${pc(b.share)} of the land. Wins at ${pc(c.win)}`}</small><span class="tail">What it needs</span><span class="meter" style="--c:${COLOUR[b.id]}"><i style="width:${Math.max(1, 100 * b.near)}%"></i></span></button>`).join('')}</div>
      ${V.trial || V.over ? '' : `<div class="pair"><button class="big plain" data-act="ahead">Ten years on</button><button class="big plain" data-act="without">Without you</button></div>`}
      <div class="facts">${ok('Ground lost', pc(c.lost), `of ${pc(c.lostMax)}`, c.lost < c.lostMax)}${ok('Variety', c.diversity.toFixed(1), `of ${c.divBar.toFixed(1)}`, c.diversity >= c.divBar)}${ok('Animals', c.animals, `of ${c.animalBar}`, c.animals >= c.animalBar)}${`<div><span>The Trial</span><b>${V.trial ? 'now' : `years ${V.trialWindow[0]}–${V.trialWindow[1]}`}</b></div>`}</div>`];
  },
  other: () => [other.line, `<table><tr><th></th><th>Yours now</th><th>${other.which === 'without' ? 'Without you' : 'Ten years on'}</th></tr>${other.rows.map((r) => `<tr><th>${esc(r.name)}</th><td>${r.here}</td><td>${r.there}</td></tr>`).join('')}</table><button class="big" data-act="close">Back to your land</button>`],
  report: () => [`${lastReport.when}`, `<ul class="says">${lastReport.lines.length ? lastReport.lines.map((l, k) => `<li style="--c:${{ fire: '#c9481a', lost: '#7a4a34', soil: '#7a4a34', yours: '#3f7a3a', fail: '#a3431c', up: '#3f7a3a', down: '#a3431c' }[l.kind] ?? '#9a5b1f'}"><button data-line="${k}" ${l.x === undefined ? 'disabled style="opacity:1"' : ''}>${esc(l.text)}${l.lever ? `<small>${esc(l.lever)}</small>` : ''}</button></li>`).join('') : '<li>A quiet half-year. Nothing much changed.</li>'}</ul>${lastReport.notes?.length ? `<div class="page"><h4>In your notebook</h4>${lastReport.notes.slice(-3).map((n) => `<p>${esc(n)}</p>`).join('')}<button data-act="notes">${lastReport.notes.length > 3 ? `Read all ${lastReport.notes.length}` : 'Open the notebook'}</button></div>` : ''}`],
  story() {
    const s = V.story, an = paint().answer, more = lastReport.lines.length;
    return [s.title, `<p class="tale">${esc(s.text)}</p>${s.name ? `<label class="name"><span>${esc(s.name.ask)}</span><input id="name" maxlength="18" autocomplete="off" placeholder="${esc(s.name.or)}" value="${esc(SHEETS.named ?? '')}"></label>` : ''}
      ${s.picks.length ? `<div class="rows">${s.picks.map((p, k) => `<button class="row" data-pick="${k}" aria-pressed="${an?.pick === k}" style="--rowtint:var(--leaf)"><b>${esc(p.label)}</b><small>${esc(p.stake)}</small></button>`).join('')}</div><p class="hint after">${an ? 'So it will be, when you end the turn.' : 'Or say nothing, and it will go its own way.'}</p>` : ''}
      <div class="pair">${more ? '<button class="big plain" data-act="report">The rest of the news</button>' : ''}${s.picks.length ? '' : '<button class="big" data-act="close">Back to the land</button>'}</div>`];
  },
  notes: () => ['Field notebook', V.notes.length ? `<div class="page">${V.notes.map((n, k) => `<div class="entry"><h4>${n.when}</h4><p>${esc(n.text)}</p>${n.x === undefined ? '' : `<button data-note="${k}">Go there</button>`}</div>`).join('')}</div>` : '<p class="hint">Nothing written yet. The first time something happens on this land, it is written here.</p>'],
  beast() {
    const b = SHEETS.at, free = !V.trial && !V.over, called = V.animals.find((a) => a.id === b.id);
    return [b.name, `<p class="hint">${esc(b.text)}</p>${b.kept ? `<p class="hint">${esc(b.kept)}</p>` : ''}<div class="facts">${b.facts.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>${free ? `<div class="pair">${called?.ready ? '<button class="big plain" data-act="callto">Call them to a place</button>' : ''}${b.away ? '<button class="big plain" data-act="driveoff">Drive them off</button>' : ''}</div>` : ''}`];
  },
  tree() {
    const t = SHEETS.at;
    return [`${cap(t.name)}, ${t.stage}`, `<p class="hint">${esc(t.text)}</p>${t.grown === undefined ? '' : `<div class="seed"><span>${t.grown >= 1 ? 'Full grown' : 'Growing'}</span><span class="meter" style="--c:#3f7a3a"><i style="width:${Math.max(3, 100 * t.grown)}%"></i></span></div>`}${rings3(t)}<div class="facts">${t.facts.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>${V.mine.length ? '<button class="big plain" data-act="mine">All your trees</button>' : ''}`];
  },
  mine: () => ['Your trees', V.mine.length ? `<div class="rows">${V.mine.map((r, k) => `<button class="row" data-mine="${k}"><b>${esc(cap(r.name))}</b><small>${esc(r.text)}</small><span class="tail">Go there</span></button>`).join('')}</div>` : '<p class="hint">None standing yet. Under Plant, choose Trees, then tap the land where one should stand.</p>'],
  place() {
    const p = SHEETS.at, word = (v, a) => a.find(([t]) => v < t)?.[1] ?? a.at(-1)[1], pc = (v) => (v < 0.01 ? 'none' : `${Math.round(100 * v)}%`);
    return [p.lost > 0.98 ? 'Bare rock' : p.plants[0] ? p.plants.slice(0, 2).map((x) => x.name).join(' and ').replace(/^./, (c) => c.toUpperCase()) : 'Bare ground', `<p class="near">${p.near.map(esc).join(' ')}</p><p class="hint">${p.plants.length ? p.plants.slice(0, 6).map((x) => `${esc(x.name)} ${pc(x.share)}${x.young > 0.5 * x.share ? ' (young)' : ''}`).join(', ') : 'Nothing grows here yet.'}</p>
      <div class="facts">${[['Soil', `${Math.round(p.soil)} cm`], ['Cut to rock', pc(p.lost)], ['Nitrogen', word(p.nit, [[0.08, 'almost none'], [0.2, 'poor'], [0.4, 'fair'], [9, 'rich']])], ['Water', word(p.wet, [[0.2, 'parched'], [0.5, 'dry'], [1, 'moist'], [99, 'wet']])], ['Soil life', word(p.fungi, [[0.05, 'none'], [0.3, 'waking'], [0.6, 'good'], [9, 'thriving']])], ['Slope', word(p.slope, [[0.05, 'flat'], [0.2, 'gentle'], [0.4, 'steep'], [9, 'very steep']])], ['Dry fuel', word(p.fuel, [[0.1, 'little'], [0.3, 'some'], [9, 'a lot']])], ['Ground water', word(p.sat, [[0.25, 'deep'], [0.55, 'near'], [9, 'at the surface']])]].map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>`];
  },
  card() { const c = SHEETS.card_; return [c.title, `<p class="tale">${esc(c.text)}</p>${c.small ? `<p class="hint">${esc(c.small)}</p>` : ''}`]; },
  ending() {
    const e = V.end;
    return [e.head, `<p>${esc(e.body)}</p><ul class="says">${e.bars.map((b) => `<li style="--c:${b.ok ? '#3f7a3a' : '#a3431c'}">${esc(b.text)}<small>${b.ok ? 'Enough' : 'Not enough'}: the Trial asks for ${esc(b.asks)}</small></li>`).join('')}</ul>${e.out ? `<p class="over">${esc(e.out)}</p>` : ''}${e.tales.length ? `<div class="page"><h4>And those who lived here</h4>${e.tales.map((t) => `<p>${esc(t)}</p>`).join('')}</div>` : ''}<button class="big plain" data-act="without">See it without you</button><button class="big" data-act="lands">The map</button>`];
  },
  menu: () => ['Menu', `<div class="rows"><button class="row" data-act="notes"><b>Field notebook</b><small>${V.notes.length ? `${V.notes.length} thing${V.notes.length > 1 ? 's' : ''} written down` : 'Nothing written yet'}</small></button><button class="row" data-act="mine"><b>Your trees</b><small>${V.mine.length ? `${V.mine.reduce((s, r) => s + r.n, 0)} standing` : 'None yet'}</small></button><button class="row" data-act="copy"><b>Copy this game as text</b><small>Paste it on another device to carry on there</small></button><button class="row" data-act="paste"><b>Open a copied game</b><small>It replaces the one you are playing</small></button>${canInstall ? '<button class="row" data-act="install"><b>Install on this phone</b><small>Plays with no signal</small></button>' : ios && self === top ? '<div class="row"><b>Install on this phone</b><small>Tap Share, then Add to Home Screen</small></div>' : ''}<button class="row" data-act="lands"><b>The map</b><small>Go to another land. This one waits for you.</small></button></div><p class="hint" style="margin-top:10px"><span id="fps"></span></p>`],
  lands: () => ['The map', landMap()],
  sure: () => { const l = SHEETS.lands_.find((x) => x.id === SHEETS.land); return [`Start ${LANDS[l.id].name} again?`, `<p>Your ${LANDS[l.id].name}, in year ${l.year}, will be gone.${l.here ? ' Copy it from the menu first if you want it back.' : ''}</p><div class="pair"><button class="big plain" data-act="lands">Keep it</button><button class="big" data-act="new">Start again</button></div>`]; },
  paste: () => ['Open a copied game', '<textarea id="code" rows="4" placeholder="REGR1.…" aria-label="Game code"></textarea><button class="big" data-act="opencode">Open it</button>'],
  copied: () => ['Copy this game', `<textarea id="code" rows="4" readonly aria-label="Game code">${esc(SHEETS.code)}</textarea><p class="hint">Select it all and copy it.</p>`],
};
function sheet(name) {
  if (other && name !== 'other') back();
  if (name !== 'beast') scene.hold(null);
  open = name; const s = $('#sheet');
  if (!name) { s.hidden = true; app.classList.remove('lifted'); return; }
  const was = s.querySelector('.plants')?.scrollLeft, [head, body] = SHEETS[name]();
  s.innerHTML = `<header><h3>${esc(head)}</h3><button class="x" data-act="close" aria-label="Close">${icon('x')}</button></header>${body}`; s.hidden = false; if (was === undefined || name !== 'sow') s.scrollTop = 0;
  const row = s.querySelector('.plants'); if (was && row) row.scrollLeft = was;
  app.style.setProperty('--sheet', `${s.offsetHeight}px`); app.classList.add('lifted');
  if (name === 'menu') { const f = scene.stats(); $('#fps').textContent = `${still ? 'Reduced motion is on.' : `${Math.round(f.fps)} pictures a second (30 is the most).`} ${f.plants.toLocaleString()} plants drawn.${window.__turn ? ` The last half-year took ${(window.__turn.ms / 1000).toFixed(1)} s to work out.` : ''}`; }
}

// ---- brushes ----
function hold(b) { // pick a brush up, or put it down
  if (looking !== null) back();
  brush = b; aim = null; SHEETS.spoke = null; if (b !== 'sow') { plant = null; scene.take(null); } else kind ??= V.palette[0]?.layer ?? 'ground';
  if (b === null) rings = [];
  hands(); if ((b === 'sow' || b === 'rain')) scene.lean(48);
  drawBar(); sheet(b); drawWash();
}
// Trees are set by a tap, so a finger can still move over the land; the rest is painted.
const hands = () => scene.painting(brush === 'rain' || (brush === 'sow' && kind !== 'canopy'));
async function choose(id) { plant = id; SHEETS.spoke = null; kind = V.palette.find((x) => x.id === id)?.layer ?? kind; hands(); sheet('sow'); drawBar(); const f = await ask('take', { sp: id }); if (plant === id && brush === 'sow') scene.take(f); }
const tint = (id) => LOOK[id].bloom ?? LOOK[id].spring;
function drawWash() {
  const p = paint(), s = [];
  if (p.rain) s.push({ path: [[p.rain.x, p.rain.y]], colour: '#3f8fc4', wide: 700, strength: 0.09 });
  for (const x of p.sow) s.push({ path: x.path, colour: tint(x.sp), wide: x.path.length > 1 ? 110 : 330, strength: 0.17 });
  if (stroke) s.push({ path: stroke.path, colour: brush === 'rain' ? '#3f8fc4' : tint(plant), wide: stroke.path.length > 1 ? 110 : 330, strength: 0.17 });
  for (const t of p.trees) s.push({ path: [[t.x, t.y]], colour: '#fffdf2', wide: t.as === 'seeds' ? 40 : 14, strength: t.as === 'seeds' ? 0.05 : 0.1 });
  scene.wash(s, p.where ? [...rings, { path: [[p.where.x, p.where.y]] }] : rings); scene.stir(p.call && p.where ? { id: p.call, ...p.where } : null); scene.plant(acts.flatMap((a) => a.ghosts ?? []));
}
// How far this turn's seed still goes, by the rule the engine sows by.
// Each tree takes one of the turn's hands, an even share of its seed.
const seedLeft = () => { const p = paint(), reach = V.seedReach * (1 - p.trees.length / V.hands); return reach < LEAST ? 0 : withinReach(p.sow.map((x) => x.path), reach).left; };
const room = () => (seedLeft() < LEAST ? 0 : 1);
const gauge = (left) => { const el = $('#sheet .seed i'); if (el) el.style.width = `${100 * left / V.seedReach}%`; };
const fingers = new Set(); let press = null;
function touches(dom) {
  dom.addEventListener('pointerdown', (e) => {
    fingers.add(e.pointerId);
    if (fingers.size > 1) { stroke = null; press = null; drawWash(); return; } // a second finger turns the land
    if (e.button) return;
    press = { x: e.clientX, y: e.clientY, t: performance.now(), moved: false };
    if (busy || V.over || V.trial || looking !== null) return;
    if (brush === 'sow') {
      if (kind === 'canopy') return; // set on the way up, if the finger did not move
      if (!plant) { say('Pick a plant first.'); return; }
      if (V.palette.find((p) => p.id === plant)?.take === 0) { say('It cannot take here yet.'); return; }
      if (paint().sow.length >= MAX) { say('Six strokes is all one turn can hold. Undo one to move it.'); return; }
      if (seedLeft() < LEAST) { say('This turn\'s seed is all laid. Undo a stroke to move it.'); return; }
      const at = scene.pick(e.clientX, e.clientY); if (at) { stroke = { path: [at] }; drawWash(); }
    }
  });
  addEventListener('pointermove', (e) => {
    if (!press || !fingers.has(e.pointerId)) return;
    if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > 9) press.moved = true;
    if (!stroke || !press.moved) return;
    const at = scene.pick(e.clientX, e.clientY), was = stroke.path.at(-1);
    if (at && Math.hypot(at[0] - was[0], at[1] - was[1]) > 70 && stroke.path.length < 90 && !stroke.dry) {
      stroke.path.push(at);
      const now = paint(), { kept, left } = withinReach([...now.sow.map((x) => x.path), stroke.path], V.seedReach * (1 - now.trees.length / V.hands)); stroke.path = kept.at(-1);
      if (left < LEAST) { stroke.dry = true; say('The seed has run out.'); }
      gauge(left); drawWash();
    }
  });
  const up = async (e) => {
    if (!fingers.delete(e.pointerId)) return;
    const p = press; press = null;
    if (e.type === 'pointercancel') { stroke = null; drawWash(); return; }
    if (stroke) { SHEETS.spoke = null; acts.push({ sow: { sp: plant, path: stroke.path.map(([x, y]) => [Math.round(x), Math.round(y)]) } }); stroke = null; rings = []; painted(); return; }
    if (!p || p.moved || performance.now() - p.t > 600) return;
    if (brush === 'sow' && kind === 'canopy' && !busy && !V.over && !V.trial) { await setTree(e.clientX, e.clientY); return; }
    if (brush === 'rain' && !busy) { const at = scene.pick(e.clientX, e.clientY); if (at) { acts.push({ rain: { x: Math.round(at[0]), y: Math.round(at[1]) } }); painted(); } } else if (brush === 'call' && paint().call && !busy) { const at = scene.pick(e.clientX, e.clientY), q = paint(); if (at) { acts.push({ call: q.call, where: { x: Math.round(at[0]), y: Math.round(at[1]), away: !!q.where?.away } }); painted(); } } else if (!brush && !busy && looking === null) { const b = scene.pickBeast(e.clientX, e.clientY); if (b) { await meet(b); return; } const n = scene.pickTree(e.clientX, e.clientY); if (n !== null) { await visit(n); return; } const at = scene.pick(e.clientX, e.clientY); if (at) { SHEETS.at = await ask('place', { x: at[0], y: at[1] }); aim = null; rings = []; sheet('place'); } else if (open) sheet(null); }
  };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
}
// One tree, or a pinch of seed, where the finger was. It stands there at once.
async function setTree(cx, cy) {
  if (!plant || V.palette.find((x) => x.id === plant)?.layer !== 'canopy') { say('Pick a tree first.'); return; }
  if (seedLeft() < V.seedReach / V.hands - LEAST) { say('Your hands are empty for this turn. Undo one to move it.'); return; }
  if (as === 'seeds' && V.palette.find((x) => x.id === plant).take === 0) { say('Its seed cannot take here yet. A sapling might.'); return; }
  const at = scene.pick(cx, cy); if (!at) return;
  const tree = { sp: plant, x: Math.round(at[0]), y: Math.round(at[1]), as }, act = { tree, ghosts: [] }; acts.push(act); painted();
  const s = await ask('spot', { n: paint().trees.length - 1, tree }); if (!acts.includes(act)) return;
  act.ghosts = s.ghosts; SHEETS.spoke = esc(s.text); painted();
}
async function meet({ id, m, x, y }) { const b = await ask('beast', { kind: id, m, x, y }); if (!b) return; SHEETS.at = b; aim = null; rings = []; drawWash(); sheet('beast'); scene.hold({ id, m }); }
async function visit(n) { const t = await ask('tree', { n }); if (!t) return; SHEETS.at = t; aim = null; rings = [{ path: [[t.x, t.y]], small: true }]; drawWash(); sheet('tree'); }
function painted() { drawWash(); drawBar(); if (open) sheet(open); }

// The small stuff underfoot, for wherever the view has come to rest. An answer that
// comes back after the picture has changed is let go: the new picture asks again.
async function lookClose(at) {
  const p = scene.live(); if (!at || looking !== null || !p || resting) { scene.closeBy(null, [0, 0]); return; }
  const c = await ask('close', { x: at[0], y: at[1], season: p.season }); if (scene.live() === p) scene.closeBy(c, at);
}

// ---- a turn ----
const wait = (ms) => new Promise((ok) => { const t = setTimeout(ok, still ? Math.min(ms, 60) : ms); skip = () => { clearTimeout(t); ok(); }; });
function see(p, o) { pictures[p.season] = p; looking = null; scene.show(p, o); }
function back() { looking = null; if (other?.close) { close = true; scene.near(...scene.middle()); } other = null; scene.show(pictures[V.season], { dissolve: 500 }); drawTop(); }
// The season a turn shows on its way past. The land is already in the one after, so a
// winter belongs to the year before the view's.
const passing = (v, p) => ({ ...v, season: p.season, seasonName: SEASON[p.season], year: v.year - (p.season === 3 ? 1 : 0) });
async function endTurn() {
  if (busy || V.over) return;
  if (looking !== null) back();
  busy = true; brush = null; plant = null; aim = null; rings = []; scene.take(null); scene.painting(false); sheet(null); app.classList.add('passing'); drawBar();
  const sent = paint(), answered = !!sent.answer; let a;
  try { a = await ask('turn', { paint: sent }); } catch (e) { busy = false; app.classList.remove('passing'); drawBar(); say(`That turn did not run: ${e.message}. Try it again.`, 6000); return; } finally { skip = null; }
  acts = []; scene.wash([]); scene.plant([]);
  const half = a.mid.season;
  // The season that passes: summer, or winter. Then the one beginning.
  V = passing(a.view, a.mid); pictures[half] = a.mid; looking = null; scene.show(a.mid, { dissolve: V.year <= 2 ? 1100 : 600 }); drawTop();
  $('.when p').textContent = a.mid.fire ? 'Summer. Fire on the land' : SEASON[half];
  await wait(V.year <= 2 ? 2600 : 1300);
  V = a.view; see(a.rest, { dissolve: V.year <= 2 ? 1100 : 700 }); busy = false; skip = null; app.classList.remove('passing');
  lastReport = { when: half === 1 ? 'After spring and summer' : 'After autumn and winter', lines: a.report, notes: a.notes }; window.__turn = { ms: a.ms.model + a.ms.draw, kept: a.kept };
  landed({ ...a, answered });
}
// The land has settled: say what happened, or in a quiet half-year stay out of the way.
function landed(a) {
  SHEETS.named = null; scene.props(V.props); drawTop(); drawBar();
  if (V.over) { say('', 0); sheet('ending'); return; }
  if (V.story) goStory(); else if (a.stop || a.answered || lastReport.lines.some((l) => l.weight > 2) || V.year <= 2) sheet('report'); else say(lastReport.notes?.[0] ?? lastReport.lines[0]?.text ?? 'A quiet half-year.', 4000);
  if (V.trial && paint.told !== V.seed) { paint.told = V.seed; say('The Trial has begun. Drought and fire. Your hands are off the land.', 6000); } else if (!a.kept && !endTurn.told) { endTurn.told = true; say('This browser will not keep saves. Copy the game from the menu before you leave.', 7000); }
}

// Go to where the story is, and hear it.
function goStory() { const s = V.story; if (brush) hold(null); if (!close) { close = true; drawTop(); } aim = null; rings = s.show ? [] : [{ path: [[s.x, s.y]], small: true }]; drawWash(); scene.near(s.x, s.y, 400, 28, 0.36, true); sheet('story'); }

// Let years pass: turns with no orders, a summer shown for each year, until the
// worker says something needs the player or the player calls a stop.
let resting = false;
async function years() {
  if (busy || V.over) return;
  if (looking !== null) back();
  busy = resting = true; stopNow = false; brush = null; plant = null; aim = null; rings = []; scene.take(null); scene.painting(false); scene.wash([]); sheet(null); app.classList.add('passing'); drawBar();
  const y0 = V.year; let a = null, end = null;
  try {
    while (!end) {
      const t = performance.now(); a = await ask('turn', { paint: null, resting: true }); window.__turn = { ms: a.ms.model + a.ms.draw, kept: a.kept };
      if (a.mid) { V = passing(a.view, a.mid); pictures[a.mid.season] = a.mid; scene.show(a.mid, { dissolve: 500 }); drawTop(); if (!stopNow) await wait(Math.max(0, 750 - (performance.now() - t))); skip = null; }
      V = a.view;
      if (a.stop || V.over) end = a; else if (stopNow) end = { ...a, ...(await ask('halt')), stop: null };
    }
  } catch (e) { busy = resting = false; app.classList.remove('passing'); drawBar(); say(`The years stopped: ${e.message}.`, 6000); return; }
  busy = resting = false; app.classList.remove('passing');
  const n = V.year - y0; lastReport = { when: end.stop ?? (n ? `${n} year${n > 1 ? 's' : ''} later` : 'Later the same year'), lines: end.report, notes: end.notes };
  see(end.rest, { dissolve: 700 }); landed({ ...end, stop: end.stop ?? 'you' });
}
// The Trial, watched: each card waits for the player, the fire runs as the model ran it.
// Every turn is saved as it is played, so a player who leaves comes back to the next one.
let carding = '';
const tap = (label) => new Promise((ok) => { carding = label; skip = ok; drawBar(); }).then(() => { carding = ''; skip = null; drawBar(); }); // or the old button would stand there doing nothing
const card = (c) => { SHEETS.card_ = c; sheet('card'); };
async function trial() {
  if (busy || V.over) return;
  busy = true; brush = null; plant = null; aim = null; rings = []; scene.take(null); scene.painting(false); scene.wash([]); scene.plant([]); scene.props([]); sheet(null); if (looking !== null) back(); app.classList.add('passing'); drawBar();
  say('', 0);
  try {
    while (!V.over) {
      const was = V, t0 = performance.now(), a = await ask('trial'), pace = (p, v = a.view) => { V = { ...passing(v, p), story: null }; pictures[p.season] = p; looking = null; drawTop(); $('.when p').textContent = SEASON[p.season]; }; window.__turn = { ms: performance.now() - t0, kept: a.kept };
      for (const c of a.cards) {
        if (c.id === 'drought') { close = false; scene.whole(); scene.show(a.dry, { dissolve: 900 }); scene.run(a.run, a.wind); pace(a.dry, was); $('.when p').textContent = 'Summer. No rain'; card(c); scene.mood('drought'); scene.dryOut(4200); await tap('Go on'); }
        else if (c.id === 'fire' || c.id === 'nofire') {
          close = true; scene.near(c.at.x, c.at.y, 950, 30, 0.3); card(c); scene.mood(c.id === 'fire' ? 'fire' : 'storm'); $('.when p').textContent = c.id === 'fire' ? 'Summer. Fire on the land' : 'Summer. A strike'; scene.strike(c.at); await wait(1800);
          if (c.id === 'fire') { carding = 'Skip'; drawBar(); const ms = 5000 + 9000 * Math.min(1, c.share * 1.6), t = setTimeout(() => { close = false; scene.whole(3500); }, c.share < 0.04 ? 1e9 : still ? 400 : ms * 0.28); await Promise.race([scene.burn(ms), new Promise((ok) => { skip = ok; })]); clearTimeout(t); scene.burnt(); card({ ...c, title: 'The fire is out', text: c.then, small: null }); }
          await tap('Go on');
        } else if (c.id === 'after') { scene.show(a.mid, { dissolve: 1600 }); scene.run(null); scene.mood(null); close = !!c.at; pace(a.mid); card(c); if (c.at) scene.near(c.at.x, c.at.y, 420, 26, 0.3); else scene.whole(); await tap('Go on'); }
        else { scene.props([]); scene.show(a.mid, { dissolve: 1200 }); close = !!c.at; pace(a.mid); card(c); if (c.at) scene.near(c.at.x, c.at.y, 700, 24, 0.25); else scene.whole(); await tap('Go on'); }
      }
      V = a.view; pictures[a.rest.season] = a.rest;
    }
    see(pictures[V.season], { dissolve: 900 }); close = false; scene.whole();
  } catch (e) { say(`The Trial stopped: ${e.message}.`, 6000); } finally { carding = ''; busy = false; skip = null; scene.run(null); scene.mood(null); app.classList.remove('passing'); scene.props(V.props); drawTop(); drawBar(); }
  if (V.over) sheet('ending');
}
async function seeOther(which) {
  say('Working it out…', 20000);
  try { const o = await ask('other', { which }); say('', 0); other = { ...o, which, close }; looking = 'other'; close = false; scene.wash([]); scene.whole(); scene.show(o.picture, { dissolve: 700 }); drawTop(); sheet('other'); } catch (e) { say(`That could not be worked out: ${e.message}.`, 5000); }
}

// ---- starting ----
function enter(d) { // a world the page has not drawn yet
  V = d.view; pictures = {}; acts = []; kind = null; close = true; scene.plant([]); brush = plant = aim = null; rings = []; lastReport = { when: 'Now', lines: [] };
  scene.setTerrain(d); see(d.rest, { dissolve: 0 }); scene.wash([]); scene.take(null); scene.painting(false); scene.props(V.props); drawTop(); busy = false; drawBar(); sheet(null);
  if (!app.classList.contains('titled')) scene.near(...V.home);
}
function untitle() { app.classList.remove('titled'); $('#title').hidden = true; $('#title').style.display = 'none'; }
async function lands() { if (brush) hold(null); SHEETS.lands_ = await ask('lands'); SHEETS.land ??= SHEETS.lands_.find((l) => l.here)?.id ?? 'ash'; untitle(); sheet('lands'); }
async function begin() {
  const sec = SHEETS.land ?? 'ash'; busy = true; const d = await ask('begin', { sec, seed: 1 + Math.floor(Math.random() * 1e6) });
  untitle(); enter(d); paint.told = false;
  lastReport = { when: LANDS[sec].left, lines: [{ kind: 'lost', text: LANDS[sec].lost }, { kind: 'up', text: LANDS[sec].up }, ...V.gifts.map((text) => ({ kind: 'came', text })), { kind: 'came', text: `You have about ${V.trialWindow[0] - 1} years. Let quiet ones pass with Years. Then comes the Trial: drought and fire, and your hands off the land.` }] }; sheet('report');
}
// A neighbour restored since this land was last played: its seed begins to come now.
function fromOver(came) { if (came?.length) lastReport = { when: 'Since you were here', lines: came.map((text) => ({ kind: 'came', text })) }; }
const DO = {
  lands, new: begin,
  async goon() { const l = SHEETS.lands_.find((x) => x.id === SHEETS.land); if (!l.here) { busy = true; try { const d = await ask('visit', { sec: l.id }); enter(d); fromOver(d.came); } catch (e) { busy = false; say(`That land could not be opened: ${e.message}.`, 5000); return; } } DO.resume(); }, end: endTurn, years, trial, ahead: () => seeOther('ahead'), without: () => seeOther('without'), skip: () => { stopNow = true; skip?.(); }, close: () => { if (other) { back(); sheet(null); } else if (brush) hold(null); else { aim = null; rings = []; drawWash(); sheet(null); } },
  resume() { untitle(); sheet(null); scene.near(...V.home); if (V.over) sheet('ending'); else if (lastReport.when === 'Since you were here') sheet('report'); else if (V.story?.picks.length) goStory(); },
  story: () => goStory(), report: () => sheet('report'),
  mine() { if (brush) hold(null); sheet('mine'); }, notes() { if (brush) hold(null); sheet('notes'); },
  callto() { const { id } = SHEETS.at; hold('call'); acts.push({ call: id }); painted(); },
  uncall() { acts.push({ call: null }); painted(); },
  driveoff() { const { id, x, y } = SHEETS.at; hold('call'); acts.push({ call: id, where: { x: Math.round(x), y: Math.round(y), away: true } }); painted(); }, undo() { SHEETS.spoke = null; if (acts.pop()?.answer) drawTop(); painted(); }, compass() { if (brush) hold(null); aim = null; sheet('compass'); }, menu() { if (brush) hold(null); sheet('menu'); }, ending: () => sheet('ending'),
  hold() { acts.push({ hold: !paint().hold }); painted(); },
  async showme() { const t = aim.painted.trees[0]; if (t) { const l = aim.painted.trees; hold('sow'); as = l.some((o) => o.as === 'seeds') ? 'seeds' : 'tree'; rings = l.map((o) => ({ path: [[o.x, o.y]], small: true })); await choose(t.sp); drawWash(); scene.near(t.x, t.y, 1300, 48); return; }
    const s = aim.painted.sow[0], [x, y] = s.path.length > 1 ? s.path[0].map((v, i) => (v + s.path[1][i]) / 2) : s.path[0]; hold('sow'); rings = [{ path: s.path }]; await choose(s.sp); drawWash(); scene.near(x, y, 1500, 48); },
  async copy() { const t = await ask('text'); try { await navigator.clipboard.writeText(t); say('Copied.'); } catch { SHEETS.code = t; sheet('copied'); } },
  paste: () => sheet('paste'), sure: () => sheet('sure'),
  async opencode() { const t = $('#code').value; try { say('Playing it back…', 20000); enter(await ask('code', { text: t })); say('Opened.'); } catch (e) { say(`That did not open: ${e.message}.`, 5000); } },
  whole() { close = false; drawTop(); scene.whole(); }, closer() { close = true; drawTop(); scene.near(...scene.middle()); }, install() { canInstall?.(); },
};
addEventListener('click', async (e) => {
  const b = e.target.closest('button, g[data-land]'); if (!b || b.disabled) return;
  const d = b.dataset;
  if (d.act) { if (busy && !['skip', 'resume'].includes(d.act)) return; await DO[d.act]?.(); return; }
  if (busy) return;
  if (d.land) { SHEETS.land = d.land; sheet('lands'); return; }
  if (d.brush) hold(brush === d.brush ? null : d.brush);
  else if (d.pick) { const pick = +d.pick; SHEETS.named = $('#name')?.value ?? null; acts = acts.filter((a) => !a.answer); acts.push({ answer: { id: V.story.id, pick, name: SHEETS.named ?? '' } }); drawTop(); painted(); }
  else if (d.plant) choose(d.plant);
  else if (d.kind) { kind = d.kind; plant = null; SHEETS.spoke = null; scene.take(null); hands(); sheet('sow'); $('#sheet .plants').scrollLeft = 0; } else if (d.as) { as = d.as; SHEETS.spoke = null; sheet('sow'); } else if (d.mine) { const r = V.mine[+d.mine]; close = true; drawTop(); scene.near(r.x, r.y, 420, 22); await visit(r.best); }
  else if (d.note) { const n = V.notes[+d.note]; close = true; sheet(null); drawTop(); scene.near(n.x, n.y, 420, 26); say(n.text, 6000); }
  else if (d.call) { acts.push({ call: paint().call === d.call ? null : d.call }); painted(); } else if (d.biome) { aim = await ask('advise', { biome: d.biome }); sheet('compass'); } else if (d.line) { const l = lastReport.lines[+d.line]; if (l.x !== undefined) { close = true; drawTop(); scene.near(l.x, l.y); } } else if (d.season) { const s = +d.season; if (s === V.season) { if (looking !== null) back(); } else if (pictures[s]) { if (brush) hold(null); sheet(null); looking = s; scene.show(pictures[s], { dissolve: 500 }); drawTop(); } }
});

// A name changed after the answer goes with the answer.
addEventListener('input', (e) => { if (e.target.id !== 'name') return; SHEETS.named = e.target.value; const a = acts.find((x) => x.answer); if (a) a.answer.name = e.target.value; });

let ios = false;
(async () => {
  app.classList.add('titled');
  try { scene = makeScene($('#stage'), { still }); scene.onSettle(lookClose); } catch { $('#wake').textContent = 'Regrowth draws the land in 3D, and this browser has no 3D (WebGL) to draw with. Try another browser, or turn hardware acceleration on.'; return; }
  try {
    const d = await ask('open'); enter(d); fromOver(d.came); touches(scene.dom);
    const t = $('#title'); t.innerHTML = `<h1>Regrowth</h1><p>You are Mother Nature. Something terrible has happened to the land. Bring it back.</p>${d.note ? `<p class="fine">${esc(d.note)}</p>` : ''}${d.saved ? `<button class="big" data-act="resume">Go on in ${LANDS[d.view.section].name}, year ${d.view.year}</button><button class="big plain" data-act="lands">The map</button>` : '<button class="big" data-act="lands">Begin</button>'}`;
  } catch (e) { $('#wake').textContent = `The land did not wake: ${e.message}. Reload to try again.`; return; }
  registerSW({ onUpdate: () => say('A new version is ready. Close and open the game to get it.', 6000) });
  ({ ios } = installPrompt((go) => { canInstall = go; }));
})();

// For the tools that drive the page.
window.__game = { ask, long, stats: () => scene.stats(), scene: () => scene, view: () => V, busy: () => busy, pictures: () => pictures };

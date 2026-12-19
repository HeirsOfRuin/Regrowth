// One run as a chronicle: node trace.mjs <ash|dust|desert> <policy> <seed> [every=5] [dx=100]
// An aimed policy with species taken away: shrubland-chokecherry, forest-ponderosa+lupine.
// Every few years: layer covers, lost ground, fires, the compass, the leading
// species, the animals and what the policy sowed last.
import { play, indices, mean } from './sim.js';
import { POLICIES, aimedWithout } from './policies.js';
import { SPECIES_IDS } from './sections.js';
const [sec = 'ash', pol = 'forest', seed = '1', every = '5', dx = '100'] = process.argv.slice(2);
let last = null;
const [aim, without] = pol.split('-');
const policy = without ? aimedWithout(aim, without.split('+')) : POLICIES[pol];
const f = (v) => v.toFixed(2);
play(sec, +seed, (w) => (last = policy(w)), { dx: +dx, trace(w) {
  if (w.season !== 0 && !w.over) return;
  if (!w.over && (w.year - 1) % +every) return;
  const x = indices(w);
  const top = SPECIES_IDS.map((id) => [id, mean(w.cover[id])]).filter(([, v]) => v > 0.01).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id, v]) => `${id} ${f(v)}`).join(' ');
  console.log(`y${String(w.year - 1).padStart(2)} ground ${f(mean(w.gS))} shrub ${f(mean(w.sS))} canopy ${f(mean(w.cS))} lost ${f(x.lost)} fires ${w.fires} | ${Object.entries(x.compass).map(([k, v]) => k.slice(0, 4) + ' ' + f(v)).join(' ')} | ${top} | ${Object.entries(w.animals).map(([k, v]) => k + ' ' + f(v)).join(' ')} | sowed ${last?.seed?.sp ?? '-'}${w.year - 1 === w.trialYear ? '  <- trial year' : ''}`);
  if (w.over) console.log(JSON.stringify({ ...w.result, compass: undefined }), JSON.stringify(w.result.compass));
} });

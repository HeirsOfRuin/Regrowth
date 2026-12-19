// One run as a yearly chronicle: node trace.mjs <ash|dust> <policy> <seed> [dx]
import { play, indices } from './sim.js';
import { POLICIES } from './policies.js';
const [sec = 'ash', pol = 'reasoned', seed = '1', dx = '100'] = process.argv.slice(2);
const f = (v) => v.toFixed(2);
play(sec, +seed, POLICIES[pol], { dx: +dx, trace(w, act) {
  if (w.season !== 0 && !w.over) return;
  const x = indices(w), m = (g) => f(w.cover[g].reduce((a, b) => a + b, 0) / w.N);
  console.log(`y${String(w.year - 1).padStart(2)} cover ${f(x.cover)} lost ${f(x.lost)} soil ${x.soil.toFixed(1)} st ${f(x.structure)} nit ${f(x.nit)} | G ${m('G')} F ${m('F')} S ${m('S')} P ${m('P')} L ${m('L')} | pol ${f(w.animals.pol)} brd ${f(w.animals.brd)} grz ${f(w.animals.grz)} prd ${f(w.animals.prd)} | fires ${w.fires} burnt ${f(w.burnedTotal)}${w.year - 1 === w.trialYear ? '  <- trial year' : ''}`);
  if (w.over) console.log(JSON.stringify(w.result));
}});

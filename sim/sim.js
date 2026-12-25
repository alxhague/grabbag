// Balance simulator. Bots play whole runs on the engine that lives inside index.html.
//
//   node sim/sim.js                     win rates for each class, by how greedy the bot is
//   node sim/sim.js --runs 1000         more runs per row
//   node sim/sim.js --class wizard      one class only
//   node sim/sim.js --items knight      how strong each piece of gear, spell and charm is for a class
const E = require('./engine.js');
const arg = n => { const i = process.argv.indexOf('--' + n); return i < 0 ? null : process.argv[i + 1] || true; };
const RUNS = +arg('runs') || 300;
function rng32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// The chance that the next chip ends the turn.
const bombWorth = (S, c) => (c.v >= 3 && E.has(S, 'fuse') ? 2 : c.v);
function danger(S) {
  const pool = S.bag.length ? S.bag : S.discard; if (!pool.length) return 1;
  if (S.peek != null) { const p = S.bag.find(c => c.id === S.peek); if (p) return p.k === 'bomb' && S.bust + bombWorth(S, p) > S.turnLimit ? 1 : 0; }
  return pool.filter(c => c.k === 'bomb' && S.bust + bombWorth(S, c) > S.turnLimit).length / pool.length;
}

// The stand-in player: keeps drawing while the next chip is unlikely to bust, and knows about diamonds.
function keepDrawing(S, theta) {
  if (!E.canDraw(S)) return false;
  const f = E.forecast(S), d = danger(S);
  if (f.kills) return false;
  let th = theta; if (E.has(S, 'flask') && !S.used.flask) th = Math.max(th * 2.5, 0.3);
  if (S.gear) {
    const capA = S.gear.atk.track.length, capD = S.gear.def.track.length;
    if (S.fill.atk >= capA && (f.taken === 0 || S.fill.def >= capD)) return false;        // nothing left to gain
    if (d > 0) {
      const p = E.payoff(S);
      if (p.dodge && f.incoming > 0 && f.incoming > p.blk + 2) return false;              // standing on a dodge
      if (p.notes.atk.some(n => n.t === 'star') && f.taken <= 3 && d >= th / 3) return false;   // standing on a double hit
    }
  }
  return d < th;
}

function pickChips(S) {
  const o = S.offer, tot = { atk: 0, def: 0, fire: 0, frost: 0, bolt: 0 }, need = { fire: 0, frost: 0, bolt: 0 };
  for (const c of S.chips) { if (c.k === 'mana') { if (c.e !== 'any') tot[c.e] += c.v; } else if (c.k !== 'bomb') tot[c.k] += c.v; }
  if (S.spells) for (const sp of S.spells) for (const e of sp.need) need[e]++;
  const score = c => {
    if (c.spell) {   // worth learning if the bag could still turn the whole book over one and a half times
      const m = E.bookMath(S, c.spell);
      return Math.min(...Object.keys(m.need).filter(e => m.need[e]).map(e => (m.have[e] + m.have.any / 3) / m.need[e])) >= 1.5 ? 6 : 1;
    }
    if (c.k === 'mana') return c.e === 'any' ? c.v + 1.2 : c.v + 2 * need[c.e] / (tot[c.e] + 2);
    return c.v + (c.p ? 1 : 0) + (c.e ? 1.3 : 0) + (tot[c.k] <= tot[c.k === 'atk' ? 'def' : 'atk'] ? 0.6 : 0);
  };
  return o.opts.map((c, i) => [score(c), i]).sort((a, b) => b[0] - a[0]).slice(0, o.take).map(x => x[1]);
}
function pickFence(S) { const g = S.offer.groups; let best = -1; g.forEach((x, i) => { if (!x.p && !x.e && x.v <= 2 && (best < 0 || x.v < g[best].v)) best = i; }); return best < 0 ? null : best; }
function pickCamp(S) { const o = S.offer; if (S.maxHp - S.hp >= 10) return 'rest'; if (o.defuse >= 2) return 'defuse'; return o.sharpen.length ? 'sharpen' : 'rest'; }

// opt.setup(S) changes the run before it starts; opt.chest(S, opts) picks from a chest (null leaves it).
function playRun(seed, clsKey, theta, opt = {}) {
  const rng = rng32(seed), S = E.newRun(clsKey, rng), fights = [];
  if (opt.setup) { opt.setup(S); S.tally.turns = 0; E.startFight(S, rng); }   // start fight one again, now holding it
  for (let guard = 0; S.screen !== 'won' && S.screen !== 'lost' && guard < 1e5; guard++) {
    if (S.screen === 'fight') {
      const f = fights[S.at] || (fights[S.at] = { turns: 0 });
      while (keepDrawing(S, theta)) E.draw(S, rng);
      f.turns++;
      if (S.en.hp <= 0) { E.winFight(S, rng); continue; }
      const r = E.resolve(S); if (r.lost) break;
      if (r.dead) { E.winFight(S, rng); continue; }
      const a = E.enemyAct(S);
      if (a.dead) break;
      if (a.killed) { E.winFight(S, rng); continue; }
      E.endTurn(S, rng);
    } else if (S.screen === 'chips') E.takeChips(S, pickChips(S), rng);
    else if (S.screen === 'fence') E.fence(S, pickFence(S), rng);
    else if (S.screen === 'chest') E.takeChest(S, opt.chest ? opt.chest(S, S.offer.opts) : Math.floor(rng() * S.offer.opts.length), rng);
    else if (S.screen === 'fork') E.fork(S, Math.floor(rng() * S.offer.opts.length), rng);
    else if (S.screen === 'camp') E.camp(S, pickCamp(S), rng);
    else if (S.screen === 'smith') E.smith(S, Math.floor(rng() * S.offer.opts.length), rng);
    else if (S.screen === 'peddler') E.peddle(S, Math.floor(rng() * S.offer.opts.length), rng);
    else if (S.screen === 'gamble') { if (S.offer.result) E.advance(S, rng); else { const share = S.chips.filter(c => c.k === 'bomb').length / S.chips.length; E.gamble(S, Math.pow(1 - share, 3) > 0.42 && S.hp > 12, rng); } }
    else throw new Error('unknown screen ' + S.screen);
  }
  return { won: S.screen === 'won', at: S.at, hp: S.hp, tally: S.tally, fights };
}

function batch(clsKey, theta, opt, runs = RUNS) {
  let wins = 0, busts = 0, turns = 0, draws = 0;
  const died = E.PATH.map(() => 0), per = E.PATH.map(() => ({ n: 0, turns: 0 }));
  for (let i = 0; i < runs; i++) {
    const r = playRun(4000 + i, clsKey, theta, opt);
    if (r.won) wins++; else died[r.at]++;
    busts += r.tally.busts; turns += r.tally.turns; draws += r.tally.draws;
    r.fights.forEach((f, k) => { if (f) { per[k].n++; per[k].turns += f.turns; } });
  }
  return { win: wins / runs, bustsPerRun: busts / runs, chipsPerTurn: draws / turns, turnsPerRun: turns / runs, died: died.map(d => d / runs), per };
}
module.exports = { E, playRun, batch, keepDrawing, danger, rng32 };

if (require.main === module) {
  const pct = x => (100 * x).toFixed(0).padStart(3) + '%';
  const fights = E.PATH.map((p, i) => i).filter(i => E.isFight({ t: E.PATH[i][0] }));
  if (arg('items')) {
    // Start a run already holding one thing, take nothing from chests, and compare with the starting kit.
    const cls = arg('items') === true ? 'knight' : arg('items'), th = +arg('stop') || 0.1, none = () => null;
    const inst = key => ({ key, track: E.GEAR[key].track.slice(), stars: (E.GEAR[key].stars || []).slice() });
    const row = (label, setup) => console.log(`  ${label.padEnd(18)} ${pct(batch(cls, th, { chest: none, setup }).win)}`);
    console.log(`${cls}: win rate when the run starts with one extra thing (${RUNS} runs each, bot stops at a ${pct(th).trim()} bust chance, chests left shut)`);
    row('starting kit', null);
    if (E.CLASSES[cls].gear) for (const slot of ['atk', 'def']) {
      console.log(slot === 'atk' ? ' weapons' : ' armour');
      for (const k in E.GEAR) if (E.GEAR[k].slot === slot && k !== E.CLASSES[cls].gear[slot]) row(E.GEAR[k].name, S => { S.gear[slot] = inst(k); });
    } else {
      console.log(' spells');
      for (const k in E.SPELLS) if (!E.CLASSES[cls].spells.includes(k)) row(E.SPELLS[k].name, S => { S.spells.push({ key: k, need: E.SPELLS[k].need.slice(), pow: 1 }); });
    }
    console.log(' charms');
    for (const k in E.CHARMS) if (!(E.CHARMS[k].not || []).includes(cls)) row(E.CHARMS[k].name, S => { S.charms.push(k); if (k === 'locket') { S.maxHp += 8; S.hp += 8; } });
  } else {
    console.log(`${RUNS} runs per row. "Ends at" is the share of runs lost at each of the nine fights; "turns" is how long each fight lasts.`);
    for (const c of (arg('class') ? [arg('class')] : Object.keys(E.CLASSES))) {
      console.log(`\n${E.CLASSES[c].name}`);
      for (const th of [0.05, 0.1, 0.15, 0.2, 0.3]) {
        const b = batch(c, th);
        console.log(`  stops at ${pct(th)}: wins ${pct(b.win)}  busts/run ${b.bustsPerRun.toFixed(1)}  chips/turn ${b.chipsPerTurn.toFixed(1).padStart(4)}  turns/run ${b.turnsPerRun.toFixed(0)}` +
          `  | ends at ${fights.map(i => (100 * b.died[i]).toFixed(0)).join(' ')}  | turns ${fights.map(i => (b.per[i].n ? (b.per[i].turns / b.per[i].n).toFixed(1) : '-')).join(' ')}`);
      }
    }
  }
}

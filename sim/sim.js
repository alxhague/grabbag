// Balance simulator. Stand-in players play whole runs on the engine that lives inside index.html.
//
//   node sim/sim.js                     win rates for each class and each kind of player
//   node sim/sim.js --runs 1000         more runs per row
//   node sim/sim.js --class wizard      one class only
//   node sim/sim.js --items knight      how strong each piece of gear, spell and charm is for a class
//   node sim/sim.js --taps              where a turn's draws go: how many could bust, how many turns hold nothing to weigh
//                                       (no chip that could bust, no mark landed on, and no enemy rule putting a price on the turn)
//
// Three kinds of player:
//   never risks   draws only while no chip left in the bag could bust
//   judges        takes a risky chip when what a good chip would add outweighs what a bust would throw away.
//                 Its boldness is a number: 1 is even-handed about the next chip, 2 leans in, 0.5 hangs back.
//   flat          keeps drawing while the chance the next chip busts is under a fixed threshold, whatever is at stake
// All three stop on a killing blow, and all three weigh a mark the same way: standing on one (or on a closer, or an echo),
// they play the rest of the turn out a few times in their heads and stay put if stopping now comes out ahead.
const E = require('./engine.js');
const arg = n => { const i = process.argv.indexOf('--' + n); return i < 0 ? null : process.argv[i + 1] || true; };
const RUNS = +arg('runs') || 300, HP = 2;   // HP: how many points of damage dealt one point of your own health is worth to the judging player
function rng32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// The chance that the next chip ends the turn: a bomb that overfills the bust row, or a volatile chip when the row is already full.
const bombWorth = (S, c) => (c.v >= 3 && E.has(S, 'fuse') ? 2 : c.v);
const busts = (S, c) => (c.k === 'bomb' ? S.bust + bombWorth(S, c) > S.turnLimit : c.p === 'volatile' && S.bust + 1 > S.turnLimit);
function danger(S) {
  const pool = S.bag.length ? S.bag : S.discard; if (!pool.length) return 1;
  if (S.peek != null) { const p = S.bag.find(c => c.id === S.peek); if (p) return busts(S, p) ? 1 : 0; }
  return pool.filter(c => busts(S, c)).length / pool.length;
}

// What you are standing on that another chip could take away: a mark, a closer, or a spell waiting to echo. '' if nothing.
function standing(S) {
  const p = E.payoff(S);
  const banker = p.banker ? 'b' + S.last : '';
  if (S.spells) return (p.echo.list.length ? 'e' + p.echo.list.join('.') : '') + banker;
  return (p.mark.atk ? 'a' + p.fill.atk : '') + (p.mark.def ? 'd' + p.fill.def : '') + (p.closer ? 'c' + S.last : '') + banker;
}
// How a turn comes out, as one number: damage dealt, plus your own health gained or lost (each point worth HP points of damage).
const LOOKS = 10;
function outcome(T, en0, hp0) {
  const r = E.resolve(T);
  if (!r.dead && !r.lost) E.enemyAct(T);
  return (en0 - Math.max(0, T.en.hp)) + HP * (T.hp - hp0) + (r.shrunk ? 3 : 0) + (r.banked ? 2 : 0);
}
// Stay on what you are standing on? Compare stopping now with drawing on until something could bust you.
// `always` makes the comparison even with nothing underfoot: a Reckless chip drawn last asks the same question the other way round.
function holds(S, think, always) {
  if (!think || !(always || standing(S))) return false;
  const snap = JSON.stringify(S), en0 = S.en.hp, hp0 = S.hp;
  const now = outcome(JSON.parse(snap), en0, hp0);
  let sum = 0;
  for (let i = 0; i < LOOKS; i++) {
    const T = JSON.parse(snap);
    do E.draw(T, think); while (E.canDraw(T) && danger(T) === 0 && !E.forecast(T).kills);
    sum += outcome(T, en0, hp0);
  }
  return now >= sum / LOOKS;
}

// With the kill in hand, a chip that cannot bust and cannot take the kill away is free gold: draw it while the purse has room.
const greedy = (S, f) => f.kills && danger(S) === 0 && !standing(S) && S.gear && !S.el.atk.length && E.purse(S, f.left).coins < E.CFG.purse;

// The judging player. `bold` 0 never risks a bust. `think` is the dice it uses to look ahead when it stands on a mark.
function judges(S, bold, think) {
  if (!E.canDraw(S)) return false;
  const f = E.forecast(S); if (f.kills) return greedy(S, f);
  if (holds(S, think)) return false;
  // an enemy whose attack grows with every chip from here on: is stopping now better than drawing on?
  const temper = E.trait(S, 'temper'); if (think && temper && S.drawn >= temper.at && E.intent(S).t === 'atk' && holds(S, think, true)) return false;
  const d = danger(S); if (d === 0) return true;
  if (think && E.payoff(S).reckless) return !holds(S, think, true);   // one more chip makes the last one count: worth the risk?
  if (!bold) return false;
  const pool = S.bag.length ? S.bag : S.discard, raw = E.attackNow(S);
  // what a bust throws away: a Wizard's health, or everyone else's whole turn
  const cost = S.spells ? HP * E.CLASSES[S.cls].backlash : f.dealt + HP * (raw - f.taken);
  // what a good chip adds, averaged over the bag: damage, and block only while something is still getting through
  const step = k => E.worth(S.gear[k], S.fill[k] + 1) - E.worth(S.gear[k], S.fill[k]);
  let gain = 0;
  for (const c of pool) if (c.k !== 'bomb') {
    if (S.spells) gain += 2 * c.v + (f.taken > 0 ? 1 : 0);
    else if (c.k === 'atk') gain += step('atk') * c.v;
    else if (f.taken > 0) gain += HP * Math.min(f.taken, step('def') * c.v);
  }
  return d * cost < bold * gain / pool.length;
}

// The flat player.
function flat(S, theta, think) {
  if (!E.canDraw(S)) return false;
  const f = E.forecast(S);
  if (f.kills) return greedy(S, f);
  if (holds(S, think)) return false;
  if (think && danger(S) > 0 && E.payoff(S).reckless) return !holds(S, think, true);
  return danger(S) < (E.has(S, 'flask') && !S.used.flask ? Math.max(theta * 2.5, 0.3) : theta);
}
const keepDrawing = (S, who, think) => (who.theta != null ? flat(S, who.theta, think) : judges(S, who.bold, think));

function pickChips(S) {
  const o = S.offer, tot = { atk: 0, def: 0, fire: 0, frost: 0, bolt: 0 }, need = { fire: 0, frost: 0, bolt: 0 };
  for (const c of S.chips) { if (c.k === 'mana') { if (c.e !== 'any') tot[c.e] += c.v; } else if (c.k !== 'bomb') tot[c.k] += c.v; }
  if (S.spells) for (const sp of S.spells) for (const e of sp.need) need[e]++;
  const score = c => {
    if (c.spell) {   // worth learning if the bag could still turn the whole book over one and a half times
      const m = E.bookMath(S, c.spell);
      return Math.min(...Object.keys(m.need).filter(e => m.need[e]).map(e => (m.have[e] + m.have.any / 3) / m.need[e])) >= 1.5 ? 6 : 1;
    }
    const power = { volatile: -4, reckless: -1.5, twin: 1, banker: 0.5 }[c.p];   // what a power is worth on top of the number, roughly
    if (c.k === 'mana') return (c.e === 'any' ? c.v + 1.2 : c.v + 2 * need[c.e] / (tot[c.e] + 2)) + (power || 0);
    // an element is worth a little more when the bag holds a different one for it to react with
    const meets = c.e && S.chips.some(x => x.k !== 'mana' && x.e && x.e !== c.e) && !S.chips.some(x => x.k !== 'mana' && x.e === c.e);
    return c.v + (power != null ? power : c.p ? 1 : 0) + (c.e ? 1.3 : 0) + (meets ? 0.5 : 0) + (tot[c.k] <= tot[c.k === 'atk' ? 'def' : 'atk'] ? 0.6 : 0);
  };
  return o.opts.map((c, i) => [score(c), i]).sort((a, b) => b[0] - a[0]).slice(0, o.take).map(x => x[1]);
}
// At the market: patch up when hurt, then a charm, then throw out plain low chips, then the best chips gold will buy.
function shop(S) {
  const items = S.offer.items, at = kind => items.findIndex(it => it.kind === kind && !it.sold), can = i => i >= 0 && S.gold >= items[i].price;
  let i = at('patch'); if (can(i) && S.maxHp - S.hp >= items[i].n) E.buy(S, i);
  i = at('charm'); if (can(i)) E.buy(S, i);
  i = at('spell'); if (can(i)) { const m = E.bookMath(S, items[i].key); if (Math.min(...Object.keys(m.need).filter(e => m.need[e]).map(e => (m.have[e] + m.have.any / 3) / m.need[e])) >= 1.5) E.buy(S, i); }
  i = at('cut');
  for (let n = 0; n < 3 && can(i) && S.gear; n++) {
    const g = E.chipGroups(S).find(g => !g.p && !g.e && g.v === 1); if (!g) break;
    E.buy(S, i, g);
  }
  const chips = items.map((it, j) => [it, j]).filter(([it]) => it.kind === 'chip').sort((a, b) => (b[0].chip.v + (b[0].chip.p || b[0].chip.e ? 1 : 0)) - (a[0].chip.v + (a[0].chip.p || a[0].chip.e ? 1 : 0)));
  for (const [, j] of chips) if (can(j)) E.buy(S, j);
}
function pickFence(S) { const g = S.offer.groups; let best = -1; g.forEach((x, i) => { if (!x.p && !x.e && x.v <= 2 && (best < 0 || x.v < g[best].v)) best = i; }); return best < 0 ? null : best; }
function pickCamp(S) { const o = S.offer; if (S.maxHp - S.hp >= 10) return 'rest'; if (o.defuse >= 2) return 'defuse'; return o.sharpen.length ? 'sharpen' : 'rest'; }

const newAct = () => ({ turns: 0, draws: 0, busts: 0, dealt: 0, took: 0, risky: 0, quiet: 0, dull: 0, stood: 0, held: 0, calm: 0, idle: 0, kills: 0, lapped: 0, asked: 0, reacts: 0, lit: 0 });

// who: { bold } or { theta }. opt.setup(S) changes the run before it starts; opt.chest(S, opts) picks from a chest (null leaves it).
function playRun(seed, clsKey, who, opt = {}) {
  const rng = rng32(seed), think = opt.blind ? null : rng32(seed + 99991), S = E.newRun(clsKey, rng), acts = [0, 1, 2].map(newAct);
  if (opt.setup) { opt.setup(S); S.tally.turns = 0; E.startFight(S, rng); }   // start fight one again, now holding it
  for (let guard = 0; S.screen !== 'won' && S.screen !== 'lost' && guard < 1e5; guard++) {
    if (S.screen === 'fight') {
      const a = acts[S.path[S.at].act], foe0 = S.en.hp, me0 = S.hp, calm = E.intent(S).t !== 'atk'; let risky = 0, stood = 0, on = '';
      // the enemy's own rule gives this turn something to weigh: a thief takes the chip you end on, a soft belly doubles what a bust throws away
      const temper = E.trait(S, 'temper'); let asked = !!E.trait(S, 'thief') || E.wound(S) > 1;
      for (;;) {
        const was = on; on = E.canDraw(S) ? standing(S) : '';
        if (on && on !== was) stood++;                             // landed on something worth stopping for
        if (temper && !calm && S.drawn >= temper.at && E.canDraw(S)) asked = true;   // every chip from here adds to its attack
        if (!keepDrawing(S, who, think)) break;
        const d = danger(S), ev = E.draw(S, rng); a.draws++; a.reacts += ev.reacts.length;
        if (d > 0) risky++;                                        // a chip that could have ended the turn
        if (calm && ev.chip && ev.chip.k === 'def') a.idle++;      // block drawn with nothing to block
      }
      a.turns++; if (S.reacted.length) a.lit++; a.risky += risky; a.stood += stood; if (!risky) a.quiet++; if (!risky && !stood && !asked) a.dull++; if (asked) a.asked++; if (calm) a.calm++; if (S.busted) a.busts++;
      if (!S.busted && S.en.hp > 0 && standing(S)) a.held++;       // stopped on a mark, a closer or an echo
      if (S.gear && !S.busted && ['atk', 'def'].some(k => S.fill[k] > S.gear[k].track.length)) a.lapped++;
      const tally = () => { a.dealt += foe0 - Math.max(0, S.en.hp); a.took += me0 - S.hp; }, won = () => { a.kills++; E.winFight(S, rng); };
      if (S.en.hp <= 0) { tally(); won(); continue; }
      const r = E.resolve(S); if (r.lost) { tally(); break; }
      if (r.dead) { tally(); won(); continue; }
      const x = E.enemyAct(S); tally();
      if (x.dead) break;
      if (x.killed) { won(); continue; }
      E.endTurn(S, rng);
    } else if (S.screen === 'chips') E.takeChips(S, pickChips(S), rng);
    else if (S.screen === 'fence') E.fence(S, pickFence(S), rng);
    else if (S.screen === 'chest') E.takeChest(S, opt.chest ? opt.chest(S, S.offer.opts) : Math.floor(rng() * S.offer.opts.length), rng);
    else if (S.screen === 'fork') E.fork(S, Math.floor(rng() * S.offer.opts.length), rng);
    else if (S.screen === 'camp') E.camp(S, pickCamp(S), rng);
    else if (S.screen === 'market') { if (!opt.thrifty) shop(S); E.leaveMarket(S, rng); }
    else if (S.screen === 'smith') E.smith(S, Math.floor(rng() * S.offer.opts.length), rng);
    else if (S.screen === 'peddler') E.peddle(S, Math.floor(rng() * S.offer.opts.length), rng);
    else if (S.screen === 'gamble') { if (S.offer.result) E.advance(S, rng); else { const share = S.chips.filter(c => c.k === 'bomb').length / S.chips.length; E.gamble(S, Math.pow(1 - share, 3) > 0.42 && S.hp > 12, rng); } }
    else throw new Error('unknown screen ' + S.screen);
  }
  return { won: S.screen === 'won', at: S.at, turns: S.tally.turns, gold: S.tally.gold, acts };
}

function batch(clsKey, who, opt, runs = RUNS) {
  let wins = 0, turns = 0, gold = 0;
  const died = E.PATH.map(() => 0), acts = [0, 1, 2].map(newAct);
  for (let i = 0; i < runs; i++) {
    const r = playRun(4000 + i, clsKey, who, opt);
    if (r.won) { wins++; gold += r.gold; } else died[r.at]++;
    turns += r.turns; r.acts.forEach((a, k) => { for (const key in a) acts[k][key] += a[key]; });
  }
  return { win: wins / runs, turns: turns / runs, gold: wins ? gold / wins : 0, died: died.map(d => d / runs), acts };
}
const PLAYERS = [['never risks', { bold: 0 }], ['judges, 0.5', { bold: 0.5 }], ['judges, 1', { bold: 1 }], ['judges, 2', { bold: 2 }], ['judges, 4', { bold: 4 }], ['flat 10%', { theta: 0.1 }]];
module.exports = { E, playRun, batch, judges, flat, danger, standing, holds, rng32, PLAYERS };

if (require.main === module) {
  const pct = x => (100 * x).toFixed(0).padStart(3) + '%', f1 = x => x.toFixed(1);
  const fights = E.PATH.map((p, i) => i).filter(i => E.isFight({ t: E.PATH[i][0] }));
  const best = cls => +arg('bold') || (cls === 'wizard' ? 0.5 : 2);   // the boldness each class does best with
  if (arg('taps')) {
    // Where a turn's draws go. A game of pushing your luck wants most turns to hold a real choice.
    console.log(`${RUNS} runs per class, the judging player. "Could bust" counts the chips drawn while something left in the bag would have ended the turn.`);
    for (const c of (arg('class') ? [arg('class')] : Object.keys(E.CLASSES))) {
      const b = batch(c, { bold: best(c) });
      console.log(`\n${E.CLASSES[c].name}, judging at ${best(c)}, wins ${pct(b.win).trim()}`);
      b.acts.forEach((a, i) => console.log(`  act ${i + 1}  ${f1(a.draws / a.turns).padStart(4)} chips a turn, ${f1(a.risky / a.turns)} could bust, ${f1(a.stood / a.turns)} landings on a mark  | turns with no risky chip ${pct(a.quiet / a.turns)}, with nothing to weigh ${pct(a.dull / a.turns)}  | stopped on a mark ${pct(a.held / a.turns)}  | the enemy's rule asking something ${pct(a.asked / a.turns)}  | turns with a reaction ${pct(a.lit / a.turns)}  | killing turns ${pct(a.kills / a.turns)}` +
        `  | enemy not attacking ${pct(a.calm / a.turns)}` + (E.CLASSES[c].gear ? `, ${f1(a.idle / Math.max(1, a.calm))} blue chips drawn on those turns  | past the first lap ${pct(a.lapped / a.turns)}` : '')));
    }
  } else if (arg('items')) {
    // Start a run already holding one thing, leave the chests shut, and compare with the starting kit.
    const cls = arg('items') === true ? 'knight' : arg('items'), who = { bold: best(cls) }, none = () => null;
    const inst = E.gearInst;
    const row = (label, setup) => console.log(`  ${label.padEnd(18)} ${pct(batch(cls, who, { chest: none, setup }).win)}`);
    console.log(`${cls}: win rate when the run starts with one extra thing (${RUNS} runs each, the judging player at ${who.bold}, chests left shut)`);
    row('starting kit', null);
    if (E.CLASSES[cls].gear) for (const slot of ['atk', 'def']) {
      console.log(slot === 'atk' ? ' weapons' : ' armour');
      for (const k in E.GEAR) if (E.GEAR[k].slot === slot && !E.STARTERS.includes(k)) row(E.GEAR[k].name, S => { S.gear[slot] = inst(k); });
    } else {
      console.log(' spells');
      for (const k in E.SPELLS) if (!E.CLASSES[cls].spells.includes(k)) row(E.SPELLS[k].name, S => { S.spells.push({ key: k, need: E.SPELLS[k].need.slice(), pow: 1 }); });
    }
    console.log(' charms');
    for (const k in E.CHARMS) if (!(E.CHARMS[k].not || []).includes(cls)) row(E.CHARMS[k].name, S => { S.charms.push(k); if (k === 'locket') { S.maxHp += E.CFG.locket; S.hp += E.CFG.locket; } });
  } else {
    console.log(`${RUNS} runs per row. "Lost at" is the share of runs that end at each of the nine fights.`);
    for (const c of (arg('class') ? [arg('class')] : Object.keys(E.CLASSES))) {
      console.log(`\n${E.CLASSES[c].name}`);
      for (const [label, who] of PLAYERS) {
        const b = batch(c, who);
        console.log(`  ${label.padEnd(12)} wins ${pct(b.win)}  turns ${f1(b.turns).padStart(4)}  | per act: ` +
          b.acts.map(a => `${f1(a.draws / a.turns).padStart(4)} chips, busts ${pct(a.busts / a.turns)}, deals ${f1(a.dealt / a.turns).padStart(4)}`).join(' | ') +
          `  | lost at ${fights.map(i => (100 * b.died[i]).toFixed(0)).join(' ')}`);
      }
    }
  }
}

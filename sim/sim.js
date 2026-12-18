// Balance simulator. Bots play whole runs on the engine inside index.html.
//
//   node sim/sim.js              the tables below, 400 runs per row
//   node sim/sim.js --runs 1000  more runs per row
//   node sim/sim.js --deep       also run the slower look-ahead bot
//
// The main bot is a stand-in for a person with a simple rule: keep drawing while the
// chance that the next chip busts you is under a fixed threshold.
const E = require('./engine.js');

const arg = name => { const i = process.argv.indexOf('--' + name); return i < 0 ? null : process.argv[i + 1] || true; };
const RUNS = +arg('runs') || 400;

function rng32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ── players ────────────────────────────────────────────────────────────────

// Nothing left to gain this turn: the kill is on the board, or the gear that matters is full.
function done(S) {
  const f = E.forecast(S), capA = E.GEAR[S.gear.atk].track.length, capD = E.GEAR[S.gear.def].track.length;
  return f.kills || (S.fill.atk >= capA && (f.blk >= f.incoming || S.fill.def >= capD));
}

// Share of the chips still in the bag that would bust you right now.
function danger(S) {
  const pool = S.bag.length ? S.bag : S.discard;
  return pool.filter(c => c.k === 'bomb' && S.bust + c.v > S.turnLimit).length / pool.length;
}

const threshold = theta => S => !done(S) && danger(S) < theta;

// Looks `depth` chips ahead and compares stopping with drawing. Slow; values health at `wH` damage.
function lookahead(depth, wH = 2.5) {
  return S => {
    const tA = E.GEAR[S.gear.atk].track, tD = E.GEAR[S.gear.def].track, it = E.intent(S);
    const incoming = it.t === 'atk' ? it.n : 0, keepRule = S.rules.bust === 'keep', w = wH * (2 - S.hp / S.maxHp);
    const V = (fa, fd) => {
      const dmg = fa ? tA[fa - 1] : 0, blk = fd ? tD[fd - 1] : 0;
      const dealt = Math.max(0, Math.min(S.en.hp, dmg - S.en.block)), kills = dealt >= S.en.hp, taken = kills ? 0 : Math.max(0, incoming - blk);
      return dealt - taken * w + (kills ? 3 : 0) - (taken >= S.hp ? 500 : 0);
    };
    const types = [], index = new Map();
    const count = (c, where) => { const key = c.k + c.v + (c.p || ''); if (!index.has(key)) { index.set(key, types.length); types.push({ k: c.k, v: c.v, p: c.p, bag: 0, dis: 0 }); } types[index.get(key)][where]++; };
    S.bag.forEach(c => count(c, 'bag')); S.discard.forEach(c => count(c, 'dis'));
    const T = types.length, none = new Array(T).fill(0), last = E.lastChip(S), bombs = S.lanes.bomb;
    const closer = last && last.p === 'closer' ? last : null;
    const stop = st => { let fa = st.fa, fd = st.fd; const c = st.cl >= 0 ? types[st.cl] : st.cl === -2 ? closer : null; if (c) { if (c.k === 'atk') fa = Math.min(tA.length, fa + c.v); else fd = Math.min(tD.length, fd + c.v); } return V(fa, fd); };
    const bust = st => (keepRule ? Math.max(V(st.fa, 0), V(0, st.fd)) : V(0, 0));
    const apply = (st, i) => {
      const t = types[i], n = { fa: st.fa, fd: st.fd, bust: st.bust, lb: st.lb, cl: -1, bag: st.bag.slice(), dis: st.dis, n: st.n - 1, nd: st.nd, left: st.left - 1, busted: false };
      n.bag[i]--;
      if (t.k === 'bomb') { n.bust += t.v; n.lb = t.v; n.busted = n.bust > S.turnLimit; }
      else {
        if (t.k === 'atk') n.fa = Math.min(tA.length, n.fa + t.v); else n.fd = Math.min(tD.length, n.fd + t.v);
        if (t.p === 'closer') n.cl = i;
        if (t.p === 'douse' && n.bust > 0) { n.bust -= Math.min(n.bust, n.lb || 1); n.lb = n.bust > 0 ? 1 : 0; }
      }
      return n;
    };
    const memo = new Map();
    const drawValue = st => {
      if (st.n === 0) { if (st.nd === 0 || S.rules.refill) return -Infinity; st = Object.assign({}, st, { bag: st.dis, dis: none, n: st.nd, nd: 0 }); }
      let total = 0;
      for (let i = 0; i < T; i++) if (st.bag[i] > 0) { const s2 = apply(st, i); total += st.bag[i] / st.n * (s2.busted ? bust(s2) : best(s2)); }
      return total;
    };
    const best = st => {
      const s = stop(st); if (st.left <= 0) return s;
      const key = st.bag.join() + '|' + st.fa + '|' + st.fd + '|' + st.bust + '|' + st.cl + '|' + st.lb + '|' + st.nd;
      if (!memo.has(key)) memo.set(key, Math.max(s, drawValue(st)));
      return memo.get(key);
    };
    const now = { fa: S.fill.atk, fd: S.fill.def, bust: S.bust, lb: bombs.length ? bombs[bombs.length - 1].v : 0, cl: closer ? -2 : -1, bag: types.map(t => t.bag), dis: types.map(t => t.dis), n: S.bag.length, nd: S.discard.length, left: depth };
    const peek = S.peek != null && S.bag.find(c => c.id === S.peek);
    const next = peek ? apply(now, index.get(peek.k + peek.v + (peek.p || ''))) : null;
    return (peek ? (next.busted ? bust(next) : best(next)) : drawValue(now)) > stop(now) + 1e-9;
  };
}

// ── one run ────────────────────────────────────────────────────────────────

// Takes the biggest chips on offer, leaning toward whichever colour is behind.
function pickChips(S) {
  const total = { atk: 0, def: 0 };
  for (const c of S.chips) if (c.k !== 'bomb') total[c.k] += c.v;
  const score = o => o.v + (o.p ? 1 : 0) + (total[o.k] <= total[o.k === 'atk' ? 'def' : 'atk'] ? 0.6 : 0);
  return S.offer.opts.map((o, i) => [score(o), i]).sort((a, b) => b[0] - a[0]).slice(0, S.offer.take).map(x => x[1]);
}

// gear: { atk, def } forces a choice ('' keeps the starting gear); anything left out is picked at random.
function playRun(seed, keepDrawing, rules, gear = {}) {
  const rng = rng32(seed), S = E.newRun(rules), fights = [];
  E.startFight(S);
  for (let guard = 0; S.screen !== 'won' && S.screen !== 'lost' && guard < 1e5; guard++) {
    if (S.screen === 'fight') {
      const f = fights[S.fight] || (fights[S.fight] = { turns: 0, taken: 0 });
      while (E.canDraw(S) && keepDrawing(S)) E.draw(S, rng);
      let keep = null;
      if (S.busted && S.rules.bust === 'keep') { const p = E.payoff(S), it = E.intent(S); keep = Math.min(it.t === 'atk' ? it.n : 0, p.blk) * 2 > p.dmg ? 'def' : 'atk'; }
      f.turns++;
      if (E.resolve(S, keep).dead) { E.winFight(S, rng); continue; }
      const a = E.enemyAct(S); f.taken += a.taken;
      if (a.dead) break;
      E.endTurn(S);
    } else if (S.screen === 'chips') E.takeChips(S, pickChips(S), rng);
    else if (S.screen === 'gear') { const want = gear[S.offer.slot]; E.takeGear(S, want == null ? S.offer.opts[Math.floor(rng() * S.offer.opts.length)] : want || null, rng); }
    else E.camp(S, S.hp <= S.maxHp - 8 ? 'rest' : 'purge', rng);
  }
  return { won: S.screen === 'won', fight: S.fight, tally: S.tally, fights };
}

function batch(keepDrawing, rules, gear, runs = RUNS) {
  const n = E.ENEMIES.length, per = E.ENEMIES.map(() => ({ seen: 0, turns: 0, taken: 0, died: 0 }));
  let wins = 0, busts = 0, turns = 0, draws = 0;
  for (let i = 0; i < runs; i++) {
    const r = playRun(9000 + i, keepDrawing, rules, gear);
    if (r.won) wins++; else per[Math.min(r.fight, n - 1)].died++;
    busts += r.tally.busts; turns += r.tally.turns; draws += r.tally.draws;
    r.fights.forEach((f, k) => { if (f) { per[k].seen++; per[k].turns += f.turns; per[k].taken += f.taken; } });
  }
  return { win: wins / runs, bustsPerRun: busts / runs, bustPerTurn: busts / turns, chipsPerTurn: draws / turns, turnsPerRun: turns / runs, per, runs };
}

// ── reports ────────────────────────────────────────────────────────────────

const pct = x => (100 * x).toFixed(0).padStart(3) + '%';
const col = (s, w) => String(s).padEnd(w);
const RULES = { stun: { refill: true, bust: 'stun' }, keep: { refill: true, bust: 'keep' }, 'discard pile': { refill: false, bust: 'stun' } };

console.log(`${RUNS} runs per row. Gear swaps are taken at random unless a table says otherwise.\n`);

console.log('1. How much risk pays? (stop drawing once the chance of busting on the next chip reaches the threshold)\n');
console.log(col('threshold', 11) + Object.keys(RULES).map(k => col(k + ': win  busts/run', 28)).join(''));
for (const theta of [0.05, 0.1, 0.15, 0.2, 0.3]) {
  console.log(col(pct(theta), 11) + Object.values(RULES).map(r => { const b = batch(threshold(theta), r); return col(`${pct(b.win)}   ${b.bustsPerRun.toFixed(1)}`, 28); }).join(''));
}

console.log('\n2. Gear, default rules: win rate for the 10% player and the 18% player\n');
const A = ['', 'dagger', 'hammer'], D = ['', 'buckler', 'plate'];
console.log(col('', 12) + D.map(d => col(d || 'shield', 16)).join(''));
for (const a of A) console.log(col(a || 'sword', 12) + D.map(d => col(`${pct(batch(threshold(0.1), RULES.stun, { atk: a, def: d }).win)} ${pct(batch(threshold(0.18), RULES.stun, { atk: a, def: d }).win)}`, 16)).join(''));

console.log('\n3. Fight by fight, default rules, 10% player\n');
const b = batch(threshold(0.1), RULES.stun);
console.log(col('fight', 12) + col('turns', 8) + col('damage taken', 15) + 'runs ending here');
b.per.forEach((f, k) => console.log(col(E.ENEMIES[k].name, 12) + col(f.seen ? (f.turns / f.seen).toFixed(1) : '-', 8) + col(f.seen ? (f.taken / f.seen).toFixed(1) : '-', 15) + pct(f.died / b.runs)));
console.log(`\nA run is about ${b.turnsPerRun.toFixed(0)} turns and ${(b.turnsPerRun * b.chipsPerTurn).toFixed(0)} chips drawn (${b.chipsPerTurn.toFixed(1)} a turn).`);

if (arg('deep')) {
  const runs = Math.min(RUNS, 200);
  console.log(`\n4. Look-ahead bot, three chips deep (${runs} runs per row)\n`);
  console.log(col('rules', 16) + col('win', 7) + 'busts per turn');
  for (const [name, r] of Object.entries(RULES)) { const d = batch(lookahead(3), r, {}, runs); console.log(col(name, 16) + col(pct(d.win), 7) + pct(d.bustPerTurn)); }
}

// Taps through whole runs in a real browser and checks what is on screen against the engine after every tap.
//
//   npm i --no-save playwright && npx playwright install chromium
//   node test/play.js            two runs with each class, then leaving a run and coming back to it, then holding Draw
//   RUNS=5 node test/play.js     more of them
//
// PLAYWRIGHT=/path/to/playwright and CHROME=/path/to/chrome point it at existing installs.
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const RUNS = +(process.env.RUNS || 2), THETA = 0.12;

// Everything the screen shows that the engine also knows. Runs inside the page.
const mismatches = () => {
  const S = __grabbag.state(), E = Engine, out = [], text = id => document.getElementById(id).textContent, num = id => parseInt(text(id), 10);
  const count = sel => document.querySelectorAll(sel).length;
  if (num('meHp') !== S.hp) out.push(`health shows ${text('meHp')}, engine says ${S.hp}`);
  if (num('gold') !== S.gold) out.push(`gold shows ${text('gold')}, engine says ${S.gold}`);
  if (S.screen === 'fight') {
    const p = E.payoff(S);
    if (num('foeHp') !== S.en.hp) out.push(`enemy health shows ${text('foeHp')}, engine says ${S.en.hp}`);
    if (num('val-bomb') !== S.bust) out.push(`bust row shows ${text('val-bomb')}, engine says ${S.bust}`);
    if (count('.lane.bust .slot:not(.boom)') !== S.turnLimit) out.push(`bust row draws ${count('.lane.bust .slot:not(.boom)')} spaces, engine says ${S.turnLimit}`);   // Steam and the enemy both change its length
    if (count('[data-lane="bomb"] .pill') !== S.lanes.bomb.length) out.push('bombs in the bust row');
    if (count('#charms .charm') !== S.charms.length) out.push('charms');
    // the enemy: what its attack is worth right now (a trait can move it as you draw), its block, its rule and what it has pocketed
    const plan = E.intent(S), rule = E.ENEMIES[S.en.key].trait, shown = document.querySelector('#plan .num').textContent.trim();
    if (plan.t === 'atk' && parseInt(shown, 10) !== E.attackNow(S)) out.push(`its attack shows ${shown}, engine says ${E.attackNow(S)}`);
    if ((num('foeBlk') || 0) !== S.en.block) out.push(`its block shows ${text('foeBlk')}, engine says ${S.en.block}`);
    if (!!document.querySelector('#plan .trait') !== !!rule) out.push('the enemy\'s rule should show under its plan');
    if (count('#plan .trait .chip') !== S.en.loot.length) out.push(`${count('#plan .trait .chip')} pocketed chips shown, engine says ${S.en.loot.length}`);
    const purse = E.purse(S);   // the coins this enemy has given up so far
    if (count('.lane.purse .coins .coin.on') !== purse.coins || num('val-purse') !== purse.coins) out.push(`purse shows ${count('.lane.purse .coins .coin.on')} coins, engine says ${purse.coins}`);
    if (S.spells) {
      const lit = S.spells.reduce((a, sp, i) => a + (S.book[i].done ? sp.need.length : S.book[i].got.filter(Boolean).length), 0);
      if (num('val-def') !== S.blk) out.push(`block shows ${text('val-def')}, engine says ${S.blk}`);
      if (count('.lane.book .pip.on') !== lit) out.push(`${count('.lane.book .pip.on')} slots lit, engine says ${lit}`);
      if (count('.lane.book .spell') !== S.spells.length) out.push('spell rows');
      // a spell with a diamond shows it, dimmed once it has echoed this fight; the ones waiting to echo are lit
      if (count('.lane.book .pip.echo') !== S.spells.filter(E.echoes).length) out.push('diamonds on the spells');
      if (count('.lane.book .pip.echo.used') !== S.spent.spells.filter(i => E.echoes(S.spells[i])).length) out.push('used diamonds on the spells');
      if (count('.lane.book .spell.echo') !== (S.busted ? 0 : p.echo.list.length)) out.push(`${count('.lane.book .spell.echo')} spells waiting to echo, engine says ${p.echo.list.length}`);
    } else {
      if (!S.busted && num('val-atk') !== p.dmg) out.push(`damage shows ${text('val-atk')}, engine says ${p.dmg}`);
      if (!S.busted && num('val-def') !== p.blk) out.push(`block shows ${text('val-def')}, engine says ${p.blk}`);
      for (const k of ['atk', 'def']) {   // a full track starts another lap, and only the lap in play is drawn
        const n = S.gear[k].track.length, lap = S.fill[k] > 0 ? Math.floor((S.fill[k] - 1) / n) : 0, clip = x => Math.max(0, Math.min(n, x - lap * n));
        if (count(`[data-lane="${k}"] .pill:not(.maybe)`) !== S.lanes[k].filter(c => clip(c.b) > clip(c.a)).length) out.push(`chips in the ${k} track`);
        if (count(`[data-lane="${k}"] .slot.on`) !== clip(p.fill[k])) out.push(`spaces lit in the ${k} track`);
        if (!!document.querySelector(`[data-lane="${k}"] .tg.lap`) !== lap > 0) out.push(`lap label on the ${k} track`);
        if (count(`[data-lane="${k}"] .pill.void`) !== (!S.busted && p.reckless && p.reckless.k === k ? 1 : 0)) out.push(`a Reckless chip drawn last should show hollow on the ${k} track`);
        // marks: every lap shows the same ones, a used one is dimmed, and the one you stand on is named beside the gear
        const inst = S.gear[k], lane = document.querySelector(`[data-lane="${k}"]`), kinds = ['star', 'heart', 'drop'];
        const drawn = [...lane.querySelectorAll('.slot')].map(el => (kinds.find(t => el.classList.contains(t)) || '') + (el.classList.contains('used') ? '!' : '')).join(',');
        const want = inst.track.map((v, i) => { const m = inst.marks.find(x => x.at === i); return m ? m.t + (S.spent[k].includes(i) ? '!' : '') : ''; }).join(',');
        if (drawn !== want) out.push(`marks on the ${k} track: ${drawn} drawn, engine says ${want}`);
        if (!S.busted && !!lane.querySelector('.tg.star') !== (p.mark[k] === 'star')) out.push(`diamond label on the ${k} track`);
        if (!S.busted && !!lane.querySelector('.tg.heal') !== (p.mark[k] === 'heart')) out.push(`heart label on the ${k} track`);
      }
    }
  }
  if (document.getElementById('sheet').classList.contains('on') !== (S.screen !== 'fight')) out.push(`sheet is wrong for screen ${S.screen}`);
  if (document.documentElement.scrollHeight > innerHeight + 1) out.push('page is taller than the screen');
  if (innerWidth > visualViewport.width + 1) out.push('page is laid out wider than the screen');
  if (document.getElementById('ctl').getBoundingClientRect().bottom > innerHeight + 1) out.push('the buttons run off the bottom of the screen');
  return out;
};

// The stand-in player's view of a fight. Runs inside the page.
const view = theta => {
  const S = __grabbag.state(), E = Engine;
  if (S.screen !== 'fight') return { screen: S.screen, offer: S.offer, at: S.at, hp: S.hp };
  const worth = c => (c.v >= 3 && E.has(S, 'fuse') ? 2 : c.v), pool = S.bag.length ? S.bag : S.discard;
  let danger = pool.length ? pool.filter(c => c.k === 'bomb' && S.bust + worth(c) > S.turnLimit).length / pool.length : 1;
  if (S.peek != null) { const p = S.bag.find(c => c.id === S.peek); if (p) danger = p.k === 'bomb' && S.bust + worth(p) > S.turnLimit ? 1 : 0; }
  const p = E.payoff(S), marked = S.spells ? p.echo.list.length > 0 : !!(p.mark.atk || p.mark.def);   // standing on a mark: stop there some of the time
  return { screen: 'fight', at: S.at, draw: E.canDraw(S) && !E.forecast(S).kills && danger < theta && !(marked && Math.random() < 0.4) };
};

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await ctx.route('https://fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: '' }));   // fonts do not matter here
  const page = await ctx.newPage(), errors = [], wrong = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('file://' + path.join(__dirname, '..', 'index.html'));
  await page.waitForFunction(() => window.__grabbag && window.__grabbag.state());
  const check = async where => { const bad = await page.evaluate(mismatches); if (bad.length) wrong.push(`${where}: ${bad.join('; ')}`); };
  const any = n => Math.floor(Math.random() * n);

  for (const cls of await page.evaluate(() => Object.keys(Engine.CLASSES))) {
    const ends = [];
    for (let run = 0; run < RUNS; run++) {
      if (!(await page.$('[data-cls]'))) { await page.click('#menuBtn'); await page.click('#exit'); }
      await page.click(`[data-cls="${cls}"]`);
      if (await page.$(`[data-cls="${cls}"][aria-pressed="true"]`)) await page.click(`[data-cls="${cls}"]`);   // a saved run was waiting: the second tap confirms
      for (let step = 0; step < 5000; step++) {
        await page.waitForFunction(() => !__grabbag.busy());
        const s = await page.evaluate(view, THETA), o = s.offer, where = `${cls}, run ${run + 1}, stop ${s.at + 1}, ${s.screen}`;
        await check(where);
        if (s.screen === 'fight') { await page.click(s.draw ? '#draw' : '#stop'); if (s.draw) await check(where + ' after a draw'); continue; }
        if (s.screen === 'won' || s.screen === 'lost') { ends.push(`${s.screen} at stop ${s.at + 1}`); await page.click('#again'); break; }
        if (s.screen === 'chips') { for (let i = 0; i < o.take; i++) await page.click(`[data-pick="${i}"]`); await page.click('#take'); }
        else if (s.screen === 'fence') await page.click(`[data-fence="${any(o.groups.length)}"]`);
        else if (s.screen === 'chest') await page.click(`[data-chest="${any(o.opts.length)}"]`);
        else if (s.screen === 'fork') await page.click(`[data-fork="${any(o.opts.length)}"]`);
        else if (s.screen === 'camp') await page.click(`[data-camp="${s.hp < 22 || !o.sharpen.length ? 'rest' : o.defuse && any(2) ? 'defuse' : 'sharpen'}"]`);
        else if (s.screen === 'smith') await page.click(`[data-smith="${any(o.opts.length)}"]`);
        else if (s.screen === 'peddler') await page.click(`[data-ped="${any(o.opts.length)}"]`);
        else if (s.screen === 'gamble') await page.click(o.result ? '[data-next]' : '[data-gamble="1"]');
        else if (s.screen === 'market') {   // buy up to three things it can afford, then move on
          for (let n = 0; n < 3; n++) {
            const can = await page.$$eval('[data-buy]:not([disabled])', els => els.map(e => +e.dataset.buy)); if (!can.length) break;
            const before = await page.evaluate(() => __grabbag.state().gold);
            await page.click(`[data-buy="${can[any(can.length)]}"]`);
            const tiles = await page.$$eval('[data-cut]', els => els.length); if (tiles) await page.click(`[data-cut="${any(tiles)}"]`);   // throwing a chip out asks which
            const after = await page.evaluate(() => __grabbag.state().gold);
            if (!(after < before)) wrong.push(`${where}: bought something and gold went from ${before} to ${after}`);
            await check(where + ' after buying');
          }
          await page.click('[data-leave]');
        } else { wrong.push(`${where}: no idea what to tap`); break; }
      }
    }
    console.log(`${cls}: ${ends.join(', ')}`);
  }
  // Leaving and coming back: the run is saved chip by chip, so both must land on the very same state.
  await page.click('[data-cls="knight"]');
  await page.click('#draw'); await page.click('#draw');
  await page.waitForFunction(() => !__grabbag.busy());
  const state = () => page.evaluate(() => JSON.stringify(__grabbag.state())), left = await state();
  await page.click('#menuBtn'); await page.click('#exit');
  if (!(await page.$('#resume'))) wrong.push('Save and exit did not offer the run back');
  await page.click('#resume');
  if (await state() !== left) wrong.push('Continue did not come back to the same state');
  await page.reload(); await page.waitForFunction(() => window.__grabbag && window.__grabbag.state());
  if (await state() !== left) wrong.push('a reload mid-turn did not come back to the same state');
  console.log('leaving and coming back: checked');

  // Holding Draw keeps drawing while nothing could bust, and lets go by itself before a chip that could.
  // A fresh turn against something that will not die mid-hold, with the marks taken off: landing on one stops a hold too.
  await page.evaluate(() => { __grabbag.newRun('knight'); const S = __grabbag.state(); S.en.hp = S.en.maxHp = 500; S.gear.atk.marks = []; S.gear.def.marks = []; __grabbag.render(); });
  const box = await page.locator('#draw').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.down(); await page.waitForTimeout(5000);
  const held = await page.evaluate(() => { const S = __grabbag.state(); return { drawn: S.lanes.atk.length + S.lanes.def.length + S.lanes.bomb.length, busted: S.busted, risky: S.bag.some(c => c.k === 'bomb' && S.bust + c.v > S.turnLimit) }; });
  await page.mouse.up();
  // three chips is the soonest a starting bag can turn risky: its 3, a 2 and a 1, with the other 2 still in there
  if (held.drawn < 3 || held.busted || !held.risky) wrong.push(`holding Draw: drew ${held.drawn}, busted ${held.busted}, stopped at a risky chip ${held.risky}`);
  // With a bag of nothing but red 1s, the only thing to stop a hold is the sword's diamond.
  await page.evaluate(() => {
    __grabbag.newRun('knight'); const S = __grabbag.state();
    S.chips = S.chips.filter(c => c.k === 'atk' && c.v === 1); while (S.chips.length < 12) S.chips.push({ id: S.nextId++, k: 'atk', v: 1 });
    Engine.startFight(S, Math.random); S.en.hp = S.en.maxHp = 500; __grabbag.render(true);
  });
  await page.mouse.down(); await page.waitForTimeout(2600); await page.mouse.up();
  const landed = await page.evaluate(() => [__grabbag.state().fill.atk, Engine.marksOf('sword')[0].at + 1]);
  if (landed[0] !== landed[1]) wrong.push(`holding Draw: went on to space ${landed[0]} when the diamond is on ${landed[1]}`);
  console.log('holding Draw: checked');
  await browser.close();
  console.log(wrong.length ? `\n${wrong.length} mismatches:\n  ${wrong.slice(0, 20).join('\n  ')}` : '\nScreen and engine agreed after every tap.');
  if (errors.length) console.log(`${errors.length} page errors:\n  ${errors.slice(0, 10).join('\n  ')}`);
  process.exit(wrong.length || errors.length ? 1 : 0);
})().catch(e => { console.error(e.message); process.exit(1); });

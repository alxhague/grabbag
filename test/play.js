// Taps through whole runs in a real browser and checks every number on screen against the engine.
//
//   npm i --no-save playwright && npx playwright install chromium
//   node test/play.js            three runs on the default rules, then one with both switches flipped
//
// PLAYWRIGHT=/path/to/playwright and CHROME=/path/to/chrome point it at existing installs.
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');

const page$ = async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await ctx.route('https://fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: '' }));   // fonts do not matter here
  const page = await ctx.newPage(), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('file://' + path.join(__dirname, '..', 'index.html'));
  await page.waitForFunction(() => window.__grabbag && window.__grabbag.state());
  return { browser, page, errors };
};

// What the engine says, and what the screen shows.
const look = page => page.evaluate(() => {
  const s = __grabbag.state(), p = Engine.payoff(s), live = s.screen === 'fight', num = id => +document.getElementById(id).firstChild.textContent;
  return {
    screen: s.screen, fight: s.fight, hp: s.hp, busted: s.busted, bust: s.bust, limit: s.turnLimit, busy: __grabbag.busy(), tally: s.tally,
    bag: (s.bag || []).map(c => [c.k, c.v]), canDraw: Engine.canDraw(s), fc: live ? Engine.forecast(s) : null,
    room: live && (s.fill.atk < Engine.GEAR[s.gear.atk].track.length || s.fill.def < Engine.GEAR[s.gear.def].track.length),
    engine: [p.dmg, p.blk, s.bust, s.hp, s.en ? s.en.hp : 0], shown: [num('val-atk'), num('val-def'), num('val-bomb'), num('meHp'), num('foeHp')],
  };
});

async function playRuns(page, runs, label) {
  let wrong = 0; const ends = [];
  for (let run = 0; run < runs; run++) {
    for (let step = 0; step < 5000; step++) {
      const s = await look(page);
      if (s.screen === 'won' || s.screen === 'lost') { ends.push(`${s.screen} at fight ${Math.min(s.fight + 1, 7)}, ${s.tally.turns} turns, ${s.tally.busts} busts`); await page.click('#again'); break; }
      if (s.screen === 'chips') { await page.click('[data-pick="0"]'); await page.click('[data-pick="1"]'); await page.click('#take'); continue; }
      if (s.screen === 'gear') { const g = await page.$$('[data-gear]'); await g[run % g.length].click(); continue; }
      if (s.screen === 'camp') { await page.click('[data-camp="rest"]'); continue; }
      if (s.busy) { if (await page.$('[data-keep]')) await page.click('[data-keep="atk"]'); await page.waitForTimeout(25); continue; }
      if (!s.busted && s.engine.join() !== s.shown.join()) { wrong++; console.log('  screen and engine disagree:', s.shown.join(), 'vs', s.engine.join()); }
      const danger = s.bag.filter(c => c[0] === 'bomb' && s.bust + c[1] > s.limit).length / Math.max(1, s.bag.length);
      if (s.canDraw && s.room && !s.fc.kills && danger < 0.12) await page.click('#draw');
      else { await page.click('#stop'); await page.waitForFunction(() => !__grabbag.busy(), null, { timeout: 15000 }).catch(() => {}); }
    }
  }
  console.log(label + ':', ends.join(' | '));
  return wrong + (ends.length === runs ? 0 : 1);
}

(async () => {
  const { browser, page, errors } = await page$();
  let failed = await playRuns(page, 3, 'default rules');
  await page.click('#menuBtn'); await page.click('#sw-stun'); await page.click('#sw-refill'); await page.click('#again');
  failed += await playRuns(page, 1, 'keep one + discard pile');
  await page.reload(); await page.waitForFunction(() => window.__grabbag && window.__grabbag.state());
  const back = await look(page);
  if (back.screen !== 'fight' || back.fight !== 0) { failed++; console.log('  a fresh run did not come back after a reload'); }
  if (errors.length) { failed++; console.log('  page errors:', errors); }
  await browser.close();
  console.log(failed ? 'FAILED' : 'ok');
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });

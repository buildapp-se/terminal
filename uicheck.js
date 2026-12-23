// Spelar sidan som en användare i 393 och 1280 px, båda skalen, och kontrollerar det terminal.test.js inte ser (layout, fokus, tangenter).
// node uicheck.js [url], standard http://localhost:8766/
const {chromium} = require('C:/dev/abf-fackligastudier/node_modules/playwright');
const assert = require('assert'), url = process.argv[2] || 'http://localhost:8766/';
/** @type {[string, (p: any, x: any) => Promise<void>][]} */
const CHECKS = [
  ['långa svar går att bläddra i, och ett nytt kommando hoppar till slutet', async (p, {cmd, wide}) => {
    const top = () => p.evaluate(() => { const l = $('#log'), r = l.getBoundingClientRect(), e = [...l.children].find(x => x.textContent.startsWith('usage: git')).getBoundingClientRect(); return e.top >= r.top - 1 && e.bottom <= r.bottom + 1; });
    const end = () => p.evaluate(() => { const l = $('#log'); return l.scrollHeight - l.scrollTop - l.clientHeight < 4; });
    await cmd('git --help'); assert.ok(await end(), 'slutet syns först'); assert.ok(!await top());
    if (wide) for (let i = 0; i < 12; i++) await p.keyboard.press('PageUp'); else await p.evaluate(() => { $('#log').scrollTop = 0; });
    assert.ok(await p.evaluate(() => $('#log').scrollTop === 0), 'överst'); assert.ok(await p.evaluate(() => $('#log').scrollHeight > 500));
    await p.evaluate(() => out('# landade')); assert.ok(!await end(), 'en ny rad rycker inte undan texten');
    await cmd('git status'); assert.ok(await end(), 'nytt kommando följer med ner');
  }],
  ['Enter till ett halvskrivet kommando när rundan tar slut hoppar inte över resultatet', async (p, {cmd}) => {
    await cmd('start'); await p.keyboard.type('cd ser'); await p.evaluate(() => { S.score = 40; gameOver(); });
    await p.keyboard.type('ver', {delay: 60}); await p.keyboard.press('Enter');
    assert.strictEqual(await p.evaluate(() => mode), 'over'); assert.strictEqual(await p.evaluate(() => $('#shared').textContent), '', 'd i kommandot delar inte');
    await p.waitForTimeout(900); await p.keyboard.press('Enter'); assert.strictEqual(await p.evaluate(() => mode), 'play', 'efter en paus startar Enter');
  }],
  ['menyraden går att använda med tangentbord', async (p, {wide}) => {
    if (!wide) return; // menyraden finns bara på dator
    const at = () => p.evaluate(() => document.activeElement.firstChild?.textContent ?? document.activeElement.id);
    await p.focus('[data-menu=File]'); await p.keyboard.press('Enter'); assert.strictEqual(await at(), 'Ny runda');
    await p.keyboard.press('ArrowUp'); assert.strictEqual(await at(), 'Avsluta'); await p.keyboard.press('ArrowDown'); assert.strictEqual(await at(), 'Ny runda');
    await p.keyboard.press('ArrowLeft'); assert.strictEqual(await at(), 'README'); await p.keyboard.press('End'); assert.strictEqual(await at(), 'Om');
    await p.keyboard.press('Tab'); assert.ok(await p.evaluate(() => $('#pop').hidden)); assert.strictEqual(await p.evaluate(() => document.activeElement.className), 'cmdcenter');
    await p.focus('[data-menu=Help]'); await p.keyboard.press('ArrowDown'); await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter');
    assert.match(await p.innerText('#screen'), /# kortkommandon/); assert.strictEqual(await p.evaluate(() => document.activeElement.id), 'cmd');
    await p.click('[data-menu=File]'); assert.strictEqual(await at(), 'File', 'med mus markeras ingen rad');
  }],
  ['paket och nivå som väljs med pilarna syns', async p => {
    const seen = s => p.evaluate(s => { const e = $(s), r = e.getBoundingClientRect(); return [r.top + 2, r.bottom - 2].every(y => e.contains(document.elementFromPoint(r.left + Math.min(12, r.width / 2), y))); }, s);
    for (const k of ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowUp', 'ArrowUp', 'ArrowUp', 'ArrowUp', 'ArrowUp']) { await p.keyboard.press(k); assert.ok(await seen('[data-pack][aria-pressed=true]'), k); }
    await p.keyboard.press('ArrowRight'); assert.ok(await seen('#lv'), 'nivån');
  }],
  ['Enter och Esc fungerar fast fokus har lämnat kommandoraden', async (p, {cmd}) => {
    const m = () => p.evaluate(() => mode), blur = () => p.evaluate(() => /** @type {any} */ (document.activeElement).blur());
    await cmd('start'); await p.fill('#cmd', 'cd ..'); await blur(); await p.keyboard.press('Enter');
    assert.strictEqual(await p.inputValue('#cmd'), ''); assert.strictEqual(await p.evaluate(() => S.cwd.length), 0, 'raden kördes');
    await blur(); await p.keyboard.press('Escape'); assert.strictEqual(await m(), 'pause');
    await p.focus('[data-act=resume]'); await p.keyboard.press('Escape'); assert.strictEqual(await m(), 'play');
    await p.focus('#sound'); await p.keyboard.press('Enter'); assert.strictEqual(await m(), 'play', 'Enter på en knapp är knappens');
  }],
  ['långa namn bryts i block och på resultatskärmen', async (p, {cmd}) => {
    await cmd('start'); await cmd('mkdir Långtmappnamnmedåäöochutanmellanslagsomblirorimligtbrettpåtelefonen2026');
    const wide = await p.evaluate(() => {
      const N = Object.keys(S.fs.projekt).find(n => n.startsWith('Långt'));
      release({...fill(TASKS.find(t => t[2] === 'Gå in i mappen {d}'), () => N, S.ps), then: []}, 0);
      const el = S.blocks.at(-1).el, a = [...el.querySelectorAll('p')].some(x => x.scrollWidth > x.clientWidth + 1);
      gameOver(); return [a, screen.scrollWidth > screen.clientWidth];
    });
    assert.deepStrictEqual(wide, [false, false]);
  }],
  ['sökrutan och Debug Console tar emot det man skriver direkt efter klicket', async (p, {cmd, wide}) => {
    await cmd('start'); await p.click('.cmdcenter'); await p.keyboard.type('radera'); assert.strictEqual(await p.inputValue('#q'), 'radera');
    assert.match(await p.innerText('#hits'), /Ta bort/); await p.keyboard.press('Escape'); assert.strictEqual(await p.evaluate(() => document.activeElement.id), 'cmd');
    if (!wide) return;
    await p.click('.activity [data-do=search]'); await p.keyboard.type('fil'); assert.strictEqual(await p.inputValue('#q'), 'fil'); await p.keyboard.press('Escape');
    await p.click('[data-menu=Help]'); await p.click('[data-item=explain]'); await p.keyboard.type('ls'); assert.strictEqual(await p.inputValue('#q'), '?ls'); await p.keyboard.press('Escape');
    await p.click('[data-do=debug]'); await p.keyboard.type('S.score'); assert.strictEqual(await p.inputValue('#dbg'), 'S.score');
    await p.click('.ptabs [data-do=terminal]'); assert.strictEqual(await p.evaluate(() => document.activeElement.id), 'cmd');
  }],
  ['raderna i inställningarna ligger inte på varandra', async p => {
    await p.keyboard.press('Control+,');
    const over = await p.evaluate(() => [...document.querySelectorAll('#screen .opts')].filter(o => [...o.children].some(c => c.getBoundingClientRect().bottom > (o.nextElementSibling?.getBoundingClientRect().top ?? Infinity) + 1)).map(o => o.textContent));
    assert.deepStrictEqual(over, []);
  }],
  ['menyraden får plats på en rad från 701 px (telefon på tvären, delad skärm)', async (p, {wide}) => {
    if (!wide) return;
    for (const width of [701, 760, 851, 1000]) {
      await p.setViewportSize({width, height: 400});
      const [rows, right] = await p.evaluate(() => [new Set([...document.querySelectorAll('[data-menu]')].map(b => b.getBoundingClientRect().top)).size, $('.winctl').getBoundingClientRect().right]);
      assert.strictEqual(rows, 1, `${width} px`); assert.ok(right <= width, `knapparna ryms i ${width} px`);
    }
  }],
  ['rätt eller fel syns efter svaret, även när frågan är lång', async (p, {cmd}) => {
    const seen = () => p.evaluate(() => { const e = [...screen.children].find(x => /^(Rätt!|Fel\.|\d av \d)/.test(x.textContent)), r = e.getBoundingClientRect(); return [r.top + 2, r.bottom - 2].every(y => e.contains(document.elementFromPoint(r.left + 12, y))); });
    await p.evaluate(() => { const long = 'ett långt svar '.repeat(12); prefs.kind = 'quiz'; quiz(); Q.qs[0].options = [long, long, long, long]; quizShow(); });
    await cmd('a'); assert.ok(await seen());
    await p.evaluate(() => { Q.i = Q.qs.findIndex(q => q.pairs); Q.qs[Q.i].pairs.forEach(x => { x.why += ' lång'.repeat(60); x.text += ' lång'.repeat(20); }); quizShow(); });
    for (const [d, c] of (await p.evaluate(() => Q.qs[Q.i].order)).entries()) await cmd(`${c + 1}${'abcd'[d]}`);
    assert.ok(await seen(), 'para ihop');
  }],
];
(async () => {
  const b = await chromium.launch(), bad = [];
  for (const sh of ['bash', 'ps']) for (const w of [393, 1280]) for (const [name, fn] of CHECKS) {
    const wide = w > 700, c = await b.newContext({viewport: {width: w, height: wide ? 800 : 851}, hasTouch: !wide, isMobile: !wide}), p = await c.newPage(), errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(s => { localStorage.setItem('term-shell', JSON.stringify(s)); localStorage.setItem('term-sound', 'false'); }, sh);
    await p.goto(url); await p.waitForFunction(() => document.activeElement?.id === 'cmd');
    try { await fn(p, {sh, wide, cmd: async s => { await p.fill('#cmd', s); await p.press('#cmd', 'Enter'); }}); assert.deepStrictEqual(errs, []); }
    catch (e) { bad.push(`${sh} ${w} ${name}: ${e.message.split('\n')[0]}`); }
    await c.close();
  }
  await b.close();
  console.log(bad.length ? `FAIL ${bad.length}:\n${bad.join('\n')}` : `PASS ${CHECKS.length} kontroller, båda skalen, 393 och 1280 px`);
  process.exit(bad.length ? 1 : 0);
})();

// Spelar sidan som en användare i 393 och 1280 px, båda skalen, och kontrollerar det terminal.test.js inte ser (layout, fokus, tangenter).
// node uicheck.js [url] [del av namnet], standard http://localhost:8766/ och alla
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
  ['Bits bubbla täcker aldrig loggen', async p => {
    const r = await p.evaluate(() => { start(); for (let i = 0; i < 60; i++) tick(.1); run('hejsan'); petSay('Kört fast? Klicka på ett block, eller skriv hint, så får du kommandots namn och kan ändå få halva poängen.', 'tips', 9000); return [bubble.hidden || bubble.getBoundingClientRect().bottom, $('#log').getBoundingClientRect().top]; });
    assert.ok(r[0] === true || r[0] <= r[1], r.join(' > '));
  }],
  ['SQL: Claude glömmer WHERE, och ett eget misstag ger ett räddningsblock', async (p, {cmd}) => {
    const step = n => p.evaluate(n => { S.spawnIn = 0; for (let i = 0; i < n; i++) tick(.1); return S.blocks.filter(b => b.step < b.steps.length).map(b => b.steps[b.step][0].raw); }, n);
    await p.evaluate(() => { setPack('sql'); prefs.level = 3; start(); }); assert.deepStrictEqual((await step(5)).slice(0, 1), ['sqlite3 butik.db']);
    await cmd('sqlite3 butik.db'); assert.strictEqual(await p.innerText('#shname').catch(() => 'sqlite3'), 'sqlite3');
    await p.evaluate(() => { S.cleared = 5; }); assert.ok((await step(15)).includes('SELECT * FROM kunder;')); assert.match(await p.innerText('#log'), /Klart! .* bor i Kiruna nu/);
    await cmd('SELECT * FROM kunder;'); await step(1); await cmd('ROLLBACK;'); await step(1); const fix = (await step(1)).find(x => x.includes("'Kiruna' WHERE")); assert.ok(fix); await cmd(fix);
    await cmd('DELETE FROM kunder;'); await p.evaluate(() => { S.blocks.filter(b => !b.landed).forEach(b => remove(b)); S.spawnIn = 0; }); assert.ok((await step(20)).includes('.restore natt.db'), 'räddningsblocket'); await cmd('.restore natt.db');
    assert.ok(await p.evaluate(() => !dbHurt(S.sql.db.t)));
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
    await p.click('[data-menu=File]'); assert.notStrictEqual(await at(), 'Ny runda', 'med mus markeras ingen rad');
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
  ['rundan räknar rätt: landat block, tio i rad, clear, brunnen full, topplistan', async p => {
    const r = await p.evaluate(() => {
      const old = [...Array(10)].map((_, i) => ({s: 100 * (i + 1), l: 1, c: 1, p: 'git', sh: 'bash', d: '2026-12-01'})), o = {};
      localStorage.setItem('term-highscores', JSON.stringify(old));
      prefs.pack = 'git'; prefs.level = 1; start(); S.spawnIn = 1e9;
      const put = (y = 50) => { release({...fill(TASKS.find(t => t[2] === 'Se vilka filer som ändrats sedan senaste commit'), a => a[0], S.ps), then: []}, 0); const b = S.blocks.at(-1); b.y = y; return b; }, solve = b => run(b.steps[b.step][0].raw);
      solve(put(0)); o.top = S.score; // högst upp: dubbla poängen
      const low = put(S.H - 1); tick(.05); o.landed = low.landed; o.streak = S.streak; const before = S.score; solve(low); o.half = S.score - before;
      S.streak = 9; S.cleared = 0; solve(put(0)); o.charges = S.charges;
      put(); put(); run('clear'); o.cleared = S.blocks.length; o.left = S.charges; put(); run('clear'); o.none = S.blocks.length;
      S.blocks.slice().forEach(remove); S.score = 555; const b = put(0); b.y = -5; S.H = b.h - 10; tick(.05); o.mode = mode;
      const hs = JSON.parse(localStorage.getItem('term-highscores')); o.hs = hs.map(x => x.s); o.entry = hs.find(x => x.s === 555); o.shell = S.ps ? 'ps' : 'bash';
      return o;
    });
    assert.strictEqual(r.top, 20); assert.deepStrictEqual([r.landed, r.streak, r.half], [true, 0, 5]);
    assert.deepStrictEqual([r.charges, r.cleared, r.left, r.none], [1, 0, 0, 1], 'clear utan laddning tömmer bara loggen');
    assert.strictEqual(r.mode, 'over'); assert.deepStrictEqual(r.hs, [1000, 900, 800, 700, 600, 555, 500, 400, 300, 200]); assert.deepStrictEqual([r.entry.p, r.entry.sh, r.entry.l], ['git', r.shell, 1]);
    assert.match(await p.innerText('#screen'), /Plats 6 på din topplista/);
  }],
  ['mot Claude: knappen syns utan att rulla, och går att starta med mus, tangentbord och ordet duel', async (p, {cmd}) => {
    const kind = () => p.evaluate(() => [mode, !!S.duel, !$('#duel').hidden]), menu = () => p.evaluate(() => { gameOver(); setKind('game'); });
    assert.ok(await p.evaluate(() => { const e = $('[data-act=duel]'), r = e.getBoundingClientRect(); return e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); }), 'syns');
    await p.click('[data-act=duel]'); assert.deepStrictEqual(await kind(), ['play', true, true]); await menu();
    await p.focus('[data-act=duel]'); await p.keyboard.press('Enter'); assert.deepStrictEqual(await kind(), ['play', true, true]); await menu();
    await cmd('duel'); assert.deepStrictEqual(await kind(), ['play', true, true]); await menu();
    await cmd('start'); assert.deepStrictEqual(await kind(), ['play', false, false], 'vanlig runda: ingen ställning');
    await p.evaluate(() => { gameOver(); setKind('game'); setPack('sql'); }); assert.ok(!await p.isVisible('[data-act=duel]'), 'inte med SQL');
    await p.evaluate(() => setKind('duel')); assert.deepStrictEqual(await p.evaluate(() => [prefs.pack, $('[data-pack=sql]').disabled]), ['fs', true]);
    await p.keyboard.press('ArrowUp'); await p.keyboard.press('ArrowUp'); assert.strictEqual(await p.evaluate(() => prefs.pack), 'moln', 'pilen hoppar över SQL'); await p.keyboard.press('7'); assert.strictEqual(await p.evaluate(() => prefs.pack), 'moln');
  }],
  ['mot Claude: poäng, halvskriven text, paus och rader som inte krockar', async (p, {cmd}) => {
    const put = () => p.evaluate(() => { S.spawnIn = 1e9; S.blocks.slice().forEach(remove); S.duel.b = null; release({...fill(TASKS.find(t => t[2] === 'Se vilka filer som ändrats sedan senaste commit'), a => a[0], S.ps), then: []}, 0); S.blocks[0].y = 5; });
    const until = s => p.evaluate(s => { for (let i = 0; i < 3000 && !(0, eval)(s); i++) { S.blocks.forEach(b => { b.y = 5; }); claudeTick(.02); } return (0, eval)(s); }, s);
    await p.evaluate(() => { prefs.pack = 'git'; }); await cmd('duel'); await put(); await cmd('git status'); assert.match(await p.innerText('#duel'), /du 1/); assert.strictEqual(await p.evaluate(() => S.score), 0);
    await put(); await p.keyboard.type('git comm'); await p.keyboard.press('ArrowLeft'); assert.ok(await until('S.duel.shown.length > 5'));
    await p.evaluate(() => { S.duel.bad = false; S.duel.wrong = null; S.duel.text = 'git status'; }); assert.ok(await until('S.duel.claude === 1'));
    assert.deepStrictEqual(await p.evaluate(() => [cmd.value, cmd.selectionStart, document.activeElement.id, hist.at(-1)]), ['git comm', 7, 'cmd', 'git status']); assert.match(await p.innerText('#log'), /● Claude hann före: git status/); assert.match(await p.innerText('#duel'), /Claude 1/);
    await put(); await until('S.duel.shown.length > 5');
    const box = await p.evaluate(() => { const r = s => $(s).getBoundingClientRect(), b = S.blocks[0].el; return [r('#duel').bottom <= r('#well').top + 1, b.scrollWidth <= b.clientWidth + 1, r('#duel').right <= innerWidth, $('#duel').scrollWidth <= $('#duel').clientWidth + 1]; }); assert.deepStrictEqual(box, [true, true, true, true]);
    await p.keyboard.press('Escape'); const at = () => p.evaluate(() => [mode, S.duel.typed, S.duel.wait]), before = await at(); assert.strictEqual(before[0], 'pause'); await p.waitForTimeout(5000); assert.deepStrictEqual(await at(), before, 'paus stoppar Claude');
    await p.keyboard.press('Escape'); await p.fill('#cmd', ''); await p.evaluate(() => { S.duel.missed = false; S.duel.n = 1; }); await put(); assert.ok(await until("S.blocks[0].foe === 'fel'")); assert.match(await p.innerText('.blk:not(.done)'), /Claude hade fel · 2 poäng/);
    const you = await p.evaluate(() => S.duel.you); await cmd('git status'); assert.strictEqual(await p.evaluate(() => S.duel.you), you + 2);
    if (await p.isVisible('.activity')) { // ett halvskrivet commit-meddelande överlever Claudes rad
      await p.click('.activity [data-do=scm]'); await put(); await p.fill('#sideb textarea', 'halv'); await until('S.duel.shown.length > 3'); await p.evaluate(() => { S.duel.bad = false; S.duel.wrong = null; S.duel.text = 'git status'; }); await until('!S.blocks.length'); assert.strictEqual(await p.inputValue('#sideb textarea'), 'halv');
    }
  }],
  ['mot Claude: vinst ger nästa nivå, förlust revansch, och slagen nivå finns kvar efter omladdning', async (p, {cmd, sh}) => {
    await p.evaluate(() => { localStorage.setItem('term-duel', '{"ps":"x","bash":99}'); }); await p.reload(); assert.doesNotMatch(await p.innerText('[data-kind=duel]'), /slagen/, 'trasigt värde blir 0');
    await cmd('duel'); await p.evaluate(() => { S.duel.you = 10; S.duel.claude = 6; duelScore([]); });
    assert.match(await p.innerText('#screen'), /Du slog Claude 10 mot 6 på nivå 1[^]*nästa: nivå 2/); assert.strictEqual(await p.evaluate(() => localStorage.getItem('term-highscores')), null);
    await p.keyboard.press('Enter'); assert.strictEqual(await p.evaluate(() => mode), 'over', 'Enter mitt i ett kommando hoppar inte över resultatet'); await p.waitForTimeout(900); await p.keyboard.press('Enter');
    assert.deepStrictEqual(await p.evaluate(() => [mode, S.level, S.duel.you]), ['play', 2, 0]);
    await p.evaluate(() => { S.duel.claude = 10; S.duel.you = 7; duelScore([]); }); assert.match(await p.innerText('#screen'), /Claude vann 10 mot 7[^]*revansch/); assert.strictEqual(await p.evaluate(() => prefs.level), 2);
    await p.click('[data-act=share]'); await p.waitForFunction(() => $('#shared').textContent); assert.match(await p.evaluate(() => shared), /^\.\/terminal · Claude slog mig 10 mot 7 på nivå 2 · Filer & mappar · .*\nhttps:\/\/buildapp\.se\/terminal\/$/);
    await p.reload(); assert.match(await p.innerText('[data-kind=duel]'), /slagen: nivå 1/); await p.click('[data-kind=duel]'); assert.strictEqual(await p.innerText('#lv'), '2'); await p.click('[data-kind=game]'); assert.strictEqual(await p.innerText('#lv'), '1', 'startnivån är ett eget val');
    assert.strictEqual(JSON.parse(await p.evaluate(() => localStorage.getItem('term-duel')))[sh], 1);
    await p.evaluate(() => { Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); }; }); await cmd('duel'); await p.evaluate(() => { S.duel.you = 10; duelScore([]); }); assert.match(await p.innerText('#screen'), /kunde inte sparas/);
  }],
  ['mot Claude: raden om 2 poäng stämmer med poängen, och nivån följer skalet', async (p, {cmd, sh}) => {
    const wrong = () => p.evaluate(() => { S.spawnIn = 1e9; if (!S.blocks[0] || S.blocks[0].foe) { S.blocks.slice().forEach(remove); release({...fill(TASKS.find(t => t[2] === 'Se vilka filer som ändrats sedan senaste commit'), a => a[0], S.ps), then: []}, 0); } Object.assign(S.duel, {b: null, n: 1, missed: false}); });
    const go = () => p.evaluate(() => { for (let i = 0; i < 3000 && !S.blocks[0].foe; i++) { S.blocks[0].y = 5; claudeTick(.02); } return [S.blocks[0].el.querySelector('.foe').textContent, duelPoints(S.blocks[0])]; }), line = () => p.evaluate(() => [S.blocks[0].el.querySelector('.foe').textContent, duelPoints(S.blocks[0])]);
    await p.evaluate(() => { prefs.pack = 'git'; }); await cmd('duel'); await wrong(); assert.deepStrictEqual(await go(), ['Claude hade fel · 2 poäng', 2]);
    await cmd('man'); await p.keyboard.press('Escape'); assert.deepStrictEqual(await line(), ['Claude hade fel', 0], 'hjälpkortet efteråt');
    await wrong(); await go(); await p.click('.cmdcenter'); await p.keyboard.press('Escape'); await p.keyboard.press('Escape'); assert.deepStrictEqual(await line(), ['Claude hade fel', 0], 'sökning');
    await wrong(); await p.evaluate(() => { S.blocks[0].helped = true; }); assert.deepStrictEqual(await go(), ['Claude hade fel', 0], 'hjälpkortet före'); assert.doesNotMatch((await p.innerText('#log')).split('Klart!').at(-1), /värt 2/);
    const other = sh === 'ps' ? 'bash' : 'ps'; await p.evaluate(([a, b]) => { gameOver(); menu(); localStorage.setItem('term-duel', JSON.stringify({[a]: 5, [b]: 0})); setKind('game'); }, [sh, other]); await p.reload();
    await p.click('[data-kind=duel]'); assert.strictEqual(await p.innerText('#lv'), '6'); await p.click(`[data-shell=${other}]`); assert.strictEqual(await p.innerText('#lv'), '1', 'inget slaget i det andra skalet');
    await p.click('[data-kind=game]'); await p.click(`[data-shell=${sh}]`); assert.strictEqual(await p.innerText('#lv'), '1'); await p.click('[data-kind=duel]'); assert.strictEqual(await p.innerText('#lv'), '6');
  }],
  ['nya kommandon: första besöket går rakt till ett block som visar svaret, och det svaret löser blocket', async (p, {sh}) => {
    await first(p); assert.strictEqual(await p.evaluate(() => mode), 'shell');
    await p.click(`[data-shell=${sh}]`); assert.deepStrictEqual(await p.evaluate(() => [mode, prefs.shell, localStorage.getItem('term-shell')]), ['shell', sh, null], 'ett klick på skalet väljer bara');
    for (const a of ['fresher', 'knower']) assert.ok(await p.evaluate(a => { const e = $(`[data-act=${a}]`), r = e.getBoundingClientRect(); return e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); }, a), a + ' syns');
    await p.keyboard.press('Enter'); assert.deepStrictEqual(await p.evaluate(() => [mode, S.pack, S.level, !!S.duel, S.ps]), ['play', 'fs', 1, false, sh === 'ps']);
    await p.waitForSelector('.blk .say'); assert.match(await p.innerText('.say'), /^skriv: /); assert.match(await p.innerText('#log'), /Nya kommandon står på blocket/);
    const text = await p.innerText('.say b'), key = await p.evaluate(() => taskKey(S.blocks[0].task)); await p.keyboard.type(text); await p.keyboard.press('Enter');
    assert.deepStrictEqual(await p.evaluate(() => [S.cleared, S.score > 0 && S.score <= 10, pet.bits, S.errors]), [1, true, 1, 0]); assert.deepStrictEqual(await p.evaluate(() => JSON.parse(localStorage.getItem('term-known'))), {on: true, ps: {}, bash: {}, [sh]: {[key]: 1}});
  }],
  ['nya kommandon: hela svaret, namnet, inget, och räknaren stiger när du kan det', async (p, {cmd, wide}) => {
    const put = (o = {}) => p.evaluate(o => { S.spawnIn = 1e9; S.blocks.slice().forEach(remove); release({...fill(TASKS.find(t => t[2] === 'Se vilka filer som ändrats sedan senaste commit'), a => a[0], S.ps), then: []}, 0); const b = S.blocks[0]; b.y = 5; if (o.low) { b.y = S.H; tick(.05); } return [b.el.querySelector('.say')?.textContent ?? null, b.h === b.el.offsetHeight]; }, o);
    const val = () => p.evaluate(() => knownMap()['git|Se vilka filer som ändrats sedan senaste commit'] ?? 0);
    await p.evaluate(() => { known.on = true; prefs.pack = 'git'; start(); });
    assert.deepStrictEqual(await put(), ['skriv: git status', true]); await p.click('.blk:not(.done)'); assert.strictEqual(await p.evaluate(() => mode), 'pause', 'klick går direkt till hjälpkortet'); await p.keyboard.press('Escape'); await cmd('git status'); assert.strictEqual(await val(), 0, 'hjälpkortet räknas inte');
    await put({low: true}); assert.ok(!await p.isVisible('.blk:not(.done) .say'), 'landat block visar svaret en gång'); await cmd('git status'); assert.strictEqual(await val(), 0, 'landat räknas inte');
    await put(); await cmd('hint'); assert.strictEqual(await p.evaluate(() => mode), 'play'); await cmd('git status'); assert.strictEqual(await val(), 1);
    assert.strictEqual((await put())[0], 'git status'); await cmd('git status'); assert.strictEqual(await val(), 2);
    assert.strictEqual((await put())[0], null); await cmd('hint'); await cmd('git status'); assert.strictEqual(await val(), 2, 'ledtråd räknas inte');
    await p.evaluate(() => { gameOver(); }); assert.match(await p.innerText('#screen'), /Övat den här rundan: git status/); assert.doesNotMatch(await p.innerText('#screen'), /Du kan/); await p.evaluate(() => menu()); assert.ok(!await p.isVisible('#known'));
    await p.evaluate(() => start()); await put(); await cmd('git status'); assert.strictEqual(await val(), 3);
    const of = await p.evaluate(() => TASKS.filter(t => t[0] === 'git' && (!S.ps || t[5])).length); await p.evaluate(() => gameOver()); assert.ok((await p.innerText('#screen')).includes(`Du kan 1 av ${of} kommandon i Git & GitHub.`));
    await p.reload(); await p.keyboard.press('2'); assert.strictEqual(await p.innerText('#known'), `Du kan 1 av ${of} kommandon i Git & GitHub.`); assert.ok((await p.innerText('[data-pack=git]')).includes(`kan 1 av ${of}`));
    if (wide) assert.ok(await p.evaluate(() => { $('#screen').scrollTop = 0; const r = $('#known').getBoundingClientRect(), w = $('#screen').getBoundingClientRect(), a = $('.screen .actions').getBoundingClientRect(); return r.top >= w.top && r.bottom <= a.top; }), 'syns utan att rulla');
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && $('#screen').scrollWidth <= $('#screen').clientWidth), 'ingen sidledsrullning'); await p.keyboard.press('1'); assert.ok(!await p.isVisible('#known'));
  }],
  ['nya kommandon: en kedja är ett steg, och hjälp i ett tidigare led räknas', async p => {
    const r = await p.evaluate(() => {
      const o = [], pick = (a, k) => (k === 'd' ? 'demo' : a[0]), t = TASKS.find(t => t[2] === 'Skapa mappen {d}, gå in i den och skapa filen {f}'), k = taskKey(t);
      const play = help => { known.on = true; prefs.pack = 'fs'; start(); S.spawnIn = 1e9; const [a, ...rest] = chainParts(fill(t, pick, S.ps)); release(Object.assign(a, {then: rest}), 0); let n = 0; while (S.blocks.length && n < 9) { const b = S.blocks[0]; b.y = 5; o.push(b.stage); if (help && !n) b.helped = true; run(show(b.steps[0][0].raw)); n++; } o.push('=' + (knownMap()[k] ?? 0), n > 1); };
      play(true); play(false); play(false);
      S.blocks.length = 0; release({...fill(t, pick, S.ps), then: []}, 0); o.push(S.blocks[0].el.querySelector('.say')); return o;
    });
    const n = r.indexOf('=0'); assert.ok(n > 1, r.join()); assert.deepStrictEqual(r, [...Array(n).fill(0), '=0', true, ...Array(n).fill(0), '=1', true, ...Array(n).fill(1), '=2', true, null]);
  }],
  ['nya kommandon: av för den som redan spelat, m går till menyn, inställningen och Mot Claude', async (p, {cmd, sh}) => {
    const says = () => p.evaluate(() => { for (let i = 0; i < 30; i++) tick(.05); return [S.blocks.length > 0, !!$('.blk:not(.done) .say')]; });
    await cmd('start'); assert.deepStrictEqual(await says(), [true, false], 'bara term-shell sparat'); assert.doesNotMatch(await p.innerText('#log'), /Nya kommandon/);
    await p.evaluate(() => { const b = S.blocks[0]; run(show(b.steps[0][0].raw)); }); assert.ok(await p.evaluate(() => Object.values(knownMap()).includes(3)), 'löst utan hjälp: kan');
    await p.evaluate(() => { gameOver(); menu(); settings(); }); await p.click('[data-known="1"]'); assert.strictEqual(await p.getAttribute('[data-known="1"]', 'aria-pressed'), 'true'); await p.keyboard.press('Escape'); await p.evaluate(() => { known[S.ps ? 'ps' : 'bash'] = {}; });
    await cmd('start'); assert.deepStrictEqual(await says(), [true, true]);
    await p.evaluate(() => { gameOver(); menu(); }); const before = await p.evaluate(() => localStorage.getItem('term-known')); await cmd('duel'); assert.deepStrictEqual(await says(), [true, false], 'Mot Claude'); await p.evaluate(() => { const b = S.blocks[0]; run(show(b.steps[0][0].raw)); }); assert.strictEqual(await p.evaluate(() => S.duel.you), 1); assert.strictEqual(await p.evaluate(() => localStorage.getItem('term-known')), before);
    // en annan flik har sparat mer: det skrivs inte över
    await p.evaluate(sh => { localStorage.setItem('term-known', JSON.stringify({on: true, [sh]: {'git|x': 3}})); gameOver(); setKind('game'); prefs.pack = 'fs'; start(); for (let i = 0; i < 30; i++) tick(.05); const b = S.blocks[0]; run(show(b.steps[0][0].raw)); }, sh); assert.strictEqual(await p.evaluate(sh => JSON.parse(localStorage.getItem('term-known'))[sh]['git|x'], sh), 3);
    await first(p); await p.keyboard.press('m'); assert.deepStrictEqual(await p.evaluate(() => [mode, known.on, JSON.parse(localStorage.getItem('term-known')).on, cmd.value]), ['menu', false, false, '']);
  }],
  ['nya kommandon: trasigt värde och full lagring stoppar inget, och långa svar ryms i blocket', async p => {
    for (const v of ['5', '[]', '{"on":true,"ps":7,"bash":{"x":99}}', '{']) { await p.evaluate(v => localStorage.setItem('term-known', v), v); await p.reload(); assert.strictEqual(await p.evaluate(() => mode), 'menu'); }
    const r = await p.evaluate(() => { Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); }; known.on = true; prefs.pack = 'all'; start(); S.spawnIn = 1e9; const bad = [];
      for (const t of TASKS.filter(t => !S.ps || t[5])) for (const b of chainParts(fill(t, a => a.at(-1), S.ps))) { release({...b, then: []}, 0); const x = S.blocks.pop(); if (x.h !== x.el.offsetHeight || x.el.scrollWidth > x.el.clientWidth + 1 || !x.el.querySelector('.say')) bad.push(b.text); x.el.remove(); }
      const g = fill(TASKS.find(t => t[2] === 'Se vilka filer som ändrats sedan senaste commit'), a => a[0], S.ps); for (let i = 0; i < 2; i++) { release({...g, then: []}, 0); S.blocks[0].y = 5; run('git status'); } bad.push(knownMap()[taskKey(g.task)]); return bad; });
    assert.deepStrictEqual(r, [2], 'minnet räcker under besöket');
  }],
  ['nya kommandon: inställningar, blad och menyraden före första svaret tappar inte bort frågan', async (p, {sh}) => {
    const other = sh === 'ps' ? 'bash' : 'ps', st = () => p.evaluate(() => [mode, prefs.shell, localStorage.getItem('term-shell')]);
    await first(p); await p.evaluate(() => DO.settings()); await p.click(`[data-shell=${other}]`); await p.click(`[data-shell=${sh}]`); await p.keyboard.press('Escape'); assert.deepStrictEqual(await st(), ['shell', sh, null], 'inställningar');
    await p.evaluate(() => DO.about()); await p.keyboard.press('Escape'); assert.deepStrictEqual(await st(), ['shell', sh, null], 'blad');
    await p.evaluate(() => DO.start()); assert.deepStrictEqual(await p.evaluate(() => [mode, known.on]), ['play', true], 'Ny runda i menyraden'); assert.ok((await st())[2]);
    await p.evaluate(() => sessionStorage.removeItem('ny')); await p.reload(); await p.evaluate(() => { openSide('run'); /** @type {HTMLElement} */ (side.querySelector('[data-side=run]')).click(); }); assert.deepStrictEqual(await p.evaluate(() => [mode, known.on]), ['play', true], 'Run i sidofältet');
    await p.evaluate(() => { DO.about(); DO.settings(); }); await p.keyboard.press('Escape'); assert.strictEqual(await p.evaluate(() => mode), 'pause', 'inställningar från ett blad mitt i rundan tar inte bort rundan');
    await p.evaluate(() => { sessionStorage.removeItem('ny'); }); await p.reload(); await p.keyboard.press('Shift+M'); assert.deepStrictEqual(await p.evaluate(() => [mode, known.on]), ['menu', false], 'Caps Lock');
  }],
  ['nya kommandon: tre fel i rad ger rätt råd, även den som inte löst något än', async (p, {cmd}) => {
    const tip = async (/** @type {number} */ stage) => { await p.evaluate(stage => { known.on = true; prefs.pack = 'fs'; start(); S.spawnIn = 1e9; const t = TASKS.find(t => t[2] === 'Skapa mappen {d}'); knownMap()[taskKey(t)] = stage; release({...fill(t, () => 'demo', S.ps), then: []}, 0); S.blocks[0].y = 5; window.said = ''; const say = petSay; petSay = (t, ...a) => { said = t; say(t, ...a); }; }, stage); for (const x of ['a1', 'a2', 'a3']) await cmd(x); return p.evaluate(() => said); };
    assert.match(await tip(0), /står efter "skriv:"/); assert.match(await tip(1), /Början av kommandot står på blocket/); assert.match(await tip(2), /skriv hint/);
  }],
  ['quizets bästa resultat sparas bara när det är bättre', async (p, {sh}) => {
    const play = n => p.evaluate(n => { prefs.pack = 'git'; quiz(); Q.right = n; Q.i = Q.qs.length; quizEnd(); return JSON.parse(localStorage.getItem('term-quiz') ?? '{}'); }, n);
    const key = `git-${sh}`; assert.deepStrictEqual(await play(0), {}); assert.strictEqual((await play(5))[key].r, 5); assert.strictEqual((await play(3))[key].r, 5); assert.strictEqual((await play(9))[key].r, 9);
    await p.keyboard.press('Escape'); await p.reload(); await p.evaluate(() => setKind('quiz')); assert.match(await p.innerText('[data-pack=git]'), /bäst 9 av/);
  }],
  ['full eller spärrad lagring: resultatet säger att det inte sparades', async p => {
    const text = () => p.innerText('#screen');
    const play = () => p.evaluate(() => { prefs.pack = 'git'; start(); S.score = 500; gameOver(); }), quizDone = () => p.evaluate(() => { quiz(); Q.right = 5; quizEnd(); });
    await play(); assert.doesNotMatch(await text(), /kunde inte sparas/); await quizDone(); assert.doesNotMatch(await text(), /kunde inte sparas/);
    await p.evaluate(() => { localStorage.clear(); Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); }; });
    await play(); assert.match(await text(), /kunde inte sparas/); await quizDone(); assert.match(await text(), /kunde inte sparas/);
  }],
  ['kraschen sitter kvar efter omladdning, fel steg börjar om och rätt steg lagar datorn', async (p, {sh, cmd}) => {
    await cmd('start'); await cmd(sh === 'ps' ? 'format c:' : 'rm -rf / --no-preserve-root'); await p.reload(); await p.waitForSelector('#crashin');
    const say = async s => { await p.fill('#crashin', s); await p.press('#crashin', 'Enter'); }, step = () => p.evaluate(() => JSON.parse(localStorage.getItem('term-crash'))?.step);
    await say('boot usb'); await say('select disk 0'); assert.strictEqual(await step(), 2); await say('select disk 1'); assert.strictEqual(await step(), 0);
    for (const s of ['boot usb', 'select disk 0', 'create partition primary', sh === 'ps' ? 'New-LocalUser du' : 'useradd du']) await say(s);
    assert.strictEqual(await p.evaluate(() => localStorage.getItem('term-crash')), null); await p.waitForSelector('.crash', {state: 'detached', timeout: 5000});
    assert.deepStrictEqual(await p.evaluate(() => [mode, document.activeElement.id]), ['menu', 'cmd']);
  }],
  ['blocket svarar: bokstäverna tänds medan du skriver, bara där hela svaret står, och höjden ändras inte', async (p, {sh}) => {
    const put = (/** @type {number} */ stage, task = 'Se vilka filer som ändrats sedan senaste commit') => p.evaluate(([stage, task]) => { known.on = true; S.spawnIn = 1e9; S.blocks.slice().forEach(remove); const t = TASKS.find(t => t[2] === task); knownMap()[taskKey(t)] = stage; release({...fill(t, a => a[0], S.ps), then: []}, 0); S.blocks[0].y = 5; }, [stage, task]);
    const lit = () => p.evaluate(() => { const e = S.blocks[0].el; return [e.querySelector('.lit')?.textContent ?? '', e.querySelector('.next')?.textContent ?? '', S.blocks[0].h === e.offsetHeight]; }), type = (/** @type {string} */ s) => p.keyboard.type(s);
    await p.evaluate(() => { prefs.pack = 'git'; start(); }); await put(0); assert.deepStrictEqual(await lit(), ['', '', true]);
    await type('git s'); assert.deepStrictEqual(await lit(), ['git s', 't', true]); await p.keyboard.press('Backspace'); await p.keyboard.press('Backspace'); assert.deepStrictEqual(await lit(), ['git', ' ', true]);
    await type('x'); assert.deepStrictEqual(await lit(), ['git', ' ', true], 'inget rött, det gröna stannar'); await p.fill('#cmd', 'git status'); assert.deepStrictEqual(await lit(), ['git status', '', true]);
    await p.fill('#cmd', 'GIT'); assert.strictEqual((await lit())[0], sh === 'ps' ? 'git' : ''); await p.fill('#cmd', 'cd ..; git'); assert.strictEqual((await lit())[0], 'git');
    await p.keyboard.press('Control+r'); assert.strictEqual((await lit())[0], '', 'sökordet i Ctrl+R är inget svar'); await p.keyboard.press('Control+g'); assert.strictEqual((await lit())[0], 'git'); await p.keyboard.press('Escape'); await p.keyboard.press('Escape'); assert.strictEqual((await lit())[0], 'git', 'kvar efter paus');
    await p.fill('#cmd', 'git st'); await put(0); assert.deepStrictEqual(await lit(), ['git st', 'a', true], 'texten stod redan på raden'); await p.fill('#cmd', '');
    for (const stage of [1, 2]) { await put(stage); const html = () => p.evaluate(() => S.blocks[0].el.innerHTML), was = await html(); await type('git status'); assert.strictEqual(await html(), was, `steg ${stage} avslöjar inget`); await p.fill('#cmd', ''); }
    await put(0); await p.evaluate(() => enterAgent('claude')); await type('git'); assert.strictEqual((await lit())[0], '', 'text till agenten'); await p.fill('#cmd', '!git'); assert.strictEqual((await lit())[0], 'git'); await p.evaluate(() => leaveAgent());
  }],
  ['blocket svarar: landar det mitt i ordet är bokstäverna kvar, och SQL på två rader tänds vidare', async (p, {cmd}) => {
    const lit = () => p.evaluate(() => { const b = S.blocks[0], e = [...b.el.querySelectorAll('.lit')].filter(x => x.checkVisibility()); return [e.map(x => x.textContent).join('|'), b.h === b.el.offsetHeight]; });
    for (const stage of [0, 2]) {
      await p.evaluate(stage => { known.on = true; prefs.pack = 'git'; start(); S.spawnIn = 1e9; const t = TASKS.find(t => t[2] === 'Se vilka filer som ändrats sedan senaste commit'); knownMap()[taskKey(t)] = stage; release({...fill(t, a => a[0], S.ps), then: []}, 0); S.blocks[0].y = 5; }, stage);
      await p.keyboard.type('git s'); assert.deepStrictEqual(await lit(), [stage ? '' : 'git s', true]);
      await p.evaluate(() => { const b = S.blocks[0]; b.y = S.H - b.h; tick(.01); }); assert.deepStrictEqual(await lit(), ['git s', true], 'landat: svaret står där'); await p.keyboard.type('ta'); assert.deepStrictEqual(await lit(), ['git sta', true]);
      await p.fill('#cmd', ''); assert.deepStrictEqual(await lit(), ['', true]);
    }
    await p.evaluate(() => { known.on = true; prefs.pack = 'fs'; start(); S.spawnIn = 1e9; const [b, ...then] = chainParts(fill(TASKS.find(t => Array.isArray(t[3][0]) && t[0] === 'fs' && (!S.ps || t[5])), a => a[0], S.ps)); release({...b, steps: [b, ...then].flatMap(x => x.steps), then: []}, 0); const x = S.blocks[0]; x.y = S.H - x.h; tick(.01); });
    const step = (/** @type {number} */ i) => p.evaluate(i => show(S.blocks[0].steps[i][0].raw), i), one = await step(0), two = await step(1);
    await p.keyboard.type(one); assert.deepStrictEqual(await lit(), [one, true], 'samlad kedja, steg 1'); await p.keyboard.press('Enter'); assert.deepStrictEqual(await lit(), ['', true]); await p.keyboard.type(two.slice(0, 3)); assert.deepStrictEqual(await lit(), [two.slice(0, 3), true], 'steg 2');
    await p.evaluate(() => { known.on = true; prefs.pack = 'sql'; start(); S.spawnIn = 1e9; run('sqlite3 butik.db'); const T = TASKS.find(t => t[2] === 'Visa kunderna sorterade efter namn'); knownMap()[taskKey(T)] = 0; release({...fill(T, a => a[0], S.ps), then: []}, 0); });
    await p.fill('#cmd', ''); await cmd('select *'); await p.keyboard.type('from'); assert.deepStrictEqual(await lit(), ['SELECT * FROM', true]); await p.keyboard.press('Control+c'); assert.deepStrictEqual(await lit(), ['', true]);
  }],
  ['blocket svarar: varje svar håller höjden för varje bokstav, även med tecken som < och "', async p => {
    const bad = await p.evaluate(() => { known.on = true; prefs.pack = 'all'; start(); S.spawnIn = 1e9; const bad = [];
      for (const t of TASKS.filter(t => !S.ps || t[5])) for (const b of chainParts(fill(t, a => a.at(-1), S.ps))) { knownMap()[taskKey(b.task)] = 0; release({...b, then: []}, 0); const x = S.blocks[0], say = x.el.querySelector('.say b'), ans = say.textContent;
        for (let i = 1; i <= ans.length; i += 3) { cmd.value = ans.slice(0, i); sync(); if (x.h !== x.el.offsetHeight || say.textContent !== ans || say.querySelector('.lit').textContent.length < i) bad.push(cmd.value); }
        S.blocks.length = 0; x.el.remove(); }
      return bad; });
    assert.deepStrictEqual(bad, []);
  }],
  ['träffen: poängen syns helt i brunnen, stämmer med räknaren, och inget blir kvar', async (p, {sh, cmd}) => {
    const put = (/** @type {any} */ o = {}) => p.evaluate(o => { S.spawnIn = 1e9; for (let i = 0; i < (o.n ?? 1); i++) { release({...fill(TASKS.find(t => t[2] === 'Skapa mappen {d}'), () => 'demo' + i + (o.name ?? ''), S.ps), then: []}, 0); const b = S.blocks.at(-1); b.y = o.y ?? 60; b.helped = !!o.helped; if (o.landed) land(b); b.el.style.transform = `translateY(${b.y}px)`; } if (o.line) run(o.line); }, o); // line: i samma bildruta, annars hinner block på samma ställe landa
    const hits = () => p.evaluate(() => { const w = well.getBoundingClientRect(); return [...document.querySelectorAll('.gain')].map(e => { const an = e.getAnimations()[0]; an.pause(); const at = t => { an.currentTime = t; const r = e.getBoundingClientRect(); return r.top >= w.top - .5 && r.bottom <= w.bottom + .5 && r.left >= w.left - .5 && r.right <= w.right + .5; }, r = [at(180), at(500)]; const box = e.getBoundingClientRect(); return {text: e.innerText, fits: r[0] && r[1], box: [box.left, box.top, box.right, box.bottom]}; }); });
    const score = () => p.evaluate(() => S.score), gone = () => p.waitForFunction(() => !document.querySelector('.gain, .shot'), null, {timeout: 1200}), begin = () => p.evaluate(() => { known.on = false; prefs.pack = 'fs'; start(); });
    for (const o of [{y: 60}, {y: -40}, {y: 1e4, landed: true}, {y: 60, name: 'x'.repeat(90)}]) {
      await begin(); await put(o.landed ? {...o, y: await p.evaluate(() => S.H - 100)} : o); const before = await score(), line = `mkdir demo0${o.name ?? ''}`; await cmd(line);
      assert.deepStrictEqual(await p.evaluate(() => [...document.querySelectorAll('.shot')].map(e => { const an = e.getAnimations()[0], t = term.getBoundingClientRect(); an.pause(); an.currentTime = 179; const r = e.getBoundingClientRect(); return r.left >= t.left - 1 && r.right <= t.right + 1; })), [true], 'ett skott, inne i terminalen'); const [h, ...more] = await hits(), got = await score() - before; assert.ok(got > 0); assert.deepStrictEqual([h.text, h.fits, more.length], [`+${got}\n${line}`, true, 0], JSON.stringify(o)); await gone();
    }
    await begin(); await put({helped: true}); await cmd('mkdir demo0'); const [zero] = await hits(); assert.match(zero.text, /^0 p\n/); assert.strictEqual(await score(), 0); await gone();
    await begin(); const at = await score(); await put({n: 3, y: -30, line: sh === 'ps' ? 'mkdir demo0; mkdir demo1; mkdir demo2' : 'mkdir demo0 demo1 demo2'}); const three = await hits();
    assert.deepStrictEqual(three.map(h => [h.fits, / ×3\n/.test(h.text)]), Array(3).fill([true, true])); assert.strictEqual(three.reduce((s, h) => s + parseInt(h.text.slice(1)), 0), await score() - at);
    for (const a of three) for (const b of three) assert.ok(a === b || a.box[3] <= b.box[1] || b.box[3] <= a.box[1] || a.box[2] <= b.box[0] || b.box[2] <= a.box[0], 'träffarna ligger inte på varandra'); await gone();
    await begin(); await put(); await cmd('mkdir demo0'); await p.keyboard.type('ls'); assert.strictEqual(await p.inputValue('#cmd'), 'ls', 'nästa kommando går att skriva direkt'); await p.keyboard.press('Escape'); assert.ok(!await p.isVisible('.gain'), 'paus döljer träffen'); await p.evaluate(() => { gameOver(); start(); }); assert.strictEqual(await p.evaluate(() => document.querySelectorAll('.gain, .shot').length), 0, 'ny runda');
    await p.evaluate(() => { gameOver(); prefs.kind = 'duel'; start(); }); await put(); await cmd('mkdir demo0'); assert.match((await hits())[0].text, /^\+1\n/); await gone(); await put(); await p.evaluate(() => { S.by = 'claude'; try { run('mkdir demo0'); } finally { S.by = null; } }); assert.strictEqual(await p.evaluate(() => document.querySelectorAll('.gain, .shot').length), 0, 'Claudes block får inget skott');
    await p.emulateMedia({reducedMotion: 'reduce'}); await p.evaluate(() => { gameOver(); prefs.kind = 'game'; }); await begin(); await put(); await cmd('mkdir demo0'); assert.deepStrictEqual(await p.evaluate(() => [document.querySelectorAll('.shot').length, document.querySelectorAll('.gain').length, getComputedStyle($('.gain')).opacity]), [0, 1, '1'], 'reducerad rörelse'); await gone();
  }],
  ['nya kommandon: när ROLLBACK är för sent byter blocket svar, även på raden skriv', async p => {
    const says = await p.evaluate(() => { const o = []; for (const stage of [0, 1]) { known.on = true; prefs.pack = 'sql'; start(); S.spawnIn = 1e9; run('sqlite3 butik.db'); run('BEGIN;'); const T = TASKS.find(t => t[0] === 'sql' && [t[3]].flat(2)[0] === 'ROLLBACK;'); knownMap()[taskKey(T)] = stage; release({...fill(T, a => a[0], S.ps), then: []}, 0); const b = S.blocks[0]; o.push(b.el.querySelector('.say').textContent); run('COMMIT;'); o.push(b.el.querySelector('.say').textContent, b.h === b.el.offsetHeight); } return o; });
    assert.deepStrictEqual(says, ['skriv: ROLLBACK;', 'skriv: .restore natt.db', true, 'ROLLBACK …', '.restore …', true]);
  }],
  ['trädet öppnas bredvid blocken och visar vad varje kommando gjorde, på telefon står det på en rad', async (p, {cmd, sh, wide}) => {
    await first(p); await p.keyboard.press(sh === 'ps' ? '1' : '2'); await p.keyboard.press('Enter');
    const row = (/** @type {string} */ f) => p.evaluate(f => { const e = document.querySelector(`#sideb [data-path="${f}"]`); return e && [e.className, e.querySelector('.tag-t')?.textContent ?? '']; }, f), log = () => p.innerText('#log'), ps = sh === 'ps';
    assert.deepStrictEqual(await p.evaluate(() => [mode, document.activeElement?.id, $('#side').hidden]), ['play', 'cmd', !wide]);
    if (!wide) {
      for (const [c, line] of [['mkdir ny', '# projekt/: + ny/'], ['rm app.log', '# projekt/: − app.log'], ['mv todo.md musik', '# todo.md → projekt/musik/'], ['echo hej >> notes.txt', '# projekt/: ändrad notes.txt'], ['mkdir a; mkdir b; mkdir c; mkdir d', '# projekt/: + a/, + b/, + c/ och 1 till']]) {
        await cmd('clear'); await p.waitForTimeout(50); await cmd(c); assert.strictEqual((await log()).split('\n').filter((/** @type {string} */ l) => /^# (projekt\/:|todo)/.test(l)).join('|'), line);
      }
      await cmd('clear'); await p.waitForTimeout(50); await cmd('ls'); await cmd('cd musik'); await cmd('git status'); assert.doesNotMatch(await log(), /^# .*: (\+|−|ändrad)/m, 'ls, cd och git status ändrar inget');
      return assert.ok(await p.evaluate(() => $('#side').hidden && document.documentElement.scrollWidth <= innerWidth));
    }
    assert.match(await log(), /# Trädet till vänster visar/); assert.ok(await p.evaluate(() => S.lanes === 2 && COLS >= 64), 'två filer och plats för LastWriteTime');
    await cmd('ls'); assert.match((await row('projekt/notes.txt'))[0], /t-look/); assert.strictEqual(/t-look/.test((await row('projekt/.env'))[0]), ps, 'bash ls skriver inte ut .env'); assert.doesNotMatch((await row('recept'))[0], /mark/);
    await cmd('mkdir ny'); assert.deepStrictEqual(await row('projekt/ny'), ['row mark t-new', 'ny']);
    await cmd('rm app.log'); assert.strictEqual(await row('projekt/app.log'), null); assert.match(await p.innerText('#sideb .ghost.t-gone'), /app\.log/); assert.strictEqual(await p.getAttribute('#sideb .ghost', 'aria-hidden'), 'true');
    await p.waitForTimeout(1000); assert.strictEqual(await p.locator('#sideb .ghost, #sideb .mark, #sideb .tag-t').count(), 0, 'inget kvar efteråt');
    await cmd('mv notes.txt n2.txt'); assert.deepStrictEqual(await row('projekt/n2.txt'), ['row mark t-new fly', 'nytt namn']); assert.ok(await p.evaluate(() => $('#sideb .fly').getAnimations().length > 0));
    await cmd('mv todo.md musik'); assert.deepStrictEqual(await row('projekt/musik'), ['row mark t-edit', 'ändrad']); assert.ok(await p.evaluate(() => { const g = $('#sideb .ghost'); return /todo/.test(g.textContent) && getComputedStyle(g).position === 'absolute'; }), 'raden glider till den hopfällda mappen');
    await cmd('echo hej >> README.md'); assert.deepStrictEqual(await row('projekt/README.md'), ['row mark t-edit', 'ändrad']);
    await cmd('cd musik'); assert.match((await row('projekt/musik'))[0], /sel/); assert.doesNotMatch((await row('projekt'))[0], /sel/); assert.ok(await row('projekt/musik/todo.md'), 'mappen fälls ut');
    await cmd('cd ../..'); assert.match(await p.innerText('#sideb .sec.sel'), /du står här/i);
    await cmd('mkdir "<b>å ö</b>"'); assert.strictEqual(await p.locator('#sideb .nm b').count(), 0);
    assert.doesNotMatch(await log(), /^# .*: (\+|−|ändrad)/m, 'trädet syns, så ingen rad'); assert.strictEqual(await p.evaluate(() => document.activeElement?.id), 'cmd');
    // stängt är stängt: nästa runda öppnar det inte, och då kommer raden i loggen
    await p.click('[data-do=explorer]'); await cmd('exit'); await p.waitForTimeout(900); await p.keyboard.press('Enter'); assert.deepStrictEqual(await p.evaluate(() => [mode, $('#side').hidden]), ['play', true]);
    await cmd('mkdir ny'); assert.match(await log(), /^# projekt\/: \+ ny\/$/m); await p.click('[data-do=explorer]'); await cmd('mkdir ny2'); assert.deepStrictEqual(await row('projekt/ny2'), ['row mark t-new', 'ny']);
  }],
  ['trädet: två listningar på en rad tänder båda, flytten syns hela vägen, Enter på en rad behåller fokus', async (p, {cmd, wide}) => {
    if (!wide) return;
    await cmd('start'); await p.evaluate(() => { S.spawnIn = 1e9; });
    await cmd('ls spel; ls musik'); assert.deepStrictEqual(await p.evaluate(() => [...document.querySelectorAll('#sideb .t-look')].map(e => /** @type {HTMLElement} */ (e).dataset.path)), ['projekt/musik', 'projekt/spel']);
    await cmd('touch zz; ls; rm zz'); assert.doesNotMatch(await p.getAttribute('#sideb [data-path="projekt"]', 'class'), /mark/, 'bara det som skrevs ut');
    await cmd('mv todo.md musik'); assert.strictEqual(await p.evaluate(() => { const g = $('#sideb .ghost'), a = g.getAnimations()[0]; a.pause(); a.currentTime = 300; return getComputedStyle(g).opacity; }), '1', 'bleknar först när den är framme');
    const at = () => p.evaluate(() => [document.activeElement?.dataset.path, document.activeElement?.className]);
    await p.focus('[data-path="projekt/spel"]'); await p.keyboard.press('Enter'); assert.deepStrictEqual(await at(), ['projekt/spel', 'row open']); await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); assert.strictEqual((await at())[0], 'projekt/spel/highscore.txt');
    await p.keyboard.type('ls'); assert.strictEqual(await p.inputValue('#cmd'), 'ls', 'bokstäver går till prompten');
  }],
  ['trädet: smalare fönster stänger det, reducerad rörelse står stilla, en ny runda börjar rent', async (p, {cmd, wide}) => {
    if (!wide) return;
    await cmd('start'); await p.setViewportSize({width: 1000, height: 800}); await p.waitForFunction(() => $('#side').hidden); await cmd('mkdir a'); assert.match(await p.innerText('#log'), /^# projekt\/: \+ a\/$/m);
    await p.setViewportSize({width: 1280, height: 800}); await p.waitForFunction(() => wideTree.matches); await p.evaluate(() => { gameOver(); start(); }); assert.ok(await p.evaluate(() => !$('#side').hidden), 'fönstret stängde det, inte du');
    await cmd('rm app.log'); await p.evaluate(() => { gameOver(); start(); }); assert.strictEqual(await p.locator('#sideb .ghost, #sideb .mark').count(), 0); assert.ok(await p.locator('[data-path="projekt/app.log"]').count());
    await p.emulateMedia({reducedMotion: 'reduce'}); await cmd('rm app.log'); await cmd('mv todo.md musik'); await cmd('mkdir b'); assert.strictEqual(await p.locator('#sideb .ghost').count(), 0);
    assert.strictEqual(await p.evaluate(() => $('#sideb').getAnimations({subtree: true}).length), 0); assert.strictEqual(await p.innerText('[data-path="projekt/b"] .tag-t'), 'ny'); await p.waitForTimeout(1100); assert.strictEqual(await p.locator('#sideb .mark').count(), 0);
  }],
  ['bonus: tredje blocket är märkt, dubblar poängen efter det i 20 s speltid, och inget följer med ut ur rundan', async (p, {cmd, sh}) => {
    await bonusRound(p); const H = await p.evaluate(() => S.H);
    assert.deepStrictEqual(await p.evaluate(() => { mkBlock('a'); mkBlock('b'); mkBlock('c'); return S.blocks.map(b => [b.el.classList.contains('perk'), b.el.querySelector('.tag').textContent, b.h]); }).then((/** @type {any[]} */ r) => r.map(([on, tag, h]) => [on, tag, h - r[0][2]])), [[false, 'fil', 0], [false, 'fil', 0], [true, 'fil bonus: dubbla poäng', 0]], 'märkt, och lika hög');
    assert.ok(await p.evaluate(() => { const b = S.blocks[2].el, [t, h] = ['.tag', '.hlp'].map(s => b.querySelector(s).getBoundingClientRect()); return t.right < h.left - 20; }), 'plats för ⚠ och ?');
    const gain = async (/** @type {string} */ c) => { const was = await p.evaluate(() => { document.querySelectorAll('.gain').forEach(e => e.remove()); return S.score; }); await cmd(c); const [now, label, line] = await p.evaluate(() => [S.score, $('.gain b').textContent, [...$('#log').children].map(e => e.textContent).filter(l => /^# \+/.test(l)).at(-1)]); return [now - was, label, line?.split(' ')[1]]; };
    const chip = () => p.evaluate(() => { const c = $('#boost'); return [c.textContent, c.offsetWidth > 0, getComputedStyle(well).boxShadow !== 'none']; });
    assert.deepStrictEqual(await gain('mkdir c'), [20, '+20', '+20'], 'bonusblocket betalar som vanligt'); assert.match(await p.innerText('#log'), sh === 'ps' ? /dubbla poäng i 20 s\. Som Tee-Object,/ : /dubbla poäng i 20 s\. Som tee,/);
    assert.deepStrictEqual(await gain('mkdir a'), [40, '+40', '+40']); assert.deepStrictEqual(await chip(), ['2x poäng 20 s', true, true]);
    for (const w of p.viewportSize().width > 700 ? [1280, 1200, 1000, 720] : [393, 360, 320]) { // även med trädet öppet bredvid
      await p.setViewportSize({width: w, height: 800}); await p.waitForTimeout(150); assert.deepStrictEqual(await p.evaluate(() => { const [c, t, r, a] = ['#boost', '.ptabs .on', innerWidth > 700 ? '.pright' : '.mob', '.ptabs'].map(s => $(s).getBoundingClientRect()); return [c.left >= t.right, c.right <= r.left + 1, r.right <= a.right + 1, document.documentElement.scrollWidth <= innerWidth]; }), [true, true, true, true], 'får plats i ' + w);
    }
    await p.setViewportSize({width: p.viewportSize().width > 700 ? 1280 : 393, height: p.viewportSize().width > 700 ? 800 : 851}); assert.strictEqual(await p.evaluate(() => { resized(); return S.H; }), H, 'brunnen lika hög');
    assert.deepStrictEqual(await p.evaluate(() => { const {time, boost} = S, bad = []; for (let t = 0; t < 200; t += .0167) { S.time = t; S.boost = {kind: 'double', until: t + 20}; boostDraw(); if ($('#boost').textContent !== '2x poäng 20 s') bad.push(t); } Object.assign(S, {time, boost}); boostDraw(); return bad.length; }), 0, 'aldrig 21 s när den startar');
    await p.evaluate(() => tenths(55)); assert.strictEqual((await chip())[0], '2x poäng 15 s');
    await p.evaluate(() => { frozen = false; pause(true); }); await p.waitForTimeout(1200); assert.strictEqual((await chip())[0], '2x poäng 15 s', 'paus stoppar klockan'); await p.evaluate(() => { frozen = true; pause(false); });
    await p.evaluate(() => { S.blocks = []; mkBlock('d'); help(S.blocks[0]); pause(false); }); assert.strictEqual((await gain('mkdir d'))[0], 0, 'noll förblir noll');
    await p.evaluate(() => tenths(151)); assert.deepStrictEqual(await chip(), ['', false, false]); assert.match(await p.innerText('#log'), /# bonusen är slut/); await p.evaluate(() => { S.blocks = []; mkBlock('e'); }); assert.strictEqual((await gain('mkdir e'))[0], 20);
    for (const end of ['gameOver()', 'pause(true); start()', 'gameOver(); menu()', 'quiz()']) { await p.evaluate(e => { start(); takeBonus('slow'); stats(); if ($('#boost').hidden) throw new Error('ingen bonus att städa'); (0, eval)(e); }, end); assert.deepStrictEqual(await chip(), ['', false, false], end); }
  }],
  ['bonus: halv fart bromsar bara block som syns helt, och inget block landar på ett annat i luften', async p => {
    await bonusRound(p);
    const r = await p.evaluate(() => {
      const none = () => { S.blocks.forEach(b => b.el.remove()); S.blocks = []; }, fall = (/** @type {number} */ y) => { none(); mkBlock('a'); S.blocks[0].y = y; tenths(1); return S.blocks[0].y - y; };
      const full = [fall(50), fall(-40)]; S.boost = {kind: 'slow', until: 1e9}; const slow = [fall(50), fall(-40)];
      S.spawnIn = 5; tenths(1); const busy = 5 - S.spawnIn; none(); S.spawnIn = .45; tenths(1); const idle = .45 - S.spawnIn; none(); S.spawnIn = 1e9;
      mkBlock('a'); S.blocks[0].y = 5; mkBlock('b'); let met = false, air = false; for (let i = 0; i < 600 && !S.blocks[0].landed; i++) { tenths(1); const [a, b] = S.blocks; met ||= Math.abs(b.y + b.h - a.y) < .01; air ||= b.landed && !a.landed; }
      return [slow[0] / full[0], slow[1] / full[1], busy, idle].map(x => +x.toFixed(4)).concat([met, air, mode]);
    });
    assert.deepStrictEqual(r, [.5, 1, .05, .1, true, false, 'play']);
  }],
  ['bonus: städningen tar bara landade block utan poäng, och finns inget att städa blir det halv fart', async (p, {cmd, sh}) => {
    await bonusRound(p); await p.evaluate(() => { for (const n of ['a', 'b']) { mkBlock(n); S.blocks.at(-1).y = S.H; tenths(1); } mkBlock('c'); mkBlock('d'); S.blocks[2].y = 0; });
    assert.strictEqual(await p.innerText('.perk .bonus'), 'bonus: städa brunnen'); await cmd('mkdir c');
    assert.deepStrictEqual(await p.evaluate(() => [S.score, S.boost, S.blocks.map(b => b.text)]), [20, null, ['Skapa mappen d']]); assert.match(await p.innerText('#log'), sh === 'ps' ? /städade\. Som Remove-Item \*\.tmp:/ : /städade\. Som rm \*\.tmp:/);
    await p.evaluate(() => { S.blocks[0].bonus = 'sweep'; }); await cmd('mkdir d'); assert.strictEqual(await p.evaluate(() => S.boost.kind), 'slow'); assert.match(await p.innerText('#log'), sh === 'ps' ? /inget kvar att städa, så du får halv fart i 15 s\. Start-Sleep 15 / : /inget kvar att städa, så du får halv fart i 15 s\. sleep 15 /);
  }],
  ['bonus: förloras vid landning och hjälp, inte av ledtråd eller svaret på blocket, och finns inte mot Claude', async (p, {cmd}) => {
    await bonusRound(p);
    for (const [what, f, stage, kept] of [['landat', 'b => { b.y = S.H; tenths(1); }', 3, false], ['hjälpkortet', 'b => { help(b); pause(false); }', 3, false], ['sökrutan', 'b => { DO.search(); closeSide(); pause(false); }', 3, false], ['ledtråd', 'b => tip(b)', 3, true], ['svaret på blocket', 'b => b', 0, true]]) {
      const got = await p.evaluate(([f, stage]) => { gameOver(); start(); S.spawnIn = 1e9; S.dealt = 2; known.on = true; knownMap()[taskKey(MKDIR)] = stage; mkBlock('c'); const b = S.blocks[0]; b.y = 10; (0, eval)(f)(b); return [b.el.classList.contains('perk'), !!b.el.querySelector('.bonus'), /skriv: /.test(b.el.textContent)]; }, [f, stage]);
      assert.deepStrictEqual(got, [kept, kept, stage === 0], what); await cmd('mkdir c'); assert.deepStrictEqual(await p.evaluate(() => [S.blocks.length, S.boost?.kind ?? null]), [0, kept ? 'double' : null], what);
    }
    await p.evaluate(() => { S.boost = null; S.dealt = 2; S.charges = 1; mkBlock('c'); }); await cmd('clear'); assert.deepStrictEqual(await p.evaluate(() => [S.blocks.length, S.boost]), [0, null], 'clear ger ingen bonus');
    // SQL: berättelsens block och vägen ut räknas inte, nästa block får bonusen
    assert.deepStrictEqual(await p.evaluate(() => { gameOver(); prefs.pack = 'sql'; start(); S.spawnIn = 1e9; S.dealt = 2; for (const re of [/^ROLLBACK/, /^\.restore/, /^\.tables/]) release({...fill(TASKS.find(t => t[0] === 'sql' && re.test([t[3]].flat(2)[0])), a => a[0], S.ps), then: []}, 0); return S.blocks.map(b => b.bonus ?? null); }), [null, null, 'double']);
    await p.evaluate(() => { gameOver(); prefs.pack = 'fs'; prefs.kind = 'duel'; start(); S.spawnIn = 1e9; for (const n of 'abcdefghij') mkBlock(n); }); assert.strictEqual(await p.locator('.perk').count(), 0, 'mot Claude');
  }],
  ['bonus: en vanlig runda ger den på block 3 och 10, och reducerad rörelse står stilla', async p => {
    await bonusRound(p);
    for (const pack of ['fs', 'git', 'all']) {
      const got = await p.evaluate(pack => { gameOver(); prefs.pack = pack; start(); const seen = /** @type {any[]} */ ([]), all = new Set(); for (let t = 0; t < 3000 && all.size < 10 && mode === 'play'; t++) { tenths(1); for (const b of S.blocks) if (!all.has(b)) { all.add(b); seen.push(b.bonus ?? null); } const b = S.blocks.find(x => !x.landed && x.y > 0); if (b) run(b.steps[b.step][0].raw.replace('{any}', 'x')); } return seen.slice(0, 10); }, pack);
      assert.deepStrictEqual(got, [null, null, 'double', null, null, null, null, null, null, 'slow'], pack);
    }
    const anim = () => p.evaluate(() => getComputedStyle(S.blocks.at(-1).el, '::before').animationName); await p.evaluate(() => { gameOver(); start(); S.spawnIn = 1e9; S.dealt = 2; mkBlock('c'); });
    assert.strictEqual(await anim(), 'perk'); await p.emulateMedia({reducedMotion: 'reduce'}); assert.strictEqual(await anim(), 'none');
  }],
];
// En runda där tiden bara går med tenths(tiondelar) och mkBlock(namn) släpper blocket "Skapa mappen namn"
async function bonusRound(/** @type {any} */ p) {
  await p.evaluate(() => {
    const g = /** @type {any} */ (globalThis), real = tick;
    g.frozen = true; tick = dt => { if (!g.frozen) real(dt); }; g.tenths = (/** @type {number} */ n) => { for (let i = 0; i < n && mode === 'play'; i++) real(.1); };
    g.MKDIR = TASKS.find(t => t[2] === 'Skapa mappen {d}'); g.mkBlock = (/** @type {string} */ n) => { release({...fill(g.MKDIR, () => n, S.ps), then: []}, 0); S.blocks.at(-1).y = 0; };
    known.on = false; prefs.pack = 'fs'; prefs.level = 1; start(); S.spawnIn = 1e9;
  });
}
// Som en ny besökare: tom lagring (init-skriptet nedan sätter annars term-shell)
async function first(/** @type {any} */ p) {
  await p.addInitScript(() => { if (!sessionStorage.getItem('ny')) { sessionStorage.setItem('ny', '1'); localStorage.clear(); localStorage.setItem('term-sound', 'false'); } });
  await p.reload(); await p.waitForFunction(() => document.activeElement?.id === 'cmd');
}
(async () => {
  const RUN = CHECKS.filter(([n]) => n.includes(process.argv[3] ?? '')); assert.ok(RUN.length, 'ingen kontroll heter så');
  const b = await chromium.launch(), bad = [];
  for (const sh of ['bash', 'ps']) for (const w of [393, 1280]) for (const [name, fn] of RUN) {
    const wide = w > 700, c = await b.newContext({viewport: {width: w, height: wide ? 800 : 851}, hasTouch: !wide, isMobile: !wide}), p = await c.newPage(), errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(s => { localStorage.setItem('term-shell', JSON.stringify(s)); localStorage.setItem('term-sound', 'false'); }, sh);
    await p.goto(url); await p.waitForFunction(() => document.activeElement?.id === 'cmd');
    try { await fn(p, {sh, wide, cmd: async s => { await p.fill('#cmd', s); await p.press('#cmd', 'Enter'); }}); assert.deepStrictEqual(errs, []); }
    catch (e) { bad.push(`${sh} ${w} ${name}: ${e.message.split('\n')[0]}`); }
    await c.close();
  }
  await b.close();
  console.log(bad.length ? `FAIL ${bad.length}:\n${bad.join('\n')}` : `PASS ${RUN.length} av ${CHECKS.length} kontroller, båda skalen, 393 och 1280 px`);
  process.exit(bad.length ? 1 : 0);
})();

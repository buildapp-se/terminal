// Rättningen i index.html. Kör: node terminal.test.js
// Läser den rena logiken mellan pure:start och pure:end ur sidan.
const assert = require('assert');
const fs = require('fs');

const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
// Hela sidans skript ska gå att tolka, inte bara den rena delen: ett syntaxfel utanför den stoppar spelet helt
new Function(html.slice(html.indexOf('<script>') + 8, html.lastIndexOf('</script>')));
const src = html.slice(html.indexOf('/* pure:start'), html.indexOf('/* pure:end */'));
const {bonusKind, knownClean, knownStep, knownCount, taskKey, TASKS, PACKS, POOLS, tokenize, segments, units, canon, same, fill, parts, fake, WORLD, makeQuiz, clash, NEAR, syntax, maxLvFor, lvOf, complete, PET_STAGES, petStage, binStr, binParts, lampSum, lampMode, kills, udiff, diffStat, diffCls, gitRefs, rev, logOf, pathspec, DANGER, danger, STEPTEXT, chainParts, lineParts, isoDay, merge3, renameName, similar, ignoreRule, explainLine, nameOf, findBack, keyOf, isSQL, OOPS, SQLSEED, sqlRun, sqlKey, sqlSame, sqlSplit, sqlBox, sqlFail, dbHurt, claudePace, fallTime, wrongAnswer, duelBeaten, ALSO, typedPart, worldDiff, worldLine} =
  new Function(src + '; return {bonusKind, knownClean, knownStep, knownCount, taskKey, TASKS, PACKS, POOLS, tokenize, segments, units, canon, same, fill, parts, fake, WORLD, makeQuiz, clash, NEAR, syntax, maxLvFor, lvOf, complete, PET_STAGES, petStage, binStr, binParts, lampSum, lampMode, kills, udiff, diffStat, diffCls, gitRefs, rev, logOf, pathspec, DANGER, danger, STEPTEXT, chainParts, lineParts, isoDay, merge3, renameName, similar, ignoreRule, explainLine, nameOf, findBack, keyOf, isSQL, OOPS, SQLSEED, sqlRun, sqlKey, sqlSame, sqlSplit, sqlBox, sqlFail, dbHurt, claudePace, fallTime, wrongAnswer, duelBeaten, ALSO, typedPart, worldDiff, worldLine};')();

const key = s => canon(tokenize(s));
const eq = (a, b) => assert.ok(same(key(a), key(b)), `${a}  borde godkännas som  ${b}`);
const ne = (a, b) => assert.ok(!same(key(a), key(b)), `${a}  borde INTE godkännas som  ${b}`);

// Bokstäverna som tänds på blocket: hur långt raden stämmer med svaret
for (const [answer, line, fold, n] of [
  ['Get-ChildItem', 'Get-ChildItem', true, 13], ['Get-ChildItem', 'get-ch', true, 6], ['Get-ChildItem', 'Get-Content', true, 5], ['Get-ChildItem', 'ls', true, 0], ['Get-ChildItem', '', true, 0], ['ls', '   ', false, 0],
  ['git status', 'Git', false, 0], ['git status', 'git status', false, 10], ['git status', 'git status -s', false, 10], ['git status', '  git', false, 3],
  ['ls', 'cd x; l', false, 1], ['ls', 'cd x &&ls', false, 2], ['ls', 'cd x || ls', false, 2], ['ls', 'ls; cd', false, 2],
  ['git commit -m "a; b"', 'git commit -m "a; b', false, 19], ['git commit -m "meddelande"', 'git commit -m "fixa', false, 15], ['SELECT * FROM kunder;', 'select * from kunder;', true, 21],
]) assert.strictEqual(typedPart(answer, line, fold), n, `${answer} mot ${line}`);

// Vad ett kommando ändrade i trädet, och raden som säger det när trädet inte syns
{
  const {spel} = /** @type {any} */ (WORLD.projekt);
  /** @type {[string[], any, string][]} */
  const rows = [ // kommandona, skillnaden, raden i loggen
    [['mkdir backup'], {added: [['projekt/backup', true]]}, '# projekt/: + backup/'],
    [['rm app.log'], {removed: [['projekt/app.log', false]]}, '# projekt/: − app.log'],
    [['rm -r spel'], {removed: [['projekt/spel', true]]}, '# projekt/: − spel/'], // en rad, inte en per fil
    [['echo x >> notes.txt'], {changed: [['projekt/notes.txt', false]]}, '# projekt/: ändrad notes.txt'],
    [['mv todo.md musik'], {moved: [['projekt/todo.md', 'projekt/musik/todo.md', false]]}, '# todo.md → projekt/musik/'],
    [['mv todo.md ..'], {moved: [['projekt/todo.md', 'todo.md', false]]}, '# todo.md → ~/'],
    [['mv todo.md ny.md'], {moved: [['projekt/todo.md', 'projekt/ny.md', false]]}, '# todo.md → ny.md'],
    [['mv todo.md musik/ny.md'], {moved: [['projekt/todo.md', 'projekt/musik/ny.md', false]]}, '# todo.md → projekt/musik/ny.md'],
    [['mv spel lekar'], {moved: [['projekt/spel', 'projekt/lekar', true]]}, '# spel/ → lekar/'],
    [['mv todo.md notes.txt'], {moved: [['projekt/todo.md', 'projekt/notes.txt', false]]}, '# todo.md → notes.txt'], // målet fanns: ändrat, inte nytt
    [['cp -r spel kopia'], {added: [['projekt/kopia', true]]}, '# projekt/: + kopia/'],
    [['touch spel/a.txt'], {added: [['projekt/spel/a.txt', false]]}, '# projekt/spel/: + a.txt'],
    [['mkdir ../x'], {added: [['x', true]]}, '# ~/: + x/'],
    [['mkdir a b c d e f g'], {added: ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map(x => ['projekt/' + x, true])}, '# projekt/: + a/, + b/, + c/ och 4 till'],
    [['rm app.log', 'mkdir b'], {added: [['projekt/b', true]], removed: [['projekt/app.log', false]]}, '# projekt/: + b/, − app.log'],
    [['touch a', 'rm a'], {}, ''], [['ls', 'cd spel'], {}, ''],
    [['rm -rf .hemligt', 'rm -rf .git', 'touch spel/.git'], {}, ''], // trädet visar dem inte, så raden avslöjar dem inte
  ];
  for (const [cmds, want, line] of rows) {
    const world = structuredClone(WORLD);
    let cwd = ['projekt'];
    for (const c of cmds) cwd = fake(world, cwd, key(c), false).cwd;
    const d = worldDiff(WORLD, world, cmds.some(c => c.startsWith('mv ')));
    assert.deepStrictEqual(d, {added: [], removed: [], changed: [], moved: [], ...want}, cmds.join('; '));
    assert.strictEqual(worldLine(d), line);
  }
  // en flytt bara om raden hade ett mv: rm a; touch b med tomma filer är två saker. Samma namn vinner över samma mapp
  const d = (/** @type {any} */ a, /** @type {any} */ b, m = true) => worldDiff(a, b, m);
  assert.deepStrictEqual(d({a: ''}, {b: ''}, false), {added: [['b', false]], removed: [['a', false]], changed: [], moved: []});
  assert.deepStrictEqual(d({a: '', b: '', m: {}}, {c: '', m: {a: ''}}).moved, [['a', 'm/a', false], ['b', 'c', false]]);
  assert.deepStrictEqual(d({a: '1'}, {b: '2'}).moved, []);
  // ett klonat repo syns när det tas bort (changes() hoppar över det), en fil som blir mapp är båda, och namn ur Object är vanliga namn
  assert.deepStrictEqual(d({klon: {'.git': {}, a: ''}}, {}).removed, [['klon', true]]);
  assert.deepStrictEqual(d({x: 'a'}, {x: {}}), {added: [['x', true]], removed: [['x', false]], changed: [], moved: []});
  assert.deepStrictEqual(d({}, JSON.parse('{"__proto__": {"a": ""}, "constructor": ""}')).added, [['__proto__', true], ['constructor', false]]);
  // ls säger vilka rader den skrev ut: inte de dolda, och bara de som filtret släpper igenom
  const listed = (/** @type {string} */ c, ps = false) => /** @type {any} */ (fake(structuredClone(WORLD), ['projekt'], canon(tokenize(c, ps), ps), ps)).listed;
  assert.ok(listed('ls').includes('projekt/spel') && !listed('ls').includes('projekt/.env') && listed('ls -a').includes('projekt/.env'));
  assert.deepStrictEqual(listed('ls spel').sort(), Object.keys(spel).map(k => 'projekt/spel/' + k).sort());
  assert.deepStrictEqual(listed('ls *.log'), ['projekt/app.log']); assert.deepStrictEqual(listed('Get-ChildItem *.log', true), ['projekt/app.log']);
  assert.ok(listed('ls -R').includes('projekt/spel/spel.py') && !listed('ls -aR').some((/** @type {string} */ p) => /\/\.\.?$/.test(p))); assert.deepStrictEqual(listed('Get-ChildItem *.py -Recurse', true), ['projekt/spel/spel.py']);
  assert.ok(listed('ls ..').includes('recept')); assert.ok(listed('Get-ChildItem', true).includes('projekt/.env'));
}

// Snäll rättning: flaggordning, ihopslagna flaggor, citattecken, ./ och avslutande /
eq('grep -nr TODO .', 'grep -rn TODO .');
eq('grep -r -n TODO .', 'grep -rn TODO .');
eq('git commit -am "fixa menyn"', "git commit -a -m 'fixa menyn'");
eq('git commit -m "fixa menyn" -a', 'git commit -am "fixa menyn"');
eq('mkdir ./musik/', 'mkdir musik');
eq('mv notes.txt docs/', 'mv notes.txt docs');
eq('gh repo create tradgard --push --source . --public', 'gh repo create tradgard --public --source=. --push');
eq('rm -fr demo', 'rm -rf demo');
eq('find . -name *.js', 'find . -name "*.js"');
eq(`curl -d "{\\"namn\\":\\"test\\"}" -H 'Content-Type: application/json' -X POST https://api.example.com/items`,
  `curl -X POST -H "Content-Type: application/json" -d '{"namn":"test"}' https://api.example.com/items`);
eq('echo hej>notes.txt', 'echo hej > notes.txt');

// Men inte för snäll
ne('git commit -m fixa menyn', 'git commit -m "fixa menyn"');
ne('mkdir bilder', 'mkdir musik');
ne('mv a b', 'mv b a');
ne('rm -r demo', 'rm demo');
ne('ls -l', 'ls -a');

// Jokern {any} för fria commit-meddelanden
assert.ok(same(key('git commit -m "vad som helst"'), key('git commit -m {any}')));
assert.ok(!same(key('git commit "vad som helst"'), key('git commit -m {any}')));

// Kedjor och flera argument
assert.deepStrictEqual(segments(tokenize('mkdir a && cd a; ls')).length, 3);
assert.deepStrictEqual(units(['mkdir', '-p', 'a', 'b']), [['mkdir', '-p', 'a'], ['mkdir', '-p', 'b']]);
assert.deepStrictEqual(units(['mv', 'a', 'b']), [['mv', 'a', 'b']]);
assert.deepStrictEqual(segments(tokenize('grep x f | wc -l')).length, 1);
assert.throws(() => tokenize('git commit -m "oavslutat'));

// Varje uppgift: mallarna fylls helt, och varje godkänt svar godkänns mot sig självt
let n = 0;
for (const t of TASKS) {
  for (let i = 0; i < 20; i++) {
    const b = fill(t, a => a[Math.floor(Math.random() * a.length)]);
    assert.ok(!/\{(?!any\})\w+\}/.test(b.text + b.why + b.steps.flat().map(a => a.raw).join()), `ofylld mall i: ${t[2]}`);
    for (const s of b.steps) for (const a of s) {
      assert.ok(same(keyOf(a.raw.replace('{any}', '"x y"')), a.key), `svaret godkänns inte: ${a.raw}`);
      n++;
    }
  }
  assert.ok(Object.hasOwn(PACKS, t[0]) && t[0] !== 'all' && [].concat(t[1]).every(l => l >= 1 && l <= 5), `fel paket eller nivå: ${t[2]}`);
  assert.ok(!/—/.test(t[2] + t[4]), `tankstreck i: ${t[2]}`);
}
// {x2} skiljer sig alltid från {x}, även när slumpen alltid väljer det första ordet
for (const t of ['{f} {f2}', '{f2} {f}']) {
  const [a, c] = fill(['fs', 1, t, 'x', ''], a => a[0]).text.split(' ');
  assert.notStrictEqual(a, c);
}
for (const t of TASKS) fill(t, a => a[0]); // får inte hänga sig

// PowerShell: alias, skiftläge, förkortade och namngivna parametrar
const pkey = s => canon(tokenize(s, true), true);
const eqp = (a, b) => assert.ok(same(pkey(a), pkey(b)), `PS: ${a}  borde godkännas som  ${b}
${pkey(a)}
${pkey(b)}`);
const nep = (a, b) => assert.ok(!same(pkey(a), pkey(b)), `PS: ${a}  borde INTE godkännas som  ${b}`);
eqp('ls', 'Get-ChildItem');
eqp('dir', 'Get-ChildItem');
eqp('get-childitem -force', 'Get-ChildItem -Force');
eqp('mkdir musik', 'New-Item -ItemType Directory musik');
eqp('ni musik -Type Directory', 'New-Item -ItemType Directory musik');
eqp('rm demo -r', 'Remove-Item demo -Recurse');
eqp('Remove-Item -Path demo -Recurse -Force', 'Remove-Item demo -Force -Recurse');
eqp('Get-Content app.log -Last 20', 'Get-Content app.log -Tail 20');
eqp('gc app.log -tail 20', 'Get-Content app.log -Tail 20');
eqp('sls TODO notes.txt', 'Select-String TODO notes.txt');
eqp('Select-String -Path notes.txt -Pattern TODO', 'Select-String TODO notes.txt');
eqp(String.raw`cd ~\musik`, 'Set-Location ~/musik');
eqp('kill 4821', 'Stop-Process -Id 4821');
eqp('echo hej > notes.txt', 'Write-Output hej > notes.txt');
eqp('git commit -m "fixa menyn"', "git commit -m 'fixa menyn'");
nep('rm -rf demo', 'Remove-Item demo -Recurse -Force');
nep('ls -la', 'Get-ChildItem -Force');
nep('Select-String notes.txt TODO', 'Select-String TODO notes.txt');
// Varje PowerShell-svar godkänns av sig självt
let np = 0;
for (const t of TASKS) if (t[5]) for (const s of fill(t, a => a[0], true).steps) for (const a of s) {
  assert.ok(same(keyOf(a.raw.replace('{any}', '"x y"'), true), a.key), `PS-svaret godkänns inte: ${a.raw}`); np++;
}

// Hjälpkortet: varje del av varje godkänt svar har en förklaring
const missing = new Set();
for (const t of TASKS) for (const pick of [a => a[0], a => a[a.length - 1]])
  for (const s of fill(t, pick).steps) for (const a of s)
    for (const [p, d] of parts(a.raw)) if (!d || /undefined/.test(d)) missing.add(`${a.raw}  ->  ${p}`);
for (const t of TASKS) if (t[5]) for (const pick of [a => a[0], a => a[a.length - 1]])
  for (const s of fill(t, pick, true).steps) for (const a of s)
    for (const [p, d] of parts(a.raw, true)) if (!d || /undefined/.test(d)) missing.add(`PS ${a.raw}  ->  ${p}`);
assert.ok(!missing.size, `förklaring saknas:\n${[...missing].join('\n')}`);

// Låtsasfilsystemet: samma värld i båda skalen. PowerShell med skiftläget kvar (keep), som spelet kör det.
function shell(ps) {
  const fs = structuredClone(WORLD), env = {};
  const sh = s => { const r = fake(fs, sh.cwd, canon(tokenize(s, ps), ps, true), ps, env); if (r) sh.cwd = r.cwd; return r; };
  sh.fs = fs; sh.env = env;
  sh.cwd = ['projekt'];
  sh.out = s => sh(s).out.join('\n');
  sh.bad = (s, re) => assert.throws(() => sh(s), re, `${s} borde ge fel`);
  return sh;
}
let sh = shell(false);
assert.ok(/spel/.test(sh.out('ls')) && !/\.env/.test(sh.out('ls')), 'ls visar inte dolda filer');
assert.strictEqual(sh('ls').seen, 'projekt');
assert.ok(/\.env/.test(sh.out('ls -a')) && /\.hemligt/.test(sh.out('ls -la')));
sh('cd spel'); assert.deepStrictEqual(sh.cwd, ['projekt', 'spel']);
assert.ok(/Gissa/.test(sh.out('python spel.py')));
sh('cd ../..'); assert.deepStrictEqual(sh.cwd, []);
assert.ok(/högre upp/.test(sh.out('cd ..')));
assert.ok(sh('cd ~').same, 'cd dit du står ändrar ingenting');
sh('cd projekt');
sh.bad('cat nope.txt', /cat: nope.txt: No such file or directory/);
sh.bad('cd notes.txt', /Not a directory/);
sh('mkdir demo'); sh.bad('mkdir demo', /File exists/);
sh('touch demo/a.txt'); assert.ok(sh('touch demo/a.txt').same);
sh.bad('rm demo', /Is a directory/); sh.bad('rmdir demo', /Directory not empty/);
sh('rm -r demo'); assert.ok(!/demo/.test(sh.out('ls')));
sh('mv notes.txt musik'); assert.ok(/notes\.txt/.test(sh.out('ls musik')));
sh('echo hej > x.txt'); sh('echo da >> x.txt'); assert.strictEqual(sh.out('cat x.txt'), 'hej\nda'); assert.strictEqual(sh.out('wc -l x.txt'), '2 x.txt');
assert.strictEqual(sh('head -n 3 app.log').out.length, 3); assert.strictEqual(sh('tail -5 app.log').out.length, 5);
sh.bad('rm -rf /', /dangerous/);
sh('mkdir -p a/b/c'); sh('cd a/b/c'); assert.deepStrictEqual(sh.cwd, ['projekt', 'a', 'b', 'c']);
sh('rm -r ../../../a'); assert.deepStrictEqual(sh.cwd, ['projekt'], 'mappen du stod i togs bort');
sh('cd ~/recept'); assert.deepStrictEqual(sh.cwd, ['recept']);

sh = shell(true);
assert.ok(/\.env/.test(sh.out('Get-ChildItem')) && !/\.hemligt/.test(sh.out('gci')), 'på Windows är .env inte dold, .hemligt är det');
assert.ok(/\.hemligt/.test(sh.out('gci -Force')));
sh.bad('ls -la', /Get-ChildItem : A parameter cannot be found that matches parameter name 'la'/);
sh('Set-Location SPEL'); assert.deepStrictEqual(sh.cwd, ['projekt', 'spel'], 'PowerShell hittar det riktiga namnet');
sh('cd ..');
sh.bad('Set-Location nope', /Error: Set-Location : Cannot find path 'C:\\Users\\du\\projekt\\nope' because it does not exist\.$/);
sh.bad('Remove-Item musik', /has children and the Recurse parameter was not specified/);
assert.ok(/demo/.test(sh.out('New-Item -ItemType Directory demo'))); sh.bad('mkdir demo', /already exists/);
sh.bad('Rename-Item notes.txt todo.md', /Cannot create a file when that file already exists/);
assert.strictEqual(sh('Get-Content app.log -Tail 3').out.length, 3);
sh('Remove-Item musik -Recurse'); assert.ok(!/musik/.test(sh.out('ls')));

// Fynd från testagenterna 2026-10-17
for (const w of ['toString -a', 'constructor', '__proto__', 'hasOwnProperty -x']) for (const ps of [false, true]) canon(tokenize(w, ps), ps); // får inte kasta
sh = shell(false);
assert.strictEqual(sh('mkdir'), null, 'mkdir utan argument: MISSING-texten i spelet');
sh.bad('mv notes.txt', /missing destination file operand/);
sh.bad('echo hej >', /unexpected token `newline'/);
sh.bad('rm -r .', /refusing to remove/); sh.bad('rm -rf ~', /hemmapp/);
sh.bad('mv spel spel/inne', /subdirectory of itself/); sh.bad('cp -r musik musik', /into itself/);
sh.bad('mkdir -p notes.txt/a', /Not a directory/);
sh('mkdir __proto__'); assert.ok(/__proto__/.test(sh.out('ls')), '__proto__ är en vanlig mapp');
assert.deepStrictEqual(segments(tokenize('cd x && ls || pwd')).map(g => g.op), [undefined, '&&', '||']);
sh = shell(true);
assert.strictEqual(sh('touch x.txt'), null, 'touch finns inte i PowerShell');
sh.bad('Remove-Item', /Supply values for the following parameters:\nPath\[0\]:/);
sh.bad('rm -f notes.txt', /ambiguous. Possible matches include: -Filter -Force/);
sh.bad('rm -rf spel', /parameter name 'rf'\./);
assert.ok(/\.hemligt/.test(sh.out('gci -fo')), '-fo är -Force, inte tvetydigt');
assert.ok(sh('cd').same && sh.cwd.length, 'cd utan argument står kvar i PowerShell 5.1');

// När agenten stannar: Patriks egna kommandon, flaggor i valfri ordning
eq('gh pr merge -R Elwyndaz/forskning 8 --merge', 'gh pr merge 8 -R Elwyndaz/forskning --merge');
eq('gh pr merge 8 --merge --repo Elwyndaz/forskning', 'gh pr merge 8 --repo Elwyndaz/forskning --merge');
ne('gh pr merge 9 -R Elwyndaz/forskning --merge', 'gh pr merge 8 -R Elwyndaz/forskning --merge');
ne('gh pr merge 8 -R Elwyndaz/annat --merge', 'gh pr merge 8 -R Elwyndaz/forskning --merge');
eq('git branch -D fix-login dark-mode', 'git branch -D fix-login dark-mode');

// Varje uppgift i Filer & mappar går att köra mot världen utan att skalet kraschar
for (const ps of [false, true]) for (const t of TASKS) if (t[0] === 'fs' && (!ps || t[5])) for (const pick of [a => a[0], a => a[a.length - 1]]) {
  const s = shell(ps);
  for (const st of fill(t, pick, ps).steps) try { s(st[0].raw.replace('{any}', 'x')); }
  catch (e) { assert.ok(!/undefined|TypeError/.test(e.message + e.name), `${st[0].raw}: ${e.message}`); }
}

// Quizläget: tio frågor per paket, rätt svar finns med, inga dubbletter, inget felsvar som också godkänns
const sizes = {};
for (const ps of [false, true]) for (const pack of Object.keys(PACKS)) for (let r = 0; r < 60; r++) {
  const qs = makeQuiz(pack, ps), tag = `${pack} ${ps ? 'ps' : 'bash'}`;
  sizes[tag] = Math.min(sizes[tag] ?? 99, qs.length);
  for (const q of qs) {
    const txt = q.pairs ? q.pairs.flatMap(x => [x.text, x.cmd]) : q.options;
    assert.ok(!txt.some(x => /\{\w+\}/.test(x)), `${tag}: omallat ord i ${txt}`);
    if (q.pairs) { assert.ok(q.pairs.every((x, i) => q.pairs.every((y, j) => i === j || !clash(x, y))), `${tag}: par krockar`); continue; }
    assert.strictEqual(new Set(q.options).size, q.options.length, `${tag}: dubbla alternativ ${q.options}`);
    assert.ok(q.options.length >= 3, `${tag}: för få alternativ till ${q.ask}`);
    assert.strictEqual(q.options[q.answer], q.kind === 'vilket' ? q.it.cmd : q.it.text);
  }
}
// NEAR pekar på uppgifterna med deras text, så en omskriven text får inte tappa krocken
for (const g of NEAR) for (const t of g) assert.ok(TASKS.some(x => x[2] === t), `NEAR: ingen uppgift heter ${t}`);
const small = Object.entries(sizes).filter(([, n]) => n < 10);
assert.ok(!small.length, `quiz med färre än tio frågor: ${small.map(x => x.join(' ')).join(', ')}`);

// Testagenternas småfynd 2026-10-17, bash
sh = shell(false);
const o = s => sh.out(s);
sh('cd spel'); sh('cd ../musik'); assert.strictEqual(o('cd -'), '/home/du/projekt/spel', 'cd - går tillbaka och skriver mappen');
sh.cwd = ['projekt'];
assert.strictEqual(o('ls *.txt'), 'notes.txt', 'ls *.txt'); assert.strictEqual(o('echo *.md'), 'README.md todo.md');
sh('cp app.log b.log'); sh('rm *.log'); assert.ok(!/\.log/.test(o('ls')), 'rm *.log');
sh.bad('ls *.xyz', /cannot access '\*\.xyz'/);
assert.strictEqual(o('wc notes.txt'), ' 3  7 44 notes.txt', 'wc utan flagga: rader, ord, byte');
assert.ok(/ total$/.test(o('wc -l notes.txt todo.md')), 'wc med flera filer har en totalrad');
assert.strictEqual(o('cat notes.txt todo.md').split('\n').length, 6, 'cat med två filer');
assert.ok(/^==> notes\.txt <==/.test(o('head -n 1 notes.txt todo.md')), 'head med flera filer har rubriker');
sh('cp ../recept/pannkakor.txt p.txt'); assert.strictEqual(o('tail -n +3 p.txt'), '2,5 dl vetemjöl\n1 nypa salt', 'tail -n +3');
sh.bad('./notes.txt', /Permission denied/); sh.bad('./musik', /Is a directory/);
assert.strictEqual(o('ls -1 spel'), 'highscore.txt\nspel.py'); assert.ok(/^\.:\n[\s\S]*\.\/spel:\nhighscore\.txt  spel\.py/.test(o('ls -R')), 'ls -R');
assert.strictEqual(o('ls -d spel'), 'spel');
assert.strictEqual(o('cat < notes.txt').split('\n')[0], 'köp mjölk'); assert.strictEqual(o('wc -l < notes.txt'), '3', 'wc -l < fil skriver inget filnamn');
assert.strictEqual(o('echo $HOME'), '/home/du'); assert.strictEqual(o('echo ~'), '/home/du');
assert.strictEqual(o('echo $PATH'), '/usr/local/bin:/usr/bin:/bin:/home/du/.local/bin', 'echo $PATH skriver sökvägen, inte texten $PATH');
assert.strictEqual(o('node -e "console.log(1+1)"'), '2', 'node -e kör koden'); assert.strictEqual(o("python -c 'print(\"hej\"); print(6*7)'"), 'hej\n42', 'python -c');
assert.strictEqual(o('bash -c "cd spel && ls"'), 'highscore.txt  spel.py', 'bash -c'); assert.deepStrictEqual(sh.cwd, ['projekt'], 'bash -c tar inte med mappen ut'); sh.bad('bash -c hejsan', /line 1: hejsan: command not found/);
sh.bad('cd spel musik', /too many arguments/);
sh('mkdir ut'); sh('mv notes.txt todo.md ut'); assert.strictEqual(o('ls ut'), 'notes.txt  todo.md', 'mv med flera källor');
sh.bad('mv README.md app.js deploy.sh', /target 'deploy.sh' is not a directory/);
// bash: kommandon som saknades
assert.strictEqual(o('find . -name "*.js"'), './server/server.js'); assert.strictEqual(o('find spel -type f'), 'spel/highscore.txt\nspel/spel.py');
assert.ok(/inga träffar/.test(sh('find . -name nope').note));
assert.strictEqual(o('grep -r API_KEY .'), './.env:API_KEY=hunter2', 'grep -r hittar dolda filer');
assert.strictEqual(o('grep -n mjölk ut/notes.txt'), '1:köp mjölk'); assert.strictEqual(o('grep -c ERROR ../projekt/README.md'), '0');
assert.strictEqual(o('grep -ci error server/server.log'), '3');
assert.ok(/^\.\n├── [\s\S]*\n\d+ directories, \d+ files$/.test(o('tree')), 'tree: ' + o('tree'));
assert.ok(/less visar en sida/.test(o('less README.md')));
sh('export PORT=3000'); assert.strictEqual(o('echo $PORT'), '3000'); assert.ok(/^PORT=3000$/m.test(o('env')));
sh('X=hej'); assert.strictEqual(o('echo $X'), 'hej'); sh('unset X'); assert.strictEqual(o('echo $X'), '');
sh.bad('$HOME', /bash: \/home\/du: Is a directory/);
assert.ok(/inga träffar/.test(sh('grep -r zzz .').note));
sh('ls > lista.txt'); assert.ok(/spel/.test(o('cat lista.txt')), '> fungerar för alla kommandon, inte bara echo');
sh('ls -a > lista.txt'); assert.ok(/\.env/.test(o('cat lista.txt')), 'flaggorna följer med före >');
// Rader skalet vägrar
assert.strictEqual(syntax(tokenize('ls ;;'), false), "bash: syntax error near unexpected token `;;'");
assert.strictEqual(syntax(tokenize('ls |'), false), 'bash: syntax error: unexpected end of file');
assert.strictEqual(syntax(tokenize('ls |', true), true), 'An empty pipe element is not allowed.');
assert.strictEqual(syntax(tokenize('ls ;;', true), true), null, 'PowerShell tål tomma satser');
assert.strictEqual(syntax(tokenize('cd a && ls; pwd'), false), null);
// mutationstestet 2026-12-02: operatorn som bash pekar ut (jämfört med bash 5.3 -c), och vad PowerShell tål
{ const sx = (s, ps = false) => syntax(tokenize(s, ps), ps), near = t => `bash: syntax error near unexpected token \`${t}'`, EOF = 'bash: syntax error: unexpected end of file';
  assert.strictEqual(sx('&& ls'), near('&&')); assert.strictEqual(sx('|| ls'), near('||')); assert.strictEqual(sx('; ls'), near(';'));
  assert.strictEqual(sx('ls && ; ls'), near(';')); assert.strictEqual(sx('ls ; && ls'), near('&&')); assert.strictEqual(sx('ls || && ls'), near('&&'));
  assert.strictEqual(sx('ls ||'), EOF); assert.strictEqual(sx('ls &&'), EOF); assert.strictEqual(sx('ls ;'), null, 'avslutande ; är tillåtet');
  assert.strictEqual(sx('ls | sort', true), null); assert.strictEqual(sx('| ls', true), 'An empty pipe element is not allowed.');
  assert.strictEqual(sx('ls ; | sort', true), 'An empty pipe element is not allowed.'); }

// PowerShell
sh = shell(true);
sh('New-Item -ItemType Directory demo'); assert.strictEqual(typeof sh.fs.projekt.demo, 'object', 'New-Item -ItemType Directory skapar en mapp, även med stort D');
sh('Move-Item notes.txt musik'); assert.ok(/notes\.txt/.test(o('ls musik')), 'Move-Item in i en mapp');
sh('New-Item -Path demo -Name a.txt -Value hej'); assert.strictEqual(sh.fs.projekt.demo['a.txt'], 'hej', 'New-Item -Name -Value');
sh('New-Item -Name b.txt'); assert.strictEqual(sh.fs.projekt['b.txt'], '', 'New-Item -Name utan -Path skapar här');
sh.bad('New-Item b.txt', /already exists/); sh('New-Item b.txt -Value ny -Force'); assert.strictEqual(sh.fs.projekt['b.txt'], 'ny', '-Force skriver över');
sh.bad('Move-Item b.txt todo.md', /already exists/); sh('Move-Item b.txt todo.md -Force'); assert.strictEqual(sh.fs.projekt['todo.md'], 'ny');
assert.ok(/todo\.md/.test(o('Get-ChildItem *.md')) && !/notes/.test(o('gci *.md')), 'jokertecken i sökvägen');
assert.ok(/server\.js/.test(o('Get-ChildItem -Recurse -Filter *.js')), '-Recurse -Filter');
assert.ok(/server\\server\.js/.test(o('gci -Recurse -Name -File')), '-Name ger relativa namn');
assert.ok(!/\.env|README/.test(o('gci -Directory')) && /spel/.test(o('gci -Directory')), '-Directory');
assert.ok(/\.hemligt/.test(o('gci -Hidden')) && !/spel/.test(o('gci -Hidden')), '-Hidden visar bara dolda');
sh('rm todo.md, deploy.sh'); assert.ok(!/todo\.md|deploy\.sh/.test(o('ls')), 'rm a, b');
sh.bad('Remove-Item README.md app.log', /A positional parameter cannot be found that accepts argument 'app.log'/);
sh('cd..'); assert.deepStrictEqual(sh.cwd, []); sh('cd projekt'); sh.bad('cd\\', /bara din hemmapp/);
assert.strictEqual(o('$HOME'), 'C:\\Users\\du'); assert.ok(/C:\\Users\\du\\projekt/.test(o('$PWD')));
assert.strictEqual(o('$true'), 'True', '$true skriver True'); assert.strictEqual(o('echo $false'), 'False');
sh('Set-Location $HOME'); assert.deepStrictEqual(sh.cwd, []); sh('cd projekt');
sh.bad('Remove-Item .hemligt -Recurse', /sufficient access rights/); sh('Remove-Item .hemligt -Recurse -Force'); assert.ok(!sh.fs.projekt['.hemligt']);
sh.bad('Rename-Item README.md musik/R.md', /represents a path/);
sh('New-Item hej.sh'); assert.ok(/Windows öppnar hej\.sh/.test(o('.\\hej.sh'))); sh.bad('.\\nope.sh', /is not recognized/);
sh('New-Item x.ps1'); sh.bad('.\\x.ps1', /running scripts is disabled/);
sh.bad('ls -l', /Missing an argument for parameter 'LiteralPath'/); sh.bad('ls -a', /Missing an argument for parameter 'Attributes'/);
assert.strictEqual(o('Test-Path musik'), 'True'); assert.strictEqual(o('Test-Path nope'), 'False'); assert.strictEqual(o('Test-Path musik -PathType Leaf'), 'False');
assert.ok(/README\.md/.test(o('Get-Item README.md'))); sh.bad('Get-Item .git', /Could not find item/);
assert.ok(/skärmen/.test(o('Write-Host hej > w.txt')) && sh.fs.projekt['w.txt'] === '', 'Write-Host går inte till filen');
assert.strictEqual(o('Write-Output hej då'), 'hej\ndå', 'Write-Output: ett ord per rad');
sh('Write-Output hej | Out-File o.txt'); assert.strictEqual(sh.fs.projekt['o.txt'], 'hej');
assert.ok(/öppnas/.test(o('ii README.md')) && /öppnas/.test(o('start README.md')) && /Utforskaren/.test(o('explorer .')));
assert.ok(/Folder PATH listing[\s\S]*├───bilder/.test(o('tree')) && /spel\.py/.test(o('tree /F')), 'tree och tree /F');
sh('$env:PORT = 3000'); assert.strictEqual(o('$env:PORT'), '3000'); assert.ok(/PORT\s+3000/.test(o('Get-ChildItem env:')));
assert.ok(/README\.md:1:# projekt/.test(o('Select-String projekt README.md')));
assert.ok(/spel\\spel\.py:1:import random/.test(o('Get-ChildItem -Recurse | Select-String random')));
sh.bad('cat < notes.txt', /reserved for future use/);

// Små paket får minst 7 olika uppgifter redan på nivå 1, i båda skalen
for (const ps of [false, true]) for (const pack of Object.keys(PACKS)) {
  const lv = maxLvFor(pack, ps, 1), n = TASKS.filter(t => (t[0] === pack || (pack === 'all' && t[0] !== 'sql')) && (!ps || t[5]) && lvOf(t, ps) <= lv).length;
  assert.ok(n >= 7, `${pack} ${ps ? 'ps' : 'bash'}: bara ${n} uppgifter på nivå 1`);
}
// mutationstestet 2026-12-02: PowerShell och Allt börjar också lätt, ett okänt paket stannar på 5, och svårighet per skal läses rätt
assert.strictEqual(maxLvFor('git', true, 1), 1); assert.strictEqual(maxLvFor('all', false, 1), 1); assert.strictEqual(maxLvFor('finns-inte', false, 1), 5);
assert.deepStrictEqual([lvOf(['fs', [1, 3]], false), lvOf(['fs', [1, 3]], true), lvOf(['fs', [1, 3]]), lvOf(['fs', 2], true)], [1, 3, 1, 2]);
assert.strictEqual(maxLvFor('git', false, 1), 1, 'git börjar med de 7 lätta'); assert.strictEqual(maxLvFor('fs', false, 1), 1, 'stora paket börjar fortfarande med det lättaste');

// Inget svar i Filer & mappar säger 'Missing an argument' i en ny värld (PowerShell)
for (const t of TASKS) if (t[0] === 'fs' && t[5]) for (const st of fill(t, a => a[0], true).steps) {
  const s = shell(true);
  try { s(st[0].raw); } catch (e) { assert.ok(!/Missing an argument|positional parameter/.test(e.message), `${st[0].raw}: ${e.message}`); }
}

// Tab: kommandon, filer, mappar med /, dolda bara med punkt, gemensam början, PowerShell utan hänsyn till skiftläge
{
  const w = structuredClone(WORLD), cmds = ['git', 'grep', 'gh', 'ls'];
  assert.deepStrictEqual(complete(w, ['projekt'], 'gr', false, cmds), {line: 'grep ', list: ['grep'], base: ''});
  assert.strictEqual(complete(w, ['projekt'], 'g', false, cmds).line, 'g', 'flera träffar utan gemensam början: raden står kvar');
  assert.deepStrictEqual(complete(w, ['projekt'], 'g', false, cmds).list, ['gh', 'git', 'grep']);
  assert.strictEqual(complete(w, ['projekt'], 'cd mu', false, cmds).line, 'cd musik/');
  assert.strictEqual(complete(w, ['projekt'], 'cat spel/sp', false, cmds).line, 'cat spel/spel.py ');
  assert.strictEqual(complete(w, ['projekt'], 'cat no', false, cmds).line, 'cat notes.txt ');
  assert.ok(!complete(w, ['projekt'], 'ls ', false, cmds).list.some(n => n.startsWith('.')), 'dolda syns inte utan punkt');
  assert.ok(complete(w, ['projekt'], 'ls .e', false, cmds).line === 'ls .env ', 'dolda med punkt');
  assert.strictEqual(complete(w, ['projekt'], 'cd MU', true, cmds).line, 'cd musik\\', 'PowerShell: skiftläge spelar ingen roll, mappar får \\');
  assert.strictEqual(complete(w, ['projekt'], 'cat nope/x', false, cmds).list.length, 0);
  assert.strictEqual(complete(w, ['projekt'], 'Get-Ch', true, ['Get-ChildItem', 'Get-Content']).line, 'Get-ChildItem ');
  // mutationstestet 2026-12-02: gemensam början fylls i, men det man skrivit byts inte mot annat skiftläge
  assert.strictEqual(complete(w, ['projekt'], 'G', true, ['Get-ChildItem', 'Get-Content']).line, 'Get-C');
  assert.strictEqual(complete(w, ['projekt'], 'GET-C', true, ['Get-ChildItem', 'Get-Content']).line, 'GET-C');
  assert.strictEqual(complete(w, ['projekt'], '  gr', false, cmds).line, '  grep ', 'mellanslag först: fortfarande ett kommando');
  assert.deepStrictEqual(complete(w, ['projekt'], 'cat nope/x', false, cmds), {line: 'cat nope/x', list: [], base: 'cat nope/'});
  assert.deepStrictEqual(complete(w, ['projekt'], 'cat qqq', false, cmds), {line: 'cat qqq', list: [], base: 'cat '}, 'inga träffar: raden står kvar');
  w.projekt['zz2.txt'] = ''; w.projekt['zz1.txt'] = '';
  assert.deepStrictEqual(complete(w, ['projekt'], 'cat zz', false, cmds), {line: 'cat zz', list: ['zz1.txt', 'zz2.txt'], base: 'cat '}, 'listan i bokstavsordning');
}
// Bit: stadierna är tvåpotenserna från 1, och binärt räknas i hela nibbles
assert.deepStrictEqual(PET_STAGES.map(s => s[0]), [0, ...Array.from({length: PET_STAGES.length - 1}, (_, i) => 2 ** i)], 'Bit växer vid 1, 2, 4, 8 ...');
assert.deepStrictEqual([0, 1, 3, 4, 7, 8, 9, 1024, 5000].map(petStage), [0, 1, 2, 3, 3, 4, 4, PET_STAGES.length - 1, PET_STAGES.length - 1]);
assert.deepStrictEqual([0, 1, 2, 3, 4].map(binStr), ['0000', '0001', '0010', '0011', '0100']);
assert.strictEqual(binStr(18), '0001 0010'); assert.strictEqual(binStr(255), '1111 1111');
assert.strictEqual(binParts(13), '8 + 4 + 1'); assert.strictEqual(binParts(0), '0'); assert.strictEqual(binParts(16), '16'); assert.strictEqual(binParts(1028), '1 024 + 4', 'svenska mellanslag i tusental');
assert.strictEqual(lampSum(11), '1 0 1 1 = 8 + 2 + 1 = 11'); assert.strictEqual(lampSum(4), '0 1 0 0 = 4'); assert.strictEqual(lampSum(0), '0 0 0 0 = 0');
// git diff: unified diff med tre rader sammanhang, borttaget före tillagt
{
  const d = udiff('notes.txt', 'a\nb\nc\nd\ne\nf\ng\nh', 'a\nb\nc\nd\nE\nf\ng\nh\ni').join('\n');
  assert.match(d, /^diff --git a\/notes\.txt b\/notes\.txt\nindex [0-9a-f]{7}\.\.[0-9a-f]{7} 100644\n--- a\/notes\.txt\n\+\+\+ b\/notes\.txt\n/);
  assert.ok(d.endsWith('@@ -2,7 +2,8 @@ a\n b\n c\n d\n-e\n+E\n f\n g\n h\n+i'), d);
  const far = udiff('x', [...'abcdefghijklmnop'].join('\n'), [...'Abcdefghijklmnop'].join('\n').replace('p', 'P'));
  assert.deepStrictEqual(far.filter(l => l.startsWith('@@')), ['@@ -1,4 +1,4 @@', '@@ -13,4 +13,4 @@ l'], 'långt isär: två stycken, sammanhanget är raden före stycket');
  assert.deepStrictEqual(udiff('ny.txt', undefined, 'hej').slice(1), ['new file mode 100644', 'index 0000000..' + udiff('ny.txt', undefined, 'hej')[2].slice(-7), '--- /dev/null', '+++ b/ny.txt', '@@ -0,0 +1 @@', '+hej']);
  assert.deepStrictEqual(udiff('x', 'a\nb', 'a').slice(-3), ['@@ -1,2 +1 @@', ' a', '-b']);
  const gone = udiff('gone', 'a', undefined);
  assert.deepStrictEqual(gone.slice(1), ['deleted file mode 100644', 'index ' + gone[2].slice(6, 13) + '..0000000', '--- a/gone', '+++ /dev/null', '@@ -1 +0,0 @@', '-a']);
  // tom fil är noll rader, inte en tom rad (avläst i git 2.55)
  assert.deepStrictEqual(udiff('e', '', 'a').slice(-2), ['@@ -0,0 +1 @@', '+a']);
  assert.deepStrictEqual(udiff('f', 'a', '').slice(-2), ['@@ -1 +0,0 @@', '-a']);
  // sex oförändrade rader emellan blir ett stycke, sju blir två (git 2.55)
  const twelve = [...Array(12)].map((_, i) => String(i + 1));
  const with2 = (a, b) => twelve.map(l => (l === '1' ? 'X' : l === a ? b : l)).join('\n');
  assert.deepStrictEqual(udiff('g', twelve.join('\n'), with2('8', 'Y')).filter(l => l.startsWith('@@')), ['@@ -1,11 +1,11 @@']);
  assert.deepStrictEqual(udiff('h', twelve.join('\n'), with2('9', 'Y')).filter(l => l.startsWith('@@')), ['@@ -1,4 +1,4 @@', '@@ -6,7 +6,7 @@']);
  // sammanhanget efter @@ (avläst i git 2.55): närmaste rad före stycket i gamla filen som börjar med ASCII-bokstav, _ eller $;
  // å, indrag och siffror hoppas över, kapat vid 80 byte utan halva tecken, blanktecken sist bort, inget när stycket börjar på rad 1
  const hd = (a, b) => udiff('x', a.join('\n'), b.join('\n')).filter(l => l.startsWith('@@'));
  assert.deepStrictEqual(hd(['abc', 'ålder', '1', '2', '3', '4'], ['abc', 'ålder', '1', '2', '3', 'x']), ['@@ -3,4 +3,4 @@ abc']);
  const km = ['köp mjölk', '  indrag', 'ålder', '_x', '1', '2', '3', '4', '5', 'slut'];
  assert.deepStrictEqual(hd(km, km.map(l => (l === '4' ? 'fyra' : l))), ['@@ -5,6 +5,6 @@ _x']);
  assert.deepStrictEqual(hd(km, km.map(l => (l === '2' ? 'två' : l))), ['@@ -3,7 +3,7 @@ köp mjölk']);
  const long = 'a'.repeat(79) + 'ä tail';
  assert.deepStrictEqual(hd([long, '1', '2', '3', '4', '5'], [long, '1', '2', '3', '4', 'x']), ['@@ -3,4 +3,4 @@ ' + 'a'.repeat(79)]);
  const rub = 'Rubrik med väldigt lång text som går långt förbi åttio tecken i bredd för att se hur git kapar raden här   ';
  assert.deepStrictEqual(hd([rub, '1', '2', '3', '4', '5', '6'], [rub, '1', '2', '3', '4', 'x', '6']), ['@@ -3,5 +3,5 @@ Rubrik med väldigt lång text som går långt förbi åttio tecken i bredd för']);
  assert.deepStrictEqual(hd(['Ab   ', '1', '2', '3', '4'], ['Ab   ', '1', '2', '3', 'x']), ['@@ -2,4 +2,4 @@ Ab']);
  // index-raden: sju hexsiffror som beror på innehållet
  const idx = [...Array(200)].map((_, i) => udiff('x', 'a', 'v' + i)[1]);
  assert.ok(idx.every(l => /^index [0-9a-f]{7}\.\.[0-9a-f]{7} 100644$/.test(l)), 'index-raden: ' + idx.find(l => !/^index [0-9a-f]{7}\.\.[0-9a-f]{7} 100644$/.test(l)));
  assert.strictEqual(udiff('x', 'a', 'w201')[1], 'index e40c292..00b4ebd 100644', 'en hash som börjar med nollor behåller dem');
  // sifferkolumnen i --stat är lika bred som det största talet
  assert.deepStrictEqual(diffStat([['a', udiff('a', undefined, 'r\n'.repeat(11) + 'r')], ['b', udiff('b', 'x', 'y')]]), [' a | 12 ++++++++++++', ' b |  2 +-', ' 2 files changed, 13 insertions(+), 1 deletion(-)']);
  assert.ok(new Set(idx).size > 190,'hashen ska bero på innehållet');
  // varje stycke stämmer mot filerna och diffen är minimal (lika många +/- som utanför längsta gemensamma följden)
  const lcs = (A, B) => { const T = A.map(() => new Array(B.length + 1).fill(0)).concat([new Array(B.length + 1).fill(0)]);
    for (let i = A.length - 1; i >= 0; i--) for (let j = B.length - 1; j >= 0; j--) T[i][j] = A[i] === B[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]); return T[0][0]; };
  let seed = 7; const rnd = n => (seed = (seed * 1103515245 + 12345) % 2147483648) % n;
  for (let k = 0; k < 400; k++) {
    const A = [...Array(rnd(9))].map(() => 'abc'[rnd(3)]), B = [...Array(rnd(9))].map(() => 'abc'[rnd(3)]), out = udiff('r', A.join('\n'), B.join('\n'));
    const body = out.slice(out.findIndex(l => l.startsWith('@@')));
    if (A.join('\n') === B.join('\n')) { assert.strictEqual(out.findIndex(l => l.startsWith('@@')), -1); continue; }
    assert.strictEqual(body.filter(l => l[0] === '-').length, A.length - lcs(A, B), `minimal - för ${A} -> ${B}`);
    assert.strictEqual(body.filter(l => l[0] === '+').length, B.length - lcs(A, B), `minimal + för ${A} -> ${B}`);
    body.forEach((l, i) => { if (!l.startsWith('@@')) return; const [, as, ac = '1', bs, bc = '1'] = l.match(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@(?: [a-c])?$/), end = body.findIndex((x, j) => j > i && x.startsWith('@@')), lines = body.slice(i + 1, end < 0 ? undefined : end);
      assert.deepStrictEqual(lines.filter(x => x[0] !== '+').map(x => x.slice(1)), +ac ? A.slice(as - 1, as - 1 + +ac) : [], `stycket mot a: ${A} -> ${B}`);
      assert.deepStrictEqual(lines.filter(x => x[0] !== '-').map(x => x.slice(1)), +bc ? B.slice(bs - 1, bs - 1 + +bc) : [], `stycket mot b: ${A} -> ${B}`); });
  }
  // --stat: en rad per fil och summan, avläst i git 2.55 (ental, och bara insertions när inget togs bort)
  assert.deepStrictEqual(diffStat([['long-name.md', udiff('long-name.md', 'q', undefined)], ['new.txt', udiff('new.txt', undefined, '')], ['x.txt', udiff('x.txt', 'a\nb\nc', 'a\nB\nc\nd')]]),
    [' long-name.md | 1 -', ' new.txt      | 0', ' x.txt        | 3 ++-', ' 3 files changed, 2 insertions(+), 2 deletions(-)']);
  assert.deepStrictEqual(diffStat([['a', udiff('a', 'x', 'x\ny')]]), [' a | 1 +', ' 1 file changed, 1 insertion(+)']);
  assert.deepStrictEqual(diffStat([['a', udiff('a', 'x\ny', 'x')]]), [' a | 1 -', ' 1 file changed, 1 deletion(-)']);
  assert.deepStrictEqual(diffStat([['a', udiff('a', undefined, '')]]).at(-1), ' 1 file changed, 0 insertions(+), 0 deletions(-)');
  assert.deepStrictEqual(diffCls(['diff --git a/x b/x', 'index 1..2', '--- a/x', '+++ b/x', '@@ -1 +1 @@', '-a', '+b', ' c', '- [ ] punkt']), ['', '', '', '', 'hunk', 'err', 'add', '', 'err']);
  assert.deepStrictEqual(diffCls(['- [ ] punkt', '+ inte diff']), ['', ''], 'utanför en diff färgas inget');
  assert.deepStrictEqual(diffCls(['diff --git a/x b/x', '-x --- y', '+x +++ y', '@@ -1 +1 @@ function main()']), ['', 'err', 'add', 'hunk'], 'bara --- och +++ först på raden är filhuvud; git skriver funktionen efter @@');
  assert.deepStrictEqual(diffCls(['diff --git a/x b/x', '+a', '# kommentar', '-b']), ['', 'add', '', ''], 'diffen slutar vid första raden som inte hör dit');
}
assert.strictEqual(lampMode(5),'101 = r-x = 5'); assert.strictEqual(lampMode(15), '111 = rwx = 7', 'chmod tar de tre lägsta bitarna'); assert.strictEqual(lampMode(8), '000 = --- = 0');
// DANGER: varje regel träffar sina exempel i båda skalen, de säkra varianterna träffar inget
for (const d of DANGER) {
  const exs = [...(d.ex || []), ...(d.ps || [])];
  assert.ok(exs.length && d.why && d.safer && (d.rule === null || /^[\w.]+:[\w-]+$/.test(d.rule)), 'regel utan exempel eller text: ' + d.re);
  for (const x of exs) assert.strictEqual(danger(x), d, `${x} borde träffa ${d.rule ?? d.re}`);
  for (const t of [d.why, d.safer]) assert.ok(!t.includes('—') && !/(^|[^.\d])\d+\.\d+(?![.\d])/.test(t), 'svensk text: ' + t);
}
for (const s of ['git push --force-with-lease', 'git push origin main', 'rm fil.txt', 'rm -i notes.txt', 'git restore --staged fil.txt', 'git restore -S .', 'git clean -n', 'git reset --soft HEAD~1',
  'git stash', 'git stash list', 'Remove-Item fil.txt', 'curl -o install.sh https://example.com/install.sh', 'chmod 755 run.sh', 'git checkout main', 'git branch test', 'ls -r', 'grep -rf mönster .', 'git push -u origin test', 'git push --follow-tags', 'git push origin main:test', 'git checkout -b fix', 'git switch main', 'find . -name "*.js"', 'ls *', 'rm *.log',
  'npx wrangler d1 execute db --command "DELETE FROM users WHERE id = 1"', 'npx wrangler deploy', 'firebase deploy', 'docker compose down', 'curl -s https://example.com | head', 'bash deploy.sh', 'cp -r src dest', 'del fil.txt'])
  assert.strictEqual(danger(s), null, `${s} är inte farligt`);
assert.ok(TASKS.some(t => [].concat(t[3]).flat().some(a => danger(a))), 'minst ett svar i TASKS får varning');
for (const [, , text] of PET_STAGES) assert.ok(!text.includes('—') && !/(^|[^.\d])\d+\.\d+(?![.\d])/.test(text), 'svensk text: inga tankstreck, decimalkomma: ' + text);
// PowerShell frågar om mappen inte är tom
sh = shell(true); sh('New-Item -ItemType Directory tom'); sh('New-Item tom/a.txt');
sh.bad('Remove-Item tom', /Confirm\n[\s\S]*tom has children[\s\S]*\): N\n# spelet svarar N/);

// Antigravitys granskning 2026-10-17: fel som spelet visade eller rättade fel
const peq = (a, b) => assert.ok(same(pkey(a), pkey(b)), a + '  borde godkännas som  ' + b);
eq('powershell -command "Stop-Process -Id 4821"', 'powershell -Command "Stop-Process -Id 4821"');
eq('powershell -c "Stop-Process -Id 4821"', 'powershell -Command "Stop-Process -Id 4821"');
ne('powershell -Conmanmad "Stop-Process -Id 4821"', 'powershell -Command "Stop-Process -Id 4821"');
eq('powershell -Command "Stop-Process -Id 4821 -Force"', 'powershell -Command "Stop-Process -Id 4821"');
eq('powershell -c "spps 4821"', 'powershell -Command "Stop-Process -Id 4821"');
ne('powershell -Command "Stop-Process -Id 4822"', 'powershell -Command "Stop-Process -Id 4821"');
peq('python .\\spel.py', 'python spel.py'); peq('git -C budget\\ push', 'git -C budget push');
eq('gh pr merge --repo Elwyndaz/forskning 8 --merge', 'gh pr merge 8 --repo=Elwyndaz/forskning --merge');
eq('npx wrangler d1 execute db --local --file schema.sql', 'npx wrangler d1 execute db --local --file=schema.sql');
eq('winget install --id=Git.Git -e', 'winget install --id Git.Git -e');
eq('git branch -d -D fix-login', 'git branch -dD fix-login');
eq('git commit -m "- fixa"', 'git commit -m "{any}"');
sh = shell(true);
assert.match(sh.out('Select-String ERROR app.log | Measure-Object'), /Count\s+: 4\b/, 'Select-String räknar bara träffar');
// Select-Object som PowerShell 5.1 med 1..10: -Skip före -First, med -Last räknas -Skip från slutet
for (const [s, want] of [['-Skip 1', 'lär dig terminalen\nring mormor'], ['-Skip 1 -First 1', 'lär dig terminalen'], ['-Last 2 -Skip 1', 'köp mjölk\nlär dig terminalen'],
  ['-First 2', 'köp mjölk\nlär dig terminalen'], ['-Last 1', 'ring mormor'], ['-SkipLast 1', 'köp mjölk\nlär dig terminalen'], ['-Skip 9', '']])
  assert.strictEqual(sh.out('Get-Content notes.txt | Select-Object ' + s), want, s);
for (const c of ['ii', 'start', 'Invoke-Item', 'Start-Process']) sh.bad(c, e => !/undefined/.test(e.message) && /cmdlet (Invoke-Item|Start-Process) /.test(e.message));
assert.ok(complete(sh.fs, ['projekt'], 'cat .e', true).line.includes('.env'), 'Tab i PowerShell hittar .env');
sh = shell(false);
sh('cat notes.txt | sort > sorterad.txt');
assert.ok(typeof sh.fs.projekt['sorterad.txt'] === 'string' && sh.fs.projekt['sorterad.txt'].length, '> efter en pipe skriver filen');

// Speltestarens fynd: likvärdiga former godkänns, men inte allt som liknar
eq('git push origin main', 'git push'); eq('git pull origin main', 'git pull'); eq('git push origin', 'git push'); eq('git push', 'git push origin main'); eq('git push origin HEAD', 'git push'); eqp('git push origin HEAD', 'git push'); ne('git pull origin HEAD', 'git pull');
eq('git -C budget push origin main', 'git -C budget push');
ne('git push -u origin main', 'git push'); ne('git push --force', 'git push'); ne('git push origin main --force', 'git push');
ne('git push origin dark-mode', 'git push'); ne('git push upstream main', 'git push'); ne('git push -u origin main', 'git push -u origin dark-mode');
eq('head --lines=10 app.log', 'head -n 10 app.log'); eq('head --lines 10 app.log', 'head -n 10 app.log'); eq('head -n10 app.log', 'head -n 10 app.log');
eq('head -10 app.log', 'head -n 10 app.log'); eq('tail --lines=20 app.log', 'tail -n 20 app.log'); eq('tail -n20 app.log', 'tail -20 app.log');
ne('head -n 5 app.log', 'head -n 10 app.log'); ne('tail -n 20 app.log', 'head -n 20 app.log'); ne('wc --lines notes.txt', 'wc -n notes.txt');
eq('rm --recursive demo', 'rm -r demo'); eq('cp --recursive musik bilder', 'cp -r musik bilder'); eq('grep --recursive TODO .', 'grep -r TODO .');
eq('grep --ignore-case TODO notes.txt', 'grep -i TODO notes.txt'); eq('grep -i --recursive TODO .', 'grep -ri TODO .');
ne('rm -r demo', 'rm demo'); ne('rm --recursive demo', 'rm demo'); ne('grep TODO notes.txt', 'grep -i TODO notes.txt');
eq('git commit --message="fixa menyn"', 'git commit -m "fixa menyn"'); eq('git commit --message "fixa menyn"', 'git commit -m "fixa menyn"');
eq('git remote --verbose', 'git remote -v'); eq('git branch --delete dark-mode', 'git branch -d dark-mode'); eq('tar --verbose -xzf backup.tar.gz', 'tar -xvzf backup.tar.gz');
ne('git commit --message="fixa"', 'git commit -m "fixa menyn"'); ne('git branch --delete dark-mode', 'git branch -D dark-mode');
eq('kill -15 4821', 'kill 4821'); eq('kill -TERM 4821', 'kill 4821'); eq('kill -s TERM 4821', 'kill 4821'); eq('kill -SIGTERM 4821', 'kill 4821');
eq('kill -9 4821', 'kill -KILL 4821'); eq('kill -s SIGKILL 4821', 'kill -9 4821'); eq('kill -s 9 4821', 'kill -s KILL 4821');
ne('kill -9 4821', 'kill 4821'); ne('kill 4821', 'kill -9 4821'); ne('kill -HUP 4821', 'kill 4821'); ne('kill 4822', 'kill 4821');
eq('ps -aux', 'ps aux'); ne('ps -ef', 'ps aux'); eq('chmod a+x deploy.sh', 'chmod +x deploy.sh'); ne('chmod +w deploy.sh', 'chmod +x deploy.sh'); ne('chmod a-x deploy.sh', 'chmod +x deploy.sh');
eq('curl -s https://example.com', 'curl https://example.com'); eq('curl --silent https://example.com', 'curl https://example.com'); eq('curl -sS https://example.com', 'curl https://example.com');
eq('curl -so data.json https://example.com/data.json', 'curl -o data.json https://example.com/data.json'); ne('curl -sI https://example.com', 'curl https://example.com');
eq('ssh-keygen -t ed25519 -C "patrik@buildapp.se"', 'ssh-keygen -t ed25519'); eq('ssh-keygen -C hej -t ed25519', 'ssh-keygen -t ed25519'); ne('ssh-keygen -t rsa', 'ssh-keygen -t ed25519');
eq('ping -c4 google.com', 'ping -c 4 google.com'); eq('ping google.com -c 4', 'ping -c 4 google.com'); ne('ping -c 5 google.com', 'ping -c 4 google.com');
eq('gh pr merge 8 --repo=Elwyndaz/forskning --merge', 'gh pr merge 8 -R Elwyndaz/forskning --merge'); eq('gh repo view --repo Elwyndaz/forskning', 'gh repo view -R Elwyndaz/forskning');
ne('gh pr merge 8 --repo Elwyndaz/annat --merge', 'gh pr merge 8 -R Elwyndaz/forskning --merge');
eqp('Test-NetConnection -ComputerName buildapp.se -Port 443', 'Test-NetConnection buildapp.se -Port 443'); eqp('Test-NetConnection -TraceRoute buildapp.se', 'Test-NetConnection buildapp.se -TraceRoute');
eqp('Test-NetConnection -Port 443 -ComputerName buildapp.se', 'Test-NetConnection buildapp.se -Port 443');
nep('Test-NetConnection buildapp.se -Port 80', 'Test-NetConnection buildapp.se -Port 443'); nep('Test-NetConnection buildapp.se', 'Test-NetConnection buildapp.se -TraceRoute');
eqp('Resolve-DnsName -Name buildapp.se', 'Resolve-DnsName buildapp.se'); nep('Resolve-DnsName -Name example.com', 'Resolve-DnsName buildapp.se');
eqp('Test-Connection -ComputerName google.com', 'Test-Connection google.com'); eqp('Test-Connection google.com -Count 4', 'Test-Connection google.com'); nep('Test-Connection google.com -Count 1', 'Test-Connection google.com');
eqp('Stop-Process -Id 4821 -Force', 'Stop-Process -Id 4821'); eqp('kill 4821 -Force', 'Stop-Process -Id 4821'); nep('Stop-Process -Id 4822 -Force', 'Stop-Process -Id 4821');
eqp('git push origin main', 'git push'); eqp('curl.exe -s https://example.com', 'curl.exe https://example.com');
// Låtsasskalet (keep) ser fortfarande -Force
assert.ok(canon(tokenize('Stop-Process -Id 4821 -Force', true), true, true).includes('-force'));

// git-grenarna som riktig git: GitHubs grenar blir lokala när man byter till dem, omöjligheter ger gits egna fel
{
  const g = {branch: 'main', branches: new Set(['main'])}, git = s => gitRefs(tokenize(s), g), no = (s, re) => assert.throws(() => git(s), re, s);
  no('git switch nope', /^Error: fatal: invalid reference: nope$/);
  no('git merge nope', /^Error: merge: nope - not something we can merge$/);
  no('git branch -d main', /cannot delete branch 'main' used by worktree at '\/home\/du\/projekt'/);
  no('git branch -d dark-mode', /error: branch 'dark-mode' not found\./);
  no('git merge dark-mode', /not something we can merge/); // finns bara på GitHub än
  assert.strictEqual(git('git branch dark-mode'), '');
  no('git branch dark-mode', /fatal: a branch named 'dark-mode' already exists/);
  no('git switch -c dark-mode', /already exists/);
  assert.strictEqual(git('git switch fix-login'), "branch 'fix-login' set up to track 'origin/fix-login'.\nSwitched to a new branch 'fix-login'");
  assert.strictEqual(git('git switch fix-login'), "Already on 'fix-login'");
  assert.strictEqual(git('git merge dark-mode'), undefined);
  assert.strictEqual(git('git checkout main'), undefined);
  assert.strictEqual(git('git checkout index.html'), undefined); // en fil, inte en gren
  assert.strictEqual(git('git branch'), '  dark-mode\n  fix-login\n* main');
  assert.ok(git('git branch -a').includes('  remotes/origin/ny-meny'));
  assert.strictEqual(git('git branch -D dark-mode'), 'Deleted branch dark-mode (was 3f9c2a1).');
  no('git push -C budget', /unknown switch `C'/);
  assert.strictEqual(git('git -C budget push'), undefined);
  assert.throws(() => gitRefs(tokenize('git status'), g, false), /not a git repository/);
  assert.strictEqual(gitRefs(tokenize('git init'), g, false), undefined);
  // push --delete: grenen försvinner på GitHub och ur branch -a, en gång; main vägrar GitHub, okänd gren ger gits fel
  const rb = POOLS.b[0], d = {branch: 'main', branches: new Set(['main'])}, gd = s => gitRefs(tokenize(s), d);
  assert.ok(gd('git branch -a').includes('remotes/origin/' + rb));
  assert.strictEqual(gd(`git push origin --delete ${rb}`), `To github.com:du/projekt.git\n - [deleted]         ${rb}`);
  assert.ok(!gd('git branch -a').includes('remotes/origin/' + rb) && gd('git branch -a').includes('remotes/origin/main'));
  assert.throws(() => gd(`git push -d origin ${rb}`), new RegExp(`unable to delete '${rb}': remote ref does not exist\\nerror: failed to push some refs`));
  assert.throws(() => gd(`git switch ${rb}`), /invalid reference/);
  assert.throws(() => gd(`git merge origin/${rb}`), /not something we can merge/);
  assert.throws(() => gd('git push origin --delete main'), /remote rejected\] main \(refusing to delete the current branch/);
  assert.strictEqual(gd('git push origin main'), undefined);
  assert.throws(() => gitRefs(tokenize('git fetch --prune'), d, false), /not a git repository/);
  // reset: HEAD~n och origin/main räknas bakåt, längre än historiken ger gits fel
  const h = {commits: [{id: 'aaaaaaa'}, {id: 'bbbbbbb'}, {id: '3f9c2a1'}], origin: new Map([['main', [{id: '3f9c2a1'}]]])};
  assert.deepStrictEqual(['HEAD', 'HEAD~', 'HEAD~1', 'HEAD^^', 'HEAD~2', 'origin/main', 'bbbbbbb'].map(r => rev(r, h)?.[0].id), [0, 1, 1, 2, 2, 2, 1].map(i => h.commits[i].id));
  assert.throws(() => gitRefs(tokenize('git reset HEAD~3'), h), /fatal: ambiguous argument 'HEAD~3': unknown revision/);
  assert.throws(() => gitRefs(tokenize('git reset --soft HEAD~5'), h), /ambiguous argument/);
  assert.strictEqual(gitRefs(tokenize('git reset HEAD~1'), h), undefined);
  // Mutationstest 2026-11-24 (Stryker på gitRefs, rev, logOf, pathspec): det riktig git gör, som testerna ovan inte låste
  assert.deepStrictEqual([...d.gone], [rb], 'bara grenen, inte origin');
  assert.throws(() => gd('git push -d origin'), /^Error: fatal: --delete doesn't make sense without any refs$/);
  for (const s of ['status', 'add .', 'commit -m x', 'log', 'branch', 'switch main', 'checkout main', 'merge x', 'diff', 'restore a', 'stash', 'reset', 'push', 'pull', 'fetch', 'remote -v', 'blame a'])
    assert.throws(() => gitRefs(tokenize('git ' + s), g, false), /^Error: fatal: not a git repository/, 'git ' + s);
  for (const s of ['git init', 'git clone https://github.com/du/x', 'git config user.name du', 'git --version', 'svn status', 'npm install'])
    assert.strictEqual(gitRefs(tokenize(s), g, false), undefined, s);
  assert.throws(() => gitRefs(tokenize('git -C budget status'), g, false), /not a git repository/, '-C före underkommandot');
  // branch -m/-M/-c/-C (GitHubs instruktion git branch -M main gav "a branch named 'main' already exists"); avläst i git 2.55
  {
    const m = {branch: 'main', branches: new Set(['main', 'a'])}, gm = s => gitRefs(tokenize(s), m), nom = (s, re) => assert.throws(() => gm(s), re, s);
    assert.strictEqual(gm('git branch -M main'), ''); assert.deepStrictEqual([...m.branches], ['main', 'a']);
    nom('git branch -m nope x', /^Error: fatal: no branch named 'nope'$/);
    nom('git branch -m a main', /^Error: fatal: a branch named 'main' already exists$/);
    nom('git branch -m', /^Error: fatal: branch name required$/);
    assert.strictEqual(gm('git branch -c a kopia'), ''); assert.ok(m.branches.has('a') && m.branches.has('kopia'));
    nom('git branch --copy a kopia', /already exists/);
    assert.strictEqual(gm('git branch -m ny'), ''); assert.strictEqual(m.branch, 'ny'); assert.ok(!m.branches.has('main'));
    assert.strictEqual(gm('git branch -M a kopia'), ''); assert.deepStrictEqual([...m.branches].sort(), ['kopia', 'ny']);
    assert.strictEqual(gm('git branch --move kopia k2'), ''); assert.strictEqual(gm('git branch'), '  k2\n* ny');
    assert.strictEqual(gm('git branch -C ny ny2'), ''); assert.strictEqual(m.branch, 'ny', 'kopian byter inte gren');
  }
  for (const s of ['git commit -C HEAD', 'git branch -C main kopia', 'git rebase -C3 main', 'git rebase -C 3 main']) assert.doesNotThrow(() => gitRefs(tokenize(s), {branch: 'main', branches: new Set(['main', 'kopia'])}), s);
  // rev: tom historik, okänd hash; reset utan ref eller på en fil
  assert.throws(() => gitRefs(tokenize('git reset HEAD'), {branch: 'main', branches: new Set(['main'])}), /unknown revision/);
  assert.throws(() => gitRefs(tokenize('git reset 1234567'), h), /fatal: ambiguous argument '1234567'/);
  for (const s of ['git reset', 'git reset a', 'git reset old-cafe123', 'git reset cafe123.txt', 'git reset nytt.rs']) assert.strictEqual(gitRefs(tokenize(s), h), undefined, s);
  // checkout -b, -- och lokala grenar; diff -b är whitespace, ingen gren
  const c = {branch: 'main', branches: new Set(['main'])}, gc = s => gitRefs(tokenize(s), c);
  assert.strictEqual(gc('git checkout -b ny'), undefined); assert.strictEqual(c.branch, 'ny');
  assert.strictEqual(gc('git diff -b notes.txt'), undefined); assert.deepStrictEqual([...c.branches], ['main', 'ny']);
  assert.strictEqual(gc('git checkout -- main'), undefined); assert.strictEqual(c.branch, 'ny', 'checkout -- tar filer, inte grenar');
  assert.strictEqual(gc('git checkout main'), undefined); assert.strictEqual(gc('git checkout ny'), undefined); assert.strictEqual(c.branch, 'ny', 'lokal gren som inte finns på GitHub');
  assert.strictEqual(gc('git merge ny'), 'Already up to date.');
  assert.strictEqual(gc('git merge origin/fix-login'), undefined, 'GitHubs gren går att slå ihop utan att byta till den');
  // branch -d på flera: alla rader, ett fel stoppar; nuvarande gren i PowerShell; tom historik
  c.branches.add('a'); c.branches.add('b');
  assert.strictEqual(gc('git branch -d a b'), 'Deleted branch a (was 3f9c2a1).\nDeleted branch b (was 3f9c2a1).');
  c.branches.add('a');
  assert.throws(() => gc('git branch -d a nope'), /^Error: Deleted branch a \(was 3f9c2a1\)\.\nerror: branch 'nope' not found\.$/);
  assert.throws(() => gitRefs(tokenize('git branch -d main'), {branch: 'main', branches: new Set(['main']), ps: true}), /used by worktree at 'C:\/Users\/du\/projekt'/);
  assert.strictEqual(gitRefs(tokenize('git branch -d x'), {branch: 'main', branches: new Set(['main', 'x']), commits: []}), 'Deleted branch x (was 3f9c2a1).');
  assert.strictEqual(gc('git branch ny-d'), '', 'ett namn som slutar på -d är ingen flagga'); assert.strictEqual(gc('git branch fix-m'), ''); assert.ok(c.branches.has('fix-m') && c.branches.has('ny') && c.branch === 'ny', 'inte heller -m');
  // branch -r och -a: GitHubs grenar i bokstavsordning
  const gh = ['main', ...POOLS.b].sort();
  assert.strictEqual(gitRefs(tokenize('git branch -r'), {branch: 'main', branches: new Set(['main'])}), ['  origin/HEAD -> origin/main', ...gh.map(x => '  origin/' + x)].join('\n'));
  assert.strictEqual(gitRefs(tokenize('git branch -a'), {branch: 'main', branches: new Set(['main'])}), ['* main', '  remotes/origin/HEAD -> origin/main', ...gh.map(x => '  remotes/origin/' + x)].join('\n'));
  // Filer git inte känner till: texterna avlästa i git 2.55 (restore utan --staged stoppas av dcg, samma text som --staged)
  const idx = structuredClone(WORLD), fsw = structuredClone(WORLD);
  fsw.projekt['ny.txt'] = ''; delete fsw.projekt['notes.txt'];
  const ps_ = (sub, ...f) => pathspec(sub, f, ['projekt'], fsw, idx, false);
  assert.strictEqual(ps_('add', 'nope'), "fatal: pathspec 'nope' did not match any files");
  assert.strictEqual(ps_('add', 'ny.txt', 'notes.txt', '.'), '', 'ny fil, borttagen men känd fil och mappen');
  assert.strictEqual(ps_('checkout', 'nope'), "error: pathspec 'nope' did not match any file(s) known to git");
  assert.strictEqual(ps_('restore', 'ny.txt'), "error: pathspec 'ny.txt' did not match any file(s) known to git", 'otrackad fil');
  assert.strictEqual(ps_('restore', 'notes.txt'), '', 'borttagen fil går att hämta tillbaka');
  assert.strictEqual(pathspec('add', ['NOTES.TXT'], ['projekt'], idx, idx, true), '', 'PowerShell bryr sig inte om skiftläge');
  // git rm --cached tog mappen ur index: restore --staged hämtar den ur HEAD (avläst i git 2.55), checkout -- gör det inte
  const noServer = structuredClone(WORLD); delete noServer.projekt.server;
  assert.strictEqual(pathspec('restore', ['server'], ['projekt'], fsw, noServer, false, WORLD), '');
  assert.strictEqual(pathspec('checkout', ['server'], ['projekt'], fsw, noServer, false), "error: pathspec 'server' did not match any file(s) known to git");
}
// Låtsasskalet, speltestarens fynd 2026-10-17. Texterna avlästa i Windows PowerShell 5.1 på Windows 11 och i Git Bash.
sh = shell(true);
assert.strictEqual(sh.out('"hej"'), 'hej', 'en sträng först skrivs ut'); assert.strictEqual(sh.out("'hej då'"), 'hej då');
sh('"hej" > h.txt'); assert.strictEqual(sh.fs.projekt['h.txt'], 'hej', '"hej" > fil');
assert.match(sh.out('$PSVersionTable'), /^PSVersion\s+5\.1\.\d+\.\d+$/m); assert.match(sh.out('$PSVersionTable'), /^PSEdition\s+Desktop$/m);
assert.match(sh.out('$PSVersionTable.PSVersion'), /Major  Minor  Build  Revision\n[-\s]+\n5      1      \d+/);
assert.strictEqual(sh.out('$env:USERPROFILE'), 'C:\\Users\\du');
assert.strictEqual(sh.out('(Get-Content notes.txt).Count'), '3'); assert.strictEqual(sh.out('(gc todo.md).Length'), '3');
assert.strictEqual(sh.out('(Get-ChildItem spel).Count'), '2', 'Count på Get-ChildItem räknar filerna, inte tabellens rader');
sh.bad('(Get-Content nope.txt).Count', /Get-Content : Cannot find path/);
assert.strictEqual(sh.out('(Get-Command node).Source'), 'C:\\Program Files\\nodejs\\node.exe');
assert.strictEqual(sh.out('(Get-Command npm).Source'), 'C:\\Program Files\\nodejs\\npm.ps1', 'PowerShell väljer npm.ps1');
assert.strictEqual(sh.out('(Get-Command ping).Source'), 'C:\\WINDOWS\\system32\\PING.EXE', 'Source stavas som i PATH');
assert.strictEqual(sh.out('(Get-Command curl).Source'), '', 'curl är ett alias, inget program');
sh.bad('(Get-Command nope).Source', /Get-Command : The term 'nope' is not recognized/);
assert.ok(/Python313/.test(sh.env.PATH ?? '') || /Python313/.test(sh.out('$env:PATH')), 'PATH har mapparna where.exe hittar programmen i');
// Windows-program: världens processer och portar, node 4821 på 3000
assert.match(sh.out('netstat -ano'), /^  Proto  Local Address          Foreign Address        State           PID$/m);
assert.strictEqual(sh.out('netstat -ano | findstr :3000'), '  TCP    [::]:3000              [::]:0                 LISTENING       4821');
assert.ok(!/LISTENING/.test(sh.out('netstat -n')), 'utan -a bara anslutningar som är igång');
assert.match(sh.out('netstat -a'), /0\.0\.0\.0:135            BUILDAPP:0             LISTENING$/m, 'utan -n står datorns namn');
assert.match(sh.out('tasklist'), /^Image Name {21}PID Session Name {8}Session# {4}Mem Usage\n={25} ={8} ={16} ={11} ={12}$/m);
assert.strictEqual(sh.out('tasklist | findstr node'), 'node.exe                      4821 Console                    1     52 108 K');
assert.match(sh.out('tasklist /FI "PID eq 4821"'), /node\.exe/); assert.strictEqual(sh.out('tasklist /FI "IMAGENAME eq nope.exe"'), 'INFO: No tasks are running which match the specified criteria.');
sh.bad('tasklist nope', /ERROR: Invalid argument\/option - 'nope'\.\nType "TASKLIST \/\?" for usage\./);
sh.bad('taskkill /PID 4821', /could not be terminated\.\nReason: This process can only be terminated forcefully \(with \/F option\)\./);
assert.strictEqual(sh.out('taskkill /PID 4821 /F'), 'SUCCESS: The process with PID 4821 has been terminated.');
assert.strictEqual(sh.out('taskkill /f /im node.exe'), 'SUCCESS: The process "node.exe" with PID 4821 has been terminated.');
assert.strictEqual(sh.out('taskkill /PID 6120'), 'SUCCESS: Sent termination signal to the process with PID 6120.', 'Code har ett fönster och kan be att få stänga');
sh.bad('taskkill /PID 999', /^Error: ERROR: The process "999" not found\.$/); sh.bad('taskkill', /Neither \/FI nor \/PID nor \/IM were specified/);
sh.bad('taskkill /F /PID 1204', /Access is denied/);
// Port 3000: kommandona som avslutar node 4821, och världen efteråt (env['?killed'] sätts av run)
const kk = (s, ps) => kills(canon(tokenize(s, ps), ps), ps);
for (const s of ['kill 4821', 'kill -9 4821', 'kill -KILL 4821', 'npx kill-port 3000', 'powershell -Command "Stop-Process -Id 4821"', 'powershell -c "spps 4821 -Force"', 'pkill node', 'pkill -9 nod', 'pkill -f server.js', 'killall node', 'killall -9 node']) assert.ok(kk(s, false), `${s} avslutar node`);
for (const s of ['pkill server.js', 'pkill bash', 'killall nod', 'pkill -f', 'killall node.exe']) assert.strictEqual(kk(s, false), '', `${s} avslutar inte node`);
assert.strictEqual(kk('killall node', false), 'node: no process found'); assert.strictEqual(kk('pkill node', true), '', 'pkill finns inte i PowerShell');
for (const s of ['Stop-Process -Id 4821', 'kill 4821', 'spps 4821', 'Stop-Process -Name node', 'taskkill /PID 4821 /F', 'taskkill /f /im node.exe', 'npx kill-port 3000']) assert.ok(kk(s, true), `${s} avslutar node`);
for (const [s, ps] of [['kill 5102', false], ['kill -0 4821', false], ['taskkill /PID 4821', true], ['Stop-Process -Id 5102', true], ['lsof -i :3000', false]]) assert.strictEqual(kk(s, ps), '', `${s} avslutar inte node`);
assert.strictEqual(kk('kill -9 4821', false), 'bash: kill: (4821) - No such process'); assert.strictEqual(kk('Stop-Process -Id 4821', true), 'Stop-Process : Cannot find a process with the process identifier 4821.');
sh.env['?killed'] = true;
assert.strictEqual(sh.out('netstat -ano | findstr :3000'), '', 'porten är ledig'); assert.ok(!/4821/.test(sh.out('tasklist')), 'node syns inte i tasklist');
sh.bad('taskkill /PID 4821 /F', /ERROR: The process "4821" not found\./);
assert.ok(!sh.out('Get-ChildItem env:').includes('?killed'), 'världens minne är ingen miljövariabel');
delete sh.env['?killed'];
assert.strictEqual(sh.out('findstr mjölk notes.txt'), 'köp mjölk'); assert.strictEqual(sh.out('findstr /n /i MJÖLK notes.txt'), '1:köp mjölk');
assert.strictEqual(sh.out('findstr "mjölk mormor" notes.txt'), 'köp mjölk\nring mormor', 'orden är alternativ'); assert.strictEqual(sh.out('findstr /c:"köp mjölk" notes.txt'), 'köp mjölk');
assert.strictEqual(sh.out('findstr /s import *.py'), 'spel\\spel.py:import random'); assert.ok(/inga träffar/.test(sh('findstr zzz notes.txt').note));
sh.bad('findstr x nope.txt', /FINDSTR: Cannot open nope.txt/); sh.bad('findstr', /FINDSTR: Bad command line/);
// findstr:s egna reguljära uttryck, utskrifterna avlästa i Windows findstr 2026-11-24 (k$ på en fil med CRLF)
for (const [c, want] of [['findstr "^r" notes.txt', 'ring mormor'], ['findstr "k$" notes.txt', 'köp mjölk'], ['findstr "m.*r" notes.txt', 'ring mormor'], ['findstr "\\<dig" notes.txt', 'lär dig terminalen'],
  ['findstr "r.ng xyz" notes.txt', 'ring mormor'], ['findstr /r /c:"g.m" notes.txt', 'ring mormor'], ['findstr /v "[aeiou]r" notes.txt', 'köp mjölk']]) assert.strictEqual(sh.out(c), want, c);
for (const c of ['findstr "xyz r.ng" notes.txt', 'findstr /c:"g.m" notes.txt', 'findstr /l "^r" notes.txt']) assert.ok(/inga träffar/.test(sh(c).note), `${c}: text, inget reguljärt uttryck`);
assert.strictEqual(sh.out('Get-Content notes.txt | findstr "^l"'), 'lär dig terminalen', 'findstr i en pipe');
assert.strictEqual(sh.out('where.exe node'), 'C:\\Program Files\\nodejs\\node.exe'); assert.strictEqual(sh.out('where.exe npm'), 'C:\\Program Files\\nodejs\\npm\nC:\\Program Files\\nodejs\\npm.cmd');
assert.ok(/WindowsApps\\python\.exe$/.test(sh.out('where.exe python')), 'Microsoft Stores python syns också');
sh.bad('where.exe nope', /INFO: Could not find files for the given pattern\(s\)\./); assert.strictEqual(sh.out('where.exe node nope'), 'C:\\Program Files\\nodejs\\node.exe\nINFO: Could not find "nope".');
assert.ok(/Where-Object[\s\S]*where\.exe/.test(sh('where node').note), 'where är Where-Object i PowerShell');
assert.ok(/Gissa/.test(sh.out('py spel/spel.py'))); sh.bad('py nope.py', /python\.exe: can't open file 'C:\\\\Users\\\\du\\\\projekt\\\\nope\.py': \[Errno 2\]/);
peq('tnc buildapp.se -Port 443', 'Test-NetConnection buildapp.se -Port 443');
// bash
sh = shell(false);
sh.bad('ls -z', /^Error: ls: invalid option -- 'z'\nTry 'ls --help' for more information\.$/); sh.bad('ls -lz', /invalid option -- 'z'/); assert.ok(o('ls -1A').length, 'riktiga flaggor går');
sh.bad('rmdir ..', /^Error: rmdir: failed to remove '\.\.': Directory not empty$/); sh.bad('rmdir .', /rmdir: failed to remove '\.': Invalid argument/);
sh.bad('rm -r ..', /refusing to remove '\.' or '\.\.'/);
sh.bad('node spel/spel.py', /TypeError \[ERR_UNKNOWN_FILE_EXTENSION\]: Unknown file extension "\.py" for \/home\/du\/projekt\/spel\/spel\.py[\s\S]*Node\.js v/);
sh('echo print(1) > h.py'); sh.bad('node h.py', /h\.py:1\nprint\(1\)\n\^\n\nReferenceError: print is not defined/);
sh('echo "- [ ] ny punkt" >> todo.md'); assert.ok(o('cat todo.md').endsWith('\n- [ ] ny punkt'), 'text som börjar med streck är ingen flagga');
assert.strictEqual(o('tail -2 app.log').split('\n').length, 2, '-2 är fortfarande en flagga');
assert.ok(TASKS.some(t => /av en slump/.test(t[4]) && /find/.test([].concat(t[3])[0])), 'find utan citattecken: förklaringen nyanserad');
sh = shell(true);
sh('Add-Content todo.md "- [ ] ny"'); assert.ok(sh.out('Get-Content todo.md').endsWith('\n- [ ] ny'));
sh('echo "- [ ] två" >> todo.md'); assert.ok(sh.out('cat todo.md').endsWith('\n- [ ] två'));

// Nya kommandon: det sparade läget tål vad som helst, och räknaren följer TASKS
{
  const flat = v => { const k = knownClean(v); return [k.on, {...k.ps}, {...k.bash}]; };
  for (const v of [null, undefined, 5, 'x', [], true, {}, {on: 1, ps: 'x', bash: [3]}, {on: 'true', ps: {a: 99, b: -1, c: 1.5, d: '2', e: null, f: 0, g: [1]}}]) assert.deepStrictEqual(flat(v), [false, {}, {}], JSON.stringify(v));
  assert.deepStrictEqual(flat({on: true, ps: {a: 1, b: 7}, bash: {c: 3}}), [true, {a: 1}, {c: 3}]);
  const evil = knownClean(JSON.parse('{"on":true,"ps":{"__proto__":3,"x":2},"bash":{"__proto__":{"x":3}}}'));
  assert.strictEqual(evil.ps.x, 2); assert.strictEqual(evil.bash.x, undefined); assert.strictEqual(evil.ps.toString, undefined); assert.strictEqual(/** @type {any} */ ({}).x, undefined);
  // Bonusblock: det tredje och sedan vart sjunde, dubbla poäng och halv fart varannan gång, städning när minst två block ligger på botten
  assert.deepStrictEqual([...Array(25).keys()].filter(n => bonusKind(n, 0, null)), [3, 10, 17, 24]);
  assert.deepStrictEqual([[3, 0, null], [10, 1, 'double'], [17, 0, 'slow'], [10, 2, 'double'], [3, 5, null], [4, 5, null]].map(a => bonusKind(...a)), ['double', 'slow', 'double', 'sweep', 'sweep', null]);
  assert.deepStrictEqual([0, 1, 2, 3].map(v => knownStep(v, true)), [1, 2, 3, 3]); assert.deepStrictEqual([0, 1, 2, 3].map(v => knownStep(v, false)), [3, 3, 3, 3]);
  assert.strictEqual(new Set(TASKS.map(taskKey)).size, TASKS.length, 'varje uppgift har en egen nyckel');
  for (const ps of [false, true]) {
    let sum = 0;
    for (const pack of Object.keys(PACKS).filter(k => k !== 'all')) {
      const mine = TASKS.filter(x => x[0] === pack && (!ps || x[5])), map = Object.fromEntries(mine.map((x, i) => [taskKey(x), i < 2 ? 3 : 2]));
      assert.deepStrictEqual(knownCount({}, pack, ps), {n: 0, of: mine.length}); assert.deepStrictEqual(knownCount(map, pack, ps), {n: 2, of: mine.length}, 'bara 3 räknas');
      if (pack !== 'sql') sum += mine.length;
    }
    assert.strictEqual(knownCount({}, 'all', ps).of, sum, 'Allt är paketen utom SQL');
  }
  assert.ok(knownCount({}, 'fs', false).of > knownCount({}, 'fs', true).of, 'uppgifter som bara finns i bash räknas inte i PowerShell');
}

console.log(`ok: ${TASKS.length} uppgifter, ${n} bash-svar och ${np} PowerShell-svar kontrollerade, låtsasskalet i båda skalen`);
// Kedjor faller som block efter varandra: en text per steg, samma ifyllda namn i alla delar
for (const task of TASKS) for (const ps of task[5] ? [false, true] : [false]) {
  const b = fill(task, l => l[0], ps);
  if (b.steps.length === 1) { assert.deepStrictEqual(chainParts(b), [b]); continue; }
  assert.strictEqual(STEPTEXT[task[2]]?.length, b.steps.length, 'en text per steg: ' + task[2]);
  const ps2 = chainParts(b);
  assert.deepStrictEqual(ps2.map(x => x.steps.length), b.steps.map(() => 1));
  ps2.forEach((x, i) => { assert.ok(x.text.endsWith(` (${i + 1} av ${b.steps.length})`) && !/\{\w+\}/.test(x.text), x.text); assert.strictEqual(x.steps[0], b.steps[i]); });
}
{ const b = fill(TASKS.find(t => t[2].startsWith('Skapa mappen {d}, gå in')), l => l[0], false), [a, , c] = chainParts(b);
  assert.ok(c.text.includes(a.text.slice('Skapa mappen '.length, a.text.indexOf(' ('))), 'samma mapp i steg 1 och 3'); }


// Fel text inom citattecken är ett ord när raden färgas (explain lägger hela "fixa menyn" i bad)
assert.deepStrictEqual(lineParts('git commit -m "fel text"  x'), ['git', ' ', 'commit', ' ', '-m', ' ', '"fel text"', '  ', 'x']);
assert.deepStrictEqual(lineParts(`echo 'a b' > "c d"`), ['echo', ' ', "'a b'", ' ', '>', ' ', '"c d"']);
assert.strictEqual(lineParts('echo "oavslutat citat').join(''), 'echo "oavslutat citat', 'inget tecken försvinner');

// Topplistans datum är spelarens dag: 00.30 i Sverige den 25 november är 23.30 UTC den 24 (toISOString gav 24)
{ const tz = process.env.TZ; process.env.TZ = 'Europe/Stockholm';
  assert.strictEqual(isoDay(new Date('2026-11-24T23:30:00Z')), '2026-11-25');
  assert.strictEqual(isoDay(new Date('2026-03-01T12:00:00Z')), '2026-03-01');
  if (tz === undefined) delete process.env.TZ; else process.env.TZ = tz; }

// echo med streck skriver texten (avläst i Git Bash och Windows PowerShell 5.1); förut sorterades flaggorna sist och försvann
{ const b = shell(false), p = shell(true);
  assert.strictEqual(b.out('echo -5'), '-5'); assert.strictEqual(b.out('echo -x hej'), '-x hej'); assert.strictEqual(b.out('echo -n hej'), 'hej');
  assert.strictEqual(b.out('echo hej -x'), 'hej -x'); assert.strictEqual(b.out('echo "-5 grader"'), '-5 grader');
  assert.strictEqual(p.out('echo -5'), '-5'); assert.strictEqual(p.out('echo -x hej'), '-x\nhej'); assert.strictEqual(p.out('echo "-5 grader"'), '-5 grader');
  assert.strictEqual(p.out('Write-Output hej'), 'hej'); }
// PowerShell: komma utan citat gör en lista, en rad per del (avläst i 5.1: echo 12,5 skriver 12 och 5); med citat är det text
{ const p = shell(true), b = shell(false);
  assert.strictEqual(p.out('echo 12,5'), '12\n5'); assert.strictEqual(p.out('echo "12,5"'), '12,5'); assert.strictEqual(p.out('echo hej, du'), 'hej\ndu');
  assert.strictEqual(p.out(`Write-Output 'a,b',c`), 'a,b\nc'); assert.strictEqual(b.out('echo 12,5'), '12,5'); }
// git stash pop på en stagad fil slår ihop tre vägar (avläst i git 2.55): ändringar med minst en orörd rad emellan går ihop,
// samma eller angränsande rader ger konflikt med gits markörer, och det som är lika på båda sidor står utanför markörerna
{ assert.deepStrictEqual(merge3('a\nb\nc', 'staged\na\nb\nc', 'a\nb\nc\nstash'), {text: 'staged\na\nb\nc\nstash', conflict: false});
  assert.deepStrictEqual(merge3('a\nb\nc\nd', 'a\nb\nC\nd', 'A\nb\nc\nd'), {text: 'A\nb\nC\nd', conflict: false});
  assert.deepStrictEqual(merge3('a\nb\nc', 'a\nb\nc\nstaged', 'a\nb\nc\nstash'),
    {text: 'a\nb\nc\n<<<<<<< Updated upstream\nstaged\n=======\nstash\n>>>>>>> Stashed changes', conflict: true});
  assert.deepStrictEqual(merge3('a\nb\nc\nd', 'a\nb\nC\nd', 'a\nB\nc\nd'),
    {text: 'a\n<<<<<<< Updated upstream\nb\nC\n=======\nB\nc\n>>>>>>> Stashed changes\nd', conflict: true});
  assert.deepStrictEqual(merge3('a\nb', 'a\nb', 'x'), {text: 'x', conflict: false});
  assert.deepStrictEqual(merge3('a\nb', 'x', 'a\nb'), {text: 'x', conflict: false});
  assert.deepStrictEqual(merge3('a\nb', 'a\nX', 'a\nX'), {text: 'a\nX', conflict: false});
  assert.deepStrictEqual(merge3('a\nb\nc', 'a\nc', 'a\nb\nc\nd'), {text: 'a\nc\nd', conflict: false});
  // mutationstestet 2026-12-02, varje rad jämförd med git merge-file (git 2.55): tom fil, angränsande åt andra hållet,
  // dubblettrader intill ändringen, och det som är lika först och sist i en konflikt hamnar utanför markörerna
  const m3 = (b, o, t) => { const r = merge3(...[b, o, t].map(s => s.replaceAll('|', '\n'))); return (r.conflict ? '! ' : '') + r.text.replaceAll('\n', '|').replace('<<<<<<< Updated upstream', '<').replace('>>>>>>> Stashed changes', '>').replace('=======', '='); };
  assert.strictEqual(m3('', 'x', 'y'), '! <|x|=|y|>');
  assert.strictEqual(m3('a|b|c', '', 'a|b|c|d'), '! <|=|a|b|c|d|>');
  assert.strictEqual(m3('a|b|c|d', 'a|B|c|d', 'a|b|C|d'), '! a|<|B|c|=|b|C|>|d');
  assert.strictEqual(m3('a|a|x|y|z', 'a|x|y|z', 'a|a|x|y|Z'), 'a|x|y|Z');
  assert.strictEqual(m3('a|x|y|z', 'a|a|x|y|z', 'a|x|y|Z'), 'a|a|x|y|Z');
  assert.strictEqual(m3('x|y|z|a|a', 'x|y|z|a', 'X|y|z|a|a'), 'X|y|z|a');
  assert.strictEqual(m3('x|y|z|a', 'x|y|z|a|a', 'X|y|z|a'), 'X|y|z|a|a');
  assert.strictEqual(m3('a|b|c', 'a|X|Y|c', 'a|X|Z|c'), '! a|X|<|Y|=|Z|>|c');
  assert.strictEqual(m3('a|b|c', 'a|Y|X|c', 'a|Z|X|c'), '! a|<|Y|=|Z|>|X|c');
  assert.strictEqual(m3('a|b|c', 'a|X|c', 'a|X|X|c'), '! a|X|<|=|X|>|c');
  assert.strictEqual(m3('a|b|c', 'a|X|X|c', 'a|X|c'), '! a|X|<|X|=|>|c'); }
// sort, uniq, wc och PowerShells Sort-Object, Group-Object, Measure-Object -Word läser raderna (avläst i GNU coreutils 8.32 och
// Windows PowerShell 5.1); förut gav de en påhittad loggutskrift som inte hörde till filen, och wc -w räknade rader
{ const b = shell(false), p = shell(true);
  b.fs.projekt['y.txt'] = 'b\na\na\nhej du\n10\n9'; p.fs.projekt['y.txt'] = 'b\na\na\nhej du';
  assert.strictEqual(b.out('sort y.txt'), '10\n9\na\na\nb\nhej du'); assert.strictEqual(b.out('sort -n y.txt'), 'a\na\nb\nhej du\n9\n10');
  assert.strictEqual(b.out('sort -u y.txt'), '10\n9\na\nb\nhej du'); assert.strictEqual(b.out('sort -r y.txt'), 'hej du\nb\na\na\n9\n10');
  assert.strictEqual(b.out('uniq y.txt'), 'b\na\nhej du\n10\n9'); assert.strictEqual(b.out('cat y.txt | uniq -c'), '      1 b\n      2 a\n      1 hej du\n      1 10\n      1 9');
  assert.strictEqual(b.out('uniq -d y.txt'), 'a'); assert.strictEqual(b.out('sort y.txt | uniq -c | sort -rn | head -n 1'), '      2 a');
  b.bad('sort nope', /: sort: cannot read: nope: No such file or directory$/); b.bad('sort spel', /: sort: read failed: spel: Is a directory$/);
  b.bad('uniq nope', /: uniq: nope: No such file or directory$/);
  assert.strictEqual(b.out('echo "a b" | wc'), '      1       2       4'); assert.strictEqual(b.out('echo "a b" | wc -w'), '2');
  assert.strictEqual(b.out('cat y.txt | wc -lw'), '      6       7'); assert.strictEqual(b.out('cat y.txt | wc -l'), '6');
  assert.strictEqual(p.out('Get-Content y.txt | Sort-Object'), 'a\na\nb\nhej du'); assert.strictEqual(p.out('gc y.txt | sort -Desc'), 'hej du\nb\na\na');
  assert.strictEqual(p.out('Get-Content y.txt | Sort-Object -Unique'), 'a\nb\nhej du'); assert.strictEqual(p.out('Get-Content y.txt | Get-Unique'), 'b\na\nhej du');
  const t = s => p.out(s).split('\n').map(l => l.trimEnd()).join('\n');
  assert.strictEqual(t('Get-Content y.txt | Group-Object'), '\nCount Name                      Group\n----- ----                      -----\n    1 b                         {b}\n    2 a                         {a, a}\n    1 hej du                    {hej du}\n');
  assert.strictEqual(t('gc y.txt | group | Sort-Object Count -Descending | Select-Object -First 1'), '\nCount Name                      Group\n----- ----                      -----\n    2 a                         {a, a}\n');
  const m = 'Lines Words Characters Property\n----- ----- ---------- --------\n';
  assert.strictEqual(t('Get-Content y.txt | Measure-Object -Word'), `\n${m}          5\n`); assert.strictEqual(t('gc y.txt | measure -l -w -c'), `\n${m}    4     5          9\n`);
  assert.strictEqual(t('Get-Content y.txt | Measure-Object -Character'), `\n${m}                     9\n`); assert.strictEqual(t('gc y.txt | measure -Line'), `\n${m}    4\n`); }

// Flyttar i commit-sammanfattningen namnges som git 2.55 (pprint_rename): gemensam början och slut utanför {}
assert.strictEqual(renameName('lib/b.txt', 'b2.txt'), 'lib/b.txt => b2.txt');
assert.strictEqual(renameName('web/j.css', 'deep/x/j.css'), '{web => deep/x}/j.css');
assert.strictEqual(renameName('lib/a.txt', 'lib/c.txt'), 'lib/{a.txt => c.txt}');
assert.strictEqual(renameName('web/i.html', 'site/i.html'), '{web => site}/i.html');
assert.strictEqual(renameName('a.txt', 'lib/a.txt'), 'a.txt => lib/a.txt');
// Gits rename-poäng (avläst i git 2.55): en rad av fyra utbytt i en fil med å ger 73 %, en ny fil med en rad av två lika är under 50 %
assert.strictEqual(similar('rad ett\nrad två\nrad tre\nrad fyra\n', 'rad ett\nrad två\nrad tre\nny rad\n'), 73);
assert.strictEqual(similar('rad ett\nrad två', 'rad ett\nrad två\n'), 100);
assert.strictEqual(similar('print(1)\n', 'print(2)\n'), 0);
assert.strictEqual(similar('', ''), 0);
// rader över 64 byte delas i bitar, så en lång rad som bara ändrats i slutet är ändå delvis lika (git 2.55: 52 %, förut 6 %)
assert.strictEqual(similar('a'.repeat(120) + 'b'.repeat(10) + '\nk1\nk2\nk3\n', 'a'.repeat(120) + 'c'.repeat(10) + '\nk1\nk2\nk3\n'), 52);
// .gitignore som git 2.55: sista träffen vinner, ! tar tillbaka, utan / alla nivåer, / sist bara mappar
{
  const gi = '.env\nnode_modules/\n*.log\n!keep.log\n/rot.txt\n';
  assert.deepStrictEqual(ignoreRule(gi, '.env'), {line: 1, pat: '.env'});
  assert.deepStrictEqual(ignoreRule(gi, 'server/a.log'), {line: 3, pat: '*.log'});
  assert.strictEqual(ignoreRule(gi, 'keep.log'), null);
  assert.strictEqual(ignoreRule(gi, 'app.js'), null);
  assert.deepStrictEqual(ignoreRule(gi, 'node_modules/x/y.js'), {line: 2, pat: 'node_modules/'});
  assert.strictEqual(ignoreRule(gi, 'node_modules'), null);
  assert.deepStrictEqual(ignoreRule(gi, 'rot.txt'), {line: 5, pat: '/rot.txt'});
  assert.strictEqual(ignoreRule(gi, 'a/rot.txt'), null);
}

assert.strictEqual(fake(WORLD, ['projekt'], key('ls -lh'), false).out[0].replace(/\d+/, 'n'), 'total nK'); // -h ger enhet även på summan (tools/shell-check.mjs)

// ---------- ledtråd, ? i sökrutan och Ctrl+R ----------
{
  assert.deepStrictEqual(['git switch dark-mode', 'git -C x push', 'npx wrangler deploy', 'ls -a'].map(r => nameOf(r, false)), ['git switch', 'git', 'npx wrangler', 'ls']);
  assert.strictEqual(nameOf('Set-Location musik', true), 'Set-Location');

  const ex = (raw, ps = false) => { const r = explainLine(raw, ps); return {...r, d: Object.fromEntries(r.list)}; };
  let r = ex('$ rm -rf node_modules && npm install 2>&1', true);
  assert.strictEqual(r.ps, false, '&& läses som bash även när du kör PowerShell');
  assert.match(r.d['-rf'], /^recursive.*force/); assert.strictEqual(r.d.node_modules, null); assert.match(r.d['2>&1'], /samma väg/);
  assert.strictEqual(r.risk.rule, 'core.filesystem:rm-rf-general');
  // inget gissas: spelets egna mappnamn, kommandonamn som argument och flaggor lånade från git -C
  assert.strictEqual(ex('docker run server').d.server, null); assert.strictEqual(ex('echo rm').d.rm, null);
  assert.doesNotMatch(ex('git switch -C x').d['-C'], /mappen/); assert.strictEqual(ex('constructor toString').miss, 2);
  assert.strictEqual(ex('gh issue close 8').d['8'], null); assert.match(ex('gh pr merge 8').d['8'], /pull requesten/);
  r = ex('gci -rec -fo'); assert.ok(r.ps); assert.match(r.d.gci, /alias för Get-ChildItem/); assert.match(r.d['-rec'], /undermappar/);
  assert.match(ex('ssh-keygen -t ed25519', true).d['-t'], /type/); assert.match(ex('PORT=3000 node x').d['PORT=3000'], /bara för kommandot efter/);
  assert.strictEqual(ex('! gh auth login').line, 'gh auth login'); assert.strictEqual(ex('PS C:\\x> ls').line, 'ls'); assert.strictEqual(ex('$HOME').line, '$HOME');
  assert.throws(() => explainLine('echo "hej', false));
  // vanliga rader från en agent: alla flaggor och underkommandon förklaras, bara namn och värden är okända
  for (const [line, names] of Object.entries({'docker compose up -d': [], 'docker run -p 3000:3000 app': ['3000:3000', 'app'], 'pnpm install': [], 'yarn add react': ['react'], 'pip install -r requirements.txt': [], 'python -m venv .venv': ['.venv'],
    'git pull --rebase': [], 'git log --oneline -10': [], 'git stash -u': [], 'npx prisma migrate dev --name init': ['init'], 'npx wrangler d1 create db': ['db'], 'find . -type f -exec rm {} +': [], 'ls | xargs rm -f': [], 'sudo apt install -y ffmpeg': ['ffmpeg'],
    'claude --dangerously-skip-permissions': [], 'ssh-keygen -t ed25519 -C "a@b.se"': [], 'Set-ExecutionPolicy -Scope CurrentUser RemoteSigned': [], '.venv\\Scripts\\activate': ['.venv\\Scripts\\activate']}))
    assert.deepStrictEqual(ex(line).list.filter(p => !p[1]).map(p => p[0]), names, line);
  assert.ok(ex('claude --dangerously-skip-permissions').risk); assert.strictEqual(ex('docker compose down').risk, null);

  // 2> är felmeddelanden, 1> utskriften, men echo 2 > f skriver tvåan i filen; variabel utan kommando efter; oavgjort läses i ditt skal
  assert.match(ex('npm test 2> fel.txt').d['2>fel.txt'], /^felmeddelandena hamnar i filen/); assert.match(ex('npm test 1>/dev/null').d['1>/dev/null'], /^utskriften kastas/);
  assert.deepStrictEqual(ex('echo 2 > f').list.map(p => p[0]), ['echo', '2', '>', 'f']); assert.ok(ex('head -2 f').list.length === 3);
  assert.doesNotMatch(ex('PORT=3000').d['PORT=3000'], /efter/); assert.doesNotMatch(ex('A=1 && ls').d['A=1'], /efter/);
  assert.deepStrictEqual([ex('git status', true).ps, ex('git status', false).ps], [true, false]);
  assert.match(ex('ls | constructor').list[1][1], /pipe/); assert.strictEqual(ex('git log master').d.master, null);

  const H = ['git log', 'ls', 'Git diff', 'git log'];
  assert.strictEqual(findBack(H, 'git log', 2, false), 0);
  // similar räknar dubbletter: tre lika rader mot en är en tredjedel; ignoreRule hoppar över kommentarer
  assert.strictEqual(similar('aaaa\naaaa\naaaa\n', 'aaaa\n'), 33); assert.strictEqual(similar('aaaa\n', 'aaaa\naaaa\naaaa\n'), 33);
  assert.strictEqual(ignoreRule('#a.txt\n\n', '#a.txt'), null);
  assert.strictEqual(findBack(H, 'git', 3, false), 3); assert.strictEqual(findBack(H, 'git', 2, false, 'git log'), -1, 'samma rad en gång till hoppas över');
  assert.strictEqual(findBack(H, 'git', 2, true, 'git log'), 2); assert.strictEqual(findBack(H, 'x', 3, false), -1); assert.strictEqual(findBack([], 'x', -1, false), -1);
}

// ---------- SQL-paketet ----------
// Samma satser i spelets motor och i riktiga SQLite (node:sqlite): lika kolumnnamn, rader och felmeddelanden
{
  const {DatabaseSync} = require('node:sqlite');
  const esc = v => (v === null ? 'NULL' : typeof v === 'number' ? v : `'${v}'`);
  const both = lines => {
    const real = new DatabaseSync(':memory:', {enableDoubleQuotedStringLiterals: false}), D = {t: Object.setPrototypeOf(structuredClone({...SQLSEED}), null), tx: null};
    for (const [n, t] of Object.entries(SQLSEED)) { real.exec(t.sql); for (const r of t.rows) real.exec(`INSERT INTO ${n} VALUES (${r.map(esc)})`); }
    const dump = () => Object.keys(D.t).sort().map(n => [n, D.t[n].rows]), realDump = () => real.prepare("SELECT name FROM sqlite_schema WHERE type = 'table' ORDER BY name").all().map(x => { const q = real.prepare(`SELECT * FROM ${x.name}`); q.setReturnArrays(true); return [x.name, q.all()]; });
    for (const s of lines) {
      let a, b;
      try { const r = sqlRun(D, s); a = r.rows ? [r.cols, r.rows] : r.n ?? 'ok'; } catch (e) { if (e.note) throw new Error(`${s}: ${e.message}`); a = e.message.replace(/ \(\d+\)$/, ''); }
      try { const q = real.prepare(s); if (q.columns().length) { q.setReturnArrays(true); b = [q.columns().map(c => c.name), q.all()]; } else { const c = q.run().changes; b = /^\s*(insert|update|delete)/i.test(s) ? c : 'ok'; } } catch (e) { b = e.message; }
      if (/ join (?!.* order by )/i.test(s) && Array.isArray(a) && Array.isArray(b)) for (const r of [a[1], b[1]]) r.sort((x, y) => (JSON.stringify(x) < JSON.stringify(y) ? -1 : 1)); // utan ORDER BY lovar SQLite ingen ordning, och planeraren vänder på tabellerna
      assert.deepStrictEqual(a, b, s); assert.deepStrictEqual(dump(), realDump(), 'databasen efter ' + s);
    }
  };
  // varje svar i paketet, två varv med olika ord, och Claudes två misstag
  for (const pick of [a => a[0], a => a.at(-1)]) for (const t of TASKS.filter(x => x[0] === 'sql')) {
    const st = fill(t, pick).steps, sql = st.map(s => s[0].raw).filter(r => isSQL(r) && r[0] !== '.');
    if (sql[0] === 'ROLLBACK;') sql.unshift('BEGIN;', 'DELETE FROM kunder;');
    if (sql.length) both([...OOPS[t[2]] ?? [], ...sql]);
    for (const alt of st[0].slice(1)) if (isSQL(alt.raw)) both([alt.raw]);
  }
  both(['SELECT ort, count(*) AS antal FROM kunder GROUP BY ort HAVING count(*) > 2 ORDER BY antal DESC, ort', 'SELECT DISTINCT ort FROM kunder ORDER BY 1', 'SELECT avg(pris), min(vara), max(pris), total(pris) FROM ordrar',
    'SELECT namn, vara FROM kunder LEFT JOIN ordrar ON ordrar.kund = kunder.id ORDER BY namn, vara', 'SELECT k.namn, sum(o.pris) FROM kunder k JOIN ordrar o ON o.kund = k.id GROUP BY k.id ORDER BY 2 DESC LIMIT 2 OFFSET 1',
    "SELECT * FROM ordrar WHERE pris BETWEEN 100 AND 500 AND vara NOT IN ('hub', 'mus') OR id = 1", "SELECT id FROM kunder WHERE namn LIKE '%A_' AND NOT ort = 'Lund'", 'SELECT pris / 2, pris % 7, pris * 1.5, -pris FROM ordrar', "SELECT namn || ', ' || ort FROM kunder WHERE id < 3",
    "SELECT * FROM ordrar WHERE pris = '500'", "SELECT * FROM ordrar WHERE vara > 5", 'SELECT count(*), sum(pris) FROM ordrar WHERE pris > 99999', 'SELECT upper(namn), length(ort), round(2.567, 1) FROM kunder', 'SELECT 1 + 1', 'SELECT NULL = NULL, NULL IS NULL, 1 AND NULL, 0 AND NULL, 1 OR NULL', "SELECT 'it''s'", '-- kommentar\nSELECT 1',
    // felen en nybörjare får
    'SELECT * FORM kunder', 'SELECT namn FORM kunder', 'SELECT * FROM kund', 'SELECT nam FROM kunder', 'SELECT * FROM kunder WHERE ort = "Umeå"', 'SELECT * FROM kunder WHERE ort = Umeå', 'SELECT * FROM kunder WHERE', 'SELECT * FROM', 'SELECT namn, FROM kunder', 'selec 1', 'SELECT id FROM kunder JOIN ordrar', 'SELECT nosuch(1)', 'SELECT x.namn FROM kunder',
    'SELECT * FROM kunder WHERE count(*) > 1', 'SELECT * FROM kunder LIMIT', 'UPDATE kunder SET', 'UPDATE kunder ort = 1', "UPDATE kunder SET stad = 'x'", 'DELETE kunder', 'INSERT INTO kunder VALUES (1)', 'INSERT INTO kunder (namn) VALUES (1, 2)', 'INSERT INTO kunder (stad) VALUES (1)', "INSERT INTO kunder VALUES (1, 'x', 'y')", "INSERT INTO kunder VALUES ('x', 'x', 'y')",
    'COMMIT', 'ROLLBACK', 'DROP TABLE kund', 'DROP TABLE IF EXISTS kund', 'ALTER TABLE kunder ADD COLUMN ort TEXT', 'SELECT @', "SELECT 'x", 'SELECT * FROM kunder k WHERE kunder.id = 1',
    // ändringar, transaktioner och vägen ut
    "INSERT INTO kunder (namn, ort) VALUES ('Edsger', 'Umeå'), ('Hedy', 'Lund')", "INSERT INTO kunder VALUES (NULL, 7, 'x')", "UPDATE ordrar SET pris = '12', vara = upper(vara) WHERE id > 5", 'BEGIN', 'BEGIN', "UPDATE kunder SET ort = 'Kiruna'", 'DROP TABLE ordrar', 'SELECT * FROM ordrar', 'ROLLBACK', 'SELECT count(*) FROM ordrar',
    'BEGIN TRANSACTION', 'DELETE FROM ordrar', 'END', 'ROLLBACK', 'SELECT * FROM ordrar', 'SELECT sum(pris), count(*) FROM ordrar', 'ALTER TABLE kunder ADD telefon TEXT', 'SELECT * FROM kunder', "UPDATE kunder SET id = 1"]);

  // Vanlig SQL som spelet kallade fel, eller svarade fel på (2026-12-29)
  both(['SELECT ort, count(*) AS antal FROM kunder GROUP BY ort HAVING antal > 1', 'SELECT ort AS o, count(*) FROM kunder GROUP BY o', 'SELECT ort, count(*) FROM kunder GROUP BY 1', 'SELECT ort FROM kunder GROUP BY 2', 'SELECT pris * 2 AS p FROM ordrar WHERE p > 5000 AND p < 99999', 'SELECT count(*) AS c FROM kunder WHERE c > 1', 'SELECT namn AS id FROM kunder WHERE id = 1',
    'SELECT * FROM ordrar WHERE betald = true', 'SELECT * FROM ordrar WHERE betald = FALSE', 'SELECT * FROM ordrar WHERE pris IS TRUE', 'SELECT 5 IS NOT TRUE, NULL IS FALSE, NULL IS NOT TRUE, 0 IS FALSE', "SELECT * FROM kunder WHERE ort LIKE 'UMEÅ'", "SELECT * FROM kunder WHERE ort LIKE 'umeå'", 'SELECT * FROM kunder LIMIT 3, 2', 'SELECT /* hej; */ 1', 'SELECT +5, 1e3, .5', "SELECT 1.0 || 'x'", 'SELECT [namn], `ort` FROM [kunder]', 'SELECT [nej] FROM kunder', 'UPDATE ordrar SET betald = true WHERE id = 2', "DELETE FROM kunder WHERE ort LIKE 'LULEÅ'"]);
  // Det motorn inte kan säger den till om, i stället för att kalla det fel eller svara fel
  for (const q of ['SELECT * FROM kunder ORDER BY namn COLLATE NOCASE', "SELECT CASE WHEN pris > 500 THEN 'dyr' ELSE 'billig' END FROM ordrar", 'SELECT CAST(pris AS TEXT) FROM ordrar', 'SELECT * FROM kunder WHERE ort NOTNULL', "SELECT * FROM kunder WHERE ort GLOB 'U*'", 'SELECT * FROM kunder WHERE EXISTS (SELECT 1)', 'SELECT * FROM kunder ORDER BY ort NULLS LAST',
    'SELECT * FROM kunder JOIN ordrar USING (id)', 'SELECT * FROM kunder NATURAL JOIN ordrar', 'SELECT * FROM kunder WHERE id = ?', 'SELECT * FROM kunder WHERE id = :id', 'SELECT * FROM kunder WHERE id & 1', 'UPDATE ordrar SET (pris, betald) = (1, 1)', 'INSERT INTO kunder DEFAULT VALUES', 'SELECT count(*) OVER () FROM kunder'])
    assert.throws(() => sqlRun({t: structuredClone({...SQLSEED}), tx: null}, q), e => e.note === true, q);
  assert.strictEqual(sqlSplit('SELECT /* ; */ 1; /* klar */').done.length, 1); assert.strictEqual(sqlSplit('SELECT 1; /* klar */').rest, '');
  // Texterna som sqlite3 3.53.4 skrev i en riktig terminal
  { const f = (q, n) => { try { sqlRun({t: structuredClone({...SQLSEED}), tx: null}, q); } catch (e) { return sqlFail(e, q, n); } };
    assert.strictEqual(f('SELECT *\nFORM kunder;', ' near line 7'), 'Parse error near line 7: near "FORM": syntax error\n  SELECT * FORM kunder;\n           ^--- error here');
    assert.strictEqual(f("INSERT INTO kunder VALUES (1,'a','b');", ' near line 13'), 'Error near line 13: UNIQUE constraint failed: kunder.id'); assert.strictEqual(f('ROLLBACK;', ' near line 2'), 'Error near line 2: cannot rollback - no transaction is active'); }

  // Rättningen: samma sats skriven på olika sätt, och andra satser med samma verkan. Inte satser som råkar likna.
  const D0 = SQLSEED, ok = (a, b) => assert.ok(same(sqlKey(a), sqlKey(b)) || sqlSame(a, b, [D0]), `${a} borde godkännas som ${b}`), no = (a, b) => assert.ok(!same(sqlKey(a), sqlKey(b)) && !sqlSame(a, b, [D0]), `${a} borde INTE godkännas som ${b}`);
  ok('select*from KUNDER ;', 'SELECT * FROM kunder;'); ok('SELECT id, namn, ort FROM kunder;', 'SELECT * FROM kunder;'); ok('END TRANSACTION;', 'COMMIT;'); ok('.tables;', '.tables'); ok('.restore ./natt.db', '.restore natt.db'); ok('.save "kopia.db"', '.backup kopia.db');
  ok("UPDATE kunder SET ort='Umeå' WHERE id=1;", "UPDATE kunder SET ort = 'Umeå' WHERE namn = 'Ada';"); ok('SELECT * FROM ordrar WHERE pris >= 501;', 'SELECT * FROM ordrar WHERE pris > 500;'); ok('SELECT count(id) FROM kunder;', 'SELECT count(*) FROM kunder;');
  no("UPDATE kunder SET ort='Umeå';", "UPDATE kunder SET ort = 'Umeå' WHERE namn = 'Ada';"); no('SELECT * FROM ordrar WHERE pris >= 500;', 'SELECT * FROM ordrar WHERE pris > 500;'); no('SELECT * FROM ordrar ORDER BY pris;', 'SELECT * FROM ordrar ORDER BY pris DESC;'); no('SELECT 8;', 'SELECT count(*) FROM kunder;');
  no("SELECT * FROM kunder WHERE namn LIKE '%A%';", "SELECT * FROM kunder WHERE namn LIKE 'A%';"); no('DELETE FROM ordrar;', 'DELETE FROM ordrar WHERE id = 4;'); no('ROLLBACK;', 'COMMIT;'); no('.restore kopia.db', '.restore natt.db');
  assert.deepStrictEqual(sqlSplit("SELECT ';' ; BEGIN; UPD"), {done: ["SELECT ';';", 'BEGIN;'], rest: ' UPD'}); assert.strictEqual(sqlSplit("SELECT 'a;").done.length, 0); assert.strictEqual(sqlSplit('SELECT 1; -- klar').rest, '');
  assert.ok(!isSQL('cd ..') && !isSQL('./deploy.sh') && !isSQL('.\\x') && isSQL('.tables') && isSQL('BEGIN;')); for (const t of TASKS) if (t[0] !== 'sql') for (const a of [t[3], t[5] ?? []].flat(3)) assert.ok(!isSQL(a), a);
  assert.deepStrictEqual(sqlBox({cols: ['id', 'namn'], rows: [[1, 'Ada'], [10, null]]}), ['╭────┬──────╮', '│ id │ namn │', '╞════╪══════╡', '│  1 │ Ada  │', '│ 10 │ NULL │', '╰────┴──────╯']); assert.deepStrictEqual(sqlBox({cols: ['id', 'namn'], rows: [[1, 'Ada']]}, 9), ['1|Ada']);
  assert.ok(!dbHurt(SQLSEED) && dbHurt({kunder: SQLSEED.kunder}) && dbHurt({...SQLSEED, kunder: {...SQLSEED.kunder, rows: SQLSEED.kunder.rows.map(r => [r[0], r[1], 'x'])}}));
  // ? i sökrutan: SQL som en agent klistrat in
  { const r = explainLine("UPDATE kunder SET ort = 'Kiruna';", false); assert.ok(r.sql && r.risk && r.list.some(p => /alla rader/.test(p[1]))); assert.strictEqual(explainLine("update users set admin = 1 where id = 4", true).risk, null); assert.ok(!explainLine('git commit -m "begin"', false).sql);
    assert.ok(explainLine('PORT=3000 node app.js;', false).list.every(p => !/sqlite3|kolumnen/.test(p[1] ?? '')), 'ett skalkommando är inte SQL');
    for (const q of ['UPDATE users SET a = 1; SELECT * FROM users WHERE id = 1', 'UPDATE "users" SET a = 1', 'UPDATE app.users SET a = 1', 'DELETE FROM users; SELECT * FROM x WHERE id = 1']) assert.ok(danger(q), q);
    for (const q of ['UPDATE "users" SET a = 1 WHERE id = 1; SELECT 1', 'DELETE FROM users WHERE id = 1; SELECT 1']) assert.strictEqual(danger(q), null, q); }
}

// ---------- världen utanför den rena delen (OUT, sample, gitWorld, changes, petTip) ----------
// Hela sidans skript körs mot en DOM-attrapp som svarar på allt, så att spelets egna funktioner testas utan webbläsare.
{
  const noop = () => {};
  /** @type {any} */
  const dom = new Proxy(function () {}, {get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : k === 'then' ? undefined : dom), set: () => true, apply: () => dom, construct: () => dom});
  const boot = new Function('document', 'window', 'localStorage', 'matchMedia', 'addEventListener', 'requestAnimationFrame', 'setTimeout', 'setInterval', 'location', 'navigator', 'getComputedStyle', 'ResizeObserver',
    html.slice(html.indexOf('<script>') + 8, html.lastIndexOf('</script>')) + '\n;return {bossQuestion, OUT, sample, gitWorld, gitOk, changes, petTip, points, ps(on, pack = "fs") { prefs.shell = on ? "ps" : "bash"; prefs.pack = pack; fresh(); return S; }, oops: b => claudeOops(b), night: () => nightCopy(),'
    + 'can: b => (b.pack === "fs" ? doable(b) : b.pack === "sql" ? sqlOk(b) : gitOk(b)), play(b, raw) { const lines = []; out = (x, c = "") => lines.push([c, x]); mode = "play"; S.blocks = b ? [b] : []; run(raw); mode = "menu"; return lines; }, duel(on, pack, level = 1) { prefs.shell = on ? "ps" : "bash"; prefs.pack = pack; prefs.level = level; prefs.kind = "duel"; start(); prefs.kind = "game"; hist = ["mitt"]; hpos = 0; cmd.value = ""; S.H = 1000; return S; }, claudeTick, run, gameOver, mode: () => mode, hist: () => [hist, hpos], bits: () => pet.bits, level: () => prefs.level, save(f, v) { edFile = f; editing = {tab: "file", text: ""}; saveEdit(v); }};');
  const w = boot(dom, dom, {getItem: () => null, setItem: noop, removeItem: noop}, () => ({matches: false, addEventListener: noop}), noop, noop, noop, noop, {hostname: 'x', search: '', href: ''}, {userAgent: '', clipboard: dom}, () => dom, dom);
  // bossfrågan läser ett annat repos fil: saknad, tom, trasig eller i nytt format ger en fråga ur paketet, aldrig en fryst runda
  { const ask = q => { if (q === undefined) delete globalThis.QUIZZES; else globalThis.QUIZZES = q; w.ps(false); try { return w.bossQuestion(); } finally { delete globalThis.QUIZZES; } };
    for (const q of [undefined, null, [], [{}], [{steps: [{q: 'x'}]}], [{steps: [{q: 'x', options: ['a', 'b']}]}], [{steps: [{pairs: [['a', 'b']]}]}]]) { const x = ask(q); assert.ok(x.options.length > 1 && x.options[x.answer], JSON.stringify(q)); }
    assert.strictEqual(ask([{steps: [{q: 'x', options: ['a', 'b'], answer: 1, why: 'y'}]}]).ask, 'x'); }
  // giltig JSON av fel sort i lagringen: sidan startar ändå (5 i term-pet stoppade hela skriptet)
  for (const v of ['5', '"x"', '[]', '{}', '{"bits":"x"}', '{', 'null']) assert.doesNotThrow(() => boot(dom, dom, {getItem: k => (k === 'term-pet' ? v : null), setItem: noop, removeItem: noop}, () => ({matches: false, addEventListener: noop}), noop, noop, noop, noop, {hostname: 'x', search: '', href: ''}, {userAgent: '', clipboard: dom}, () => dom, dom), v);
  const git = s => w.gitWorld(tokenize(s)), out = (s, ps = false) => w.sample(tokenize(s, ps), ps).join('\n'), no = (s, re) => assert.throws(() => git(s), re, s);
  let S = w.ps(false);
  const wr = (f, v) => { if (v === undefined) delete S.fs.projekt[f]; else S.fs.projekt[f] = v; };

  // ---------- mot Claude ----------
  // tempot: snabbare för varje nivå, och aldrig mer än 30 % av fallet för ett långt svar
  for (let l = 1; l < 10; l++) { const a = claudePace(l, 12), b = claudePace(l + 1, 12); assert.ok(b.think < a.think, `nivå ${l}`); assert.ok(b.type < a.type, `nivå ${l}`); }
  for (let l = 1; l <= 10; l++) assert.ok(claudePace(l, 500).type <= .3 * fallTime(l) + 1e-9 && claudePace(l, 1).type > 0);
  // sparade nivåer: bara heltal 0 till 10
  for (const [v, want] of [[null, [0, 0]], [5, [0, 0]], ['x', [0, 0]], [[], [0, 0]], [{ps: 3, bash: 1}, [3, 1]], [{ps: '3', bash: 11}, [0, 0]], [{ps: -1, bash: 2.5}, [0, 0]], [{ps: 10}, [10, 0]], [{ps: NaN, bash: null}, [0, 0]]]) { const b = duelBeaten(v); assert.deepStrictEqual([b.ps, b.bash], want, JSON.stringify(v)); }
  // Claudes felsvar: finns för varje uppgift och godkänns aldrig av blocket, vilket steg det än gäller
  for (const ps of [false, true]) for (const pack of Object.keys(PACKS).filter(p => p !== 'sql')) for (const t of TASKS.filter(t => (t[0] === pack || pack === 'all' && t[0] !== 'sql') && (!ps || t[5]))) for (let i = 0; i < (pack === 'all' ? 1 : 6); i++) {
    const full = fill(t, a => a[Math.floor(Math.random() * a.length)], ps);
    for (const b of [full, ...chainParts(full)]) for (let step = 0; step < b.steps.length; step++) {
      const w1 = wrongAnswer({...b, step}, pack, ps);
      assert.ok(w1, `${pack} ${ps ? 'ps' : 'bash'}: inget felsvar till ${b.text}`);
      const keys = units(segments(tokenize(w1.cmd, ps))[0], ps).map(u => canon(u, ps));
      for (const st of b.steps) for (const a of st) assert.ok(!keys.some(k => same(k, a.key)), `${w1.cmd} löser ${b.text}`);
    }
  }
  for (const g of ALSO) for (const text of g) { const t = TASKS.find(t => t[2] === text); assert.ok(t, text); for (let i = 0; i < 40; i++) assert.ok(!g.some(o => o !== text && wrongAnswer(fill(t, a => a[0]), 'all')?.text === fill(TASKS.find(x => x[2] === o), a => a[0]).text), text); }
  // rundan mot Claude, i båda skalen
  for (const ps of [false, true]) {
    const block = (/** @type {string} */ text, more = {}) => { const b = {...fill(TASKS.find(t => t[2] === text), a => a.find(x => x === 'backup') ?? a[0], ps), el: dom, step: 0, landed: false, y: 5, h: 0, ...more}; D.blocks.push(b); return b; };
    let D = w.duel(ps, 'git'); D.blocks = [];
    const until = (/** @type {() => any} */ ok) => { for (let i = 0; i < 4000 && !ok(); i++) w.claudeTick(.05); assert.ok(ok()); }, status = 'Se vilka filer som ändrats sedan senaste commit', mkdir = 'Skapa mappen {d}';
    // hans första svar är rätt: världen ändras, men inget av ditt
    const b1 = block(mkdir), had = w.bits(); until(() => D.duel.claude === 1);
    assert.ok('backup' in D.fs.projekt, 'mappen finns i den delade världen');
    assert.ok(!D.blocks.includes(b1)); assert.deepStrictEqual(w.hist(), [['mitt'], 0]);
    assert.deepStrictEqual([D.score, D.errors, D.streak, D.typed, D.cleared, w.bits(), D.by, D.duel.you], [0, 0, 0, 0, 0, had, null, 0]);
    // andra valet är fel: kommandot körs inte, blocket ligger kvar, är värt 2 och Claude rör det inte igen
    const b2 = block(status), world = JSON.stringify([D.fs, D.cwd, D.branch, D.commits.length]); until(() => b2.foe === 'fel');
    assert.ok(D.blocks.includes(b2) && b2.step === 0); assert.strictEqual(JSON.stringify([D.fs, D.cwd, D.branch, D.commits.length]), world); assert.strictEqual(D.duel.claude, 1);
    for (let i = 0; i < 1000; i++) w.claudeTick(.05); assert.strictEqual(D.duel.b, null); assert.ok(D.blocks.includes(b2));
    w.run('git status'); assert.strictEqual(D.duel.you, 2); assert.strictEqual(D.score, 0); assert.strictEqual(w.bits(), had + 1, 'Bit äter det du löser');
    // landat block och hjälpkort ger 0, ledtråden kostar inget
    for (const [more, p] of [[{landed: true}, 0], [{helped: true}, 0], [{hinted: true}, 1], [{landed: true, foe: 'fel'}, 0]]) { const you = D.duel.you; block(status, more); w.run('git status'); assert.strictEqual(D.duel.you - you, p, JSON.stringify(more)); }
    // du löser blocket medan han skriver: han släpper det
    const b3 = block(status); w.claudeTick(.05); assert.strictEqual(D.duel.b, b3); w.run('git status'); w.claudeTick(.05); assert.strictEqual(D.duel.b, null);
    // landar blocket släpper han det, och svaret kommer inte sent
    const b4 = block(status); w.claudeTick(.05); b4.landed = true; for (let i = 0; i < 1000; i++) w.claudeTick(.05); assert.strictEqual(D.duel.claude, 1); D.blocks = [];
    // du ändrade världen så att svaret inte går: inget poäng, och han lämnar blocket
    const rnd1 = Math.random; Math.random = () => .9; // inga fler avsiktliga fel
    const b5 = block(mkdir); until(() => b5.foe); assert.strictEqual(b5.foe, 'kvar', 'backup finns redan'); assert.ok(D.blocks.includes(b5)); assert.strictEqual(D.duel.claude, 1); D.blocks = [];
    // i vim fortsätter han, och du sitter kvar i vim efteråt
    if (!ps) { D.vim = {tries: 0}; block(status); until(() => D.duel.claude === 2); assert.deepStrictEqual(D.vim, {tries: 0}); D.vim = null; }
    // i sqlite3 likaså: hans rad hamnar inte i din halvskrivna sats, och du är kvar i databasen
    { const had = D.duel.claude; D.sql = null; w.run('sqlite3 min.db'); w.run('SELECT'); const mine = D.sql; assert.strictEqual(mine.buf, 'SELECT'); block(status); until(() => D.duel.claude === had + 1); assert.strictEqual(D.sql, mine); assert.strictEqual(mine.buf, 'SELECT'); D.sql = null; }
    // Claude hann precis före: samma svar strax efter är inget fel och körs inte en gång till, men bara en gång
    { D.cwd = ['projekt']; const up = block('Gå upp en nivå, till mappen ovanför'); for (let i = 0; i < 1000; i++) w.claudeTick(.05); assert.ok(D.blocks.includes(up) && !up.foe, 'han byter inte mapp medan git-block faller'); D.blocks = [];
      D.pack = 'fs'; D.duel.recent = []; D.errors = 0; block('Gå upp en nivå, till mappen ovanför'); const had = D.duel.claude; until(() => D.duel.claude === had + 1); assert.deepStrictEqual(D.cwd, []);
      w.run('cd projekt'); D.errors = 0; w.run('cd ..'); assert.deepStrictEqual([D.cwd, D.errors], [['projekt'], 0]); w.run('cd ..'); assert.deepStrictEqual(D.cwd, []); D.cwd = ['projekt']; D.pack = 'git';
      block(status); until(() => D.duel.claude === had + 2); D.errors = 0; w.run('git status'); assert.strictEqual(D.errors, 0); w.run('git status'); assert.strictEqual(D.errors, 1, 'andra gången är det ett vanligt fel');
      block(status); until(() => D.duel.claude === had + 3); D.time += 60; D.errors = 0; w.run('git status'); assert.strictEqual(D.errors, 1, 'en minut senare också');
      block(status); until(() => D.duel.claude === had + 4); block('Lista alla grenar, även de på GitHub'); until(() => D.duel.claude === had + 5); D.errors = 0; w.run('git status'); assert.strictEqual(D.errors, 0, 'han hann ta ett block till medan du skrev'); D.blocks = []; }
    // flera steg: den som löser det sista steget får poängen
    D = w.duel(ps, 'git'); D.blocks = []; const chain = {...fill(TASKS.find(t => t[2] === 'Spara allt med meddelandet "{msg}" och skicka till GitHub'), a => a[0], ps), el: dom, step: 0, landed: false, y: 5, h: 0}; D.fs.projekt['ny.txt'] = 'x'; D.blocks.push(chain);
    until(() => D.duel.claude === 1); assert.strictEqual(chain.step, chain.steps.length);
    // först till 10 avslutar en gång, visningen stannar på 10 och nästa nivå väljs
    D.duel.you = 9; D.blocks = []; block(status, {foe: 'fel'}); w.run('git status'); assert.strictEqual(D.duel.you, 10); assert.strictEqual(w.mode(), 'over'); assert.strictEqual(w.level(), 2);
    assert.strictEqual(D.duel.claude, 1);
    D = w.duel(ps, 'git', 10); D.blocks = []; D.duel.claude = 9; block(mkdir); until(() => D.duel.claude === 10); assert.strictEqual(w.mode(), 'over'); assert.strictEqual(w.level(), 10, 'förlust: samma nivå igen');
    Math.random = rnd1;
  }
  S = w.ps(false);

  // changes: rad per skillnad, U ny, M ändrad, D borttagen, .git räknas inte
  assert.deepStrictEqual(w.changes({a: '1', b: '1', d: {x: '1'}, '.git': {}}, {a: '1', b: '2', d: {y: '1'}}), [[['b'], 'M'], [['d', 'x'], 'D'], [['d', 'y'], 'U']]);
  assert.deepStrictEqual(w.changes({a: '1'}, {a: '1'}), []);

  // sample: längsta nyckeln i OUT vinner, sudo, npx och git -C räknas bort, tysta kommandon säger att det gick bra, okända ger inget
  assert.match(out('npm run build'), /vite build/);
  assert.match(out('npm run dev'), /localhost:5173/);
  assert.strictEqual(out('sudo npm test'), out('npm test'));
  assert.strictEqual(out('npx wrangler whoami'), out('wrangler whoami'));
  assert.match(out('wrangler whoami'), /du@buildapp\.se/);
  assert.match(out('git fetch'), /^# \(inget svar/);
  assert.strictEqual(out('git -C budget fetch'), out('git fetch'));
  assert.strictEqual(out('finnsinte'), '');
  assert.match(out('$env:PORT = 3000', true), /^# \(inget svar/);
  assert.match(out('ping -c 3 github.com'), /3 packets transmitted, 3 received/);
  // varje rad i OUT går att skriva ut utan att krascha
  for (const [k, v] of Object.entries(w.OUT)) if (typeof v !== 'function') assert.strictEqual(typeof v, 'string', k);
  assert.match(out('curl http://localhost:3000'), /<!doctype html>/);
  S.env['?killed'] = true;
  assert.match(out('curl http://localhost:3000'), /^curl: \(7\) Failed to connect/);
  assert.match(out('lsof -i :3000'), /ingen lyssnar på port 3000/);

  // petTip: en flagga till samma kommando som du inte använde, aldrig för git och liknande
  S = w.ps(false);
  for (let i = 0; i < 30; i++) { const tip = w.petTip(['ls', '-l']); assert.match(tip, /^Mums, ls! Prova ls -/); assert.doesNotMatch(tip, /Prova ls -l /); }
  assert.strictEqual(w.petTip(['git', 'status']), null);
  assert.strictEqual(w.petTip(['whoami']), null);
  S = w.ps(true);
  assert.match(w.petTip(['ls']), /^Mums, Get-ChildItem! Prova Get-ChildItem -/);

  // gitWorld: staging, commit, stash, reset, rm och mv ändrar världen
  S = w.ps(false);
  assert.strictEqual(git('echo hej'), undefined);
  wr('todo.md', 'klart');
  assert.match(git('git commit -m nu'), /Inget var stagat/);
  assert.match(git('git diff'), /^diff --git a\/todo\.md b\/todo\.md/);
  assert.strictEqual(git('git add todo.md'), '');
  assert.match(git('git diff --staged --stat'), /todo\.md \| 4 \+---/);
  assert.match(git('git commit -m nu'), /^\[main [0-9a-f]{7}\] nu\n 1 file changed, 1 insertion\(\+\), 3 deletions\(-\)$/);
  assert.strictEqual(S.commits.length, 4);
  assert.match(git('git show'), /\n\n {4}nu\n\ndiff --git a\/todo\.md/);
  assert.strictEqual(git('git reset HEAD~1'), 'Unstaged changes after reset:\nM       todo.md');
  assert.match(git('git stash'), /^Saved working directory and index state WIP on main: 3f9c2a1 lägg till sök$/);
  assert.notStrictEqual(S.fs.projekt['todo.md'], 'klart');
  assert.match(git('git stash pop'), /Dropped refs\/stash@\{0\}/);
  assert.strictEqual(S.fs.projekt['todo.md'], 'klart');
  assert.strictEqual(git('git restore todo.md'), undefined);
  assert.notStrictEqual(S.fs.projekt['todo.md'], 'klart');
  assert.strictEqual(git('git rm notes.txt'), "rm 'notes.txt'");
  assert.ok(!('notes.txt' in S.fs.projekt));
  assert.match(out('git status'), /deleted: {4}notes\.txt/);
  assert.match(git('git reset --hard'), /^HEAD is now at 3f9c2a1/);
  no('git add finnsinte', /pathspec 'finnsinte' did not match any files/);
  no('git tag -d x', /tag 'x' not found/);
  S.cwd = ['recept'];
  no('git status', /not a git repository/);

  // Grenarna har egna commits och träd (formerna avlästa i git 2.55)
  for (const ps of [false, true]) {
    S = w.ps(ps);
    const P = () => S.fs.projekt;
    assert.strictEqual(git('git log --oneline'), '3f9c2a1 (HEAD -> main, origin/main, origin/HEAD) lägg till sök\n8b1d0e4 fixa menyn\n1a2b3c4 första versionen');
    assert.match(git('git switch dark-mode'), /^branch 'dark-mode' set up to track 'origin\/dark-mode'\.\nSwitched to a new branch 'dark-mode'$/);
    assert.ok('tema.css' in P());
    assert.match(git('git log --oneline -1'), /^9e8f7a6 \(HEAD -> dark-mode, origin\/dark-mode\) mörkt läge$/);
    assert.match(git('git diff main --stat'), /^ tema\.css \| 4 \+{4}\n 1 file changed, 4 insertions\(\+\)$/);
    assert.strictEqual(git('git switch main'), "Switched to branch 'main'\nYour branch is up to date with 'origin/main'.");
    assert.ok(!('tema.css' in P()));
    assert.strictEqual(git('git log main..dark-mode --oneline'), '9e8f7a6 (origin/dark-mode, dark-mode) mörkt läge');
    assert.match(git('git show dark-mode'), /\n {4}mörkt läge\n\ndiff --git a\/tema\.css b\/tema\.css\nnew file mode/);
    // merge: fast-forward med grenens riktiga filer, andra gången inget nytt
    assert.strictEqual(git('git merge dark-mode'), 'Updating 3f9c2a1..9e8f7a6\nFast-forward\n tema.css | 4 ++++\n 1 file changed, 4 insertions(+)\n create mode 100644 tema.css');
    assert.ok('tema.css' in P());
    assert.strictEqual(git('git merge dark-mode'), 'Already up to date.');
    assert.match(out('git status', ps), /ahead of 'origin\/main' by 1 commit\.\n {2}\(use "git push"[^\n]*\n\nnothing to commit/);
    assert.strictEqual(git('git push'), 'To github.com:du/projekt.git\n   3f9c2a1..9e8f7a6  main -> main');
    assert.match(git('git push'), /^Everything up-to-date/);
    // en ny gren utan commits har inget nytt
    git('git branch tom'); assert.strictEqual(git('git merge tom'), 'Already up to date.');
    assert.strictEqual(git('git branch -d tom'), 'Deleted branch tom (was 9e8f7a6).');
    // skilda historiker: olika rader slås ihop, samma rad ger konflikt
    git('git switch -c a'); wr('notes.txt', 'köp bröd\nlär dig terminalen\nring mormor'); git('git commit -am bröd');
    git('git switch main'); assert.match(P()['notes.txt'], /^köp mjölk/);
    no('git branch -d a', /^Error: error: the branch 'a' is not fully merged/);
    wr('notes.txt', 'köp mjölk\nlär dig terminalen\nring morfar'); git('git commit -am morfar');
    assert.match(git('git merge a'), /^Auto-merging notes\.txt\nMerge made by the 'ort' strategy\.\n notes\.txt \| 2 \+-/);
    assert.strictEqual(P()['notes.txt'], 'köp bröd\nlär dig terminalen\nring morfar');
    assert.match(git('git show'), /\nMerge: [0-9a-f]{7} [0-9a-f]{7}\nAuthor/);
    assert.deepStrictEqual(git('git log --oneline').split('\n').map(l => l.replace(/^\S+ (\(.*?\) )?/, '')), ["Merge branch 'a'", 'morfar', 'bröd', 'mörkt läge', 'lägg till sök', 'fixa menyn', 'första versionen']);
    git('git switch -c b'); wr('notes.txt', 'x'); git('git commit -am x'); git('git switch -'); wr('notes.txt', 'y');
    no('git merge b', /would be overwritten by merge:\n +notes\.txt/);
    no('git switch b', /would be overwritten by checkout:\n +notes\.txt/); assert.strictEqual(S.branch, 'main');
    git('git commit -am y');
    assert.match(git('git merge b'), /^Auto-merging notes\.txt\nCONFLICT \(content\): Merge conflict in notes\.txt\nAutomatic merge failed/);
    assert.strictEqual(P()['notes.txt'], '<<<<<<< HEAD\ny\n=======\nx\n>>>>>>> b');
    assert.match(out('git status', ps), /You have unmerged paths\.[^]*both modified: {3}notes\.txt/);
    no('git switch a', /cannot switch branch while merging/); no('git commit -m z', /unmerged files/);
    assert.strictEqual(git('git merge --abort'), ''); assert.strictEqual(P()['notes.txt'], 'y'); no('git merge --abort', /no merge to abort/);
    wr('app.log', 'min'); git('git merge b'); git('git merge --abort'); assert.strictEqual(P()['app.log'], 'min', 'abort rör inte andra ändringar'); assert.strictEqual(P()['notes.txt'], 'y'); git('git restore app.log');
    git('git merge b'); wr('notes.txt', 'xy'); git('git add notes.txt');
    assert.match(out('git status', ps), /All conflicts fixed but you are still merging/);
    assert.match(git('git commit'), /^\[main [0-9a-f]{7}\] Merge branch 'b'$/); assert.strictEqual(git('git merge b'), 'Already up to date.');
    // flytt i git show, ocommittade ändringar följer med vid byte, amend ger nytt id
    git('git mv todo.md att-gora.md'); git('git commit -m flytt');
    assert.match(git('git show'), /similarity index 100%\nrename from todo\.md\nrename to att-gora\.md$/);
    assert.match(git('git show --stat'), / todo\.md => att-gora\.md \| 0\n/);
    wr('README.md', 'ny'); assert.match(git('git switch b'), /^M {7}README\.md\nSwitched to branch 'b'$/); assert.strictEqual(P()['README.md'], 'ny');
    git('git switch main'); const id = S.commits[0].id; git('git commit --amend -m flytta'); assert.notStrictEqual(S.commits[0].id, id); assert.strictEqual(S.commits.length, 9);
    // push nekas efter amend på något som redan skickats, --force skriver över
    git('git push'); git('git commit --amend -m om'); assert.match(git('git push'), /\[rejected\] +main -> main \(non-fast-forward\)/); assert.match(git('git push --force'), /\(forced update\)$/);
    assert.match(git('git switch -c egen'), /Switched to a new branch 'egen'$/); assert.match(git('git push'), /has no upstream branch/);
    assert.match(git('git push -u origin egen'), /\[new branch\] +egen -> egen\nbranch 'egen' set up/); assert.match(git('git branch -a'), /remotes\/origin\/egen/);
    no('git diff nope', /ambiguous argument 'nope'/); no('git show nope', /ambiguous argument/); no('git switch -c q nope', /invalid reference: nope/); assert.ok(!S.branches.has('q'));
    // pull hämtar en commit första gången, sedan inget; en egen klon tål reset och grenbyte
    S = w.ps(ps); assert.match(git('git pull'), /^From github[^]*Updating 3f9c2a1\.\.7c8d9e0\nFast-forward[^]*create mode 100644 CHANGELOG\.md$/);
    assert.ok('CHANGELOG.md' in S.fs.projekt); assert.strictEqual(git('git pull'), 'Already up to date.');
    git('git clone https://github.com/octocat/budget.git'); S.cwd = ['projekt', 'budget']; git('git reset --hard'); git('git switch dark-mode');
    assert.ok('README.md' in S.fs.projekt.budget); assert.ok('.git' in S.fs.projekt.budget);
  }

  // Ledtråd: halva poängen för ett fallande block, samma som förut för ett landat, noll med hjälpkortet
  S = w.ps(false); S.H = 100;
  const blk = o => ({steps: [1], y: 0, ...o});
  assert.deepStrictEqual([{}, {hinted: true}, {hinted: true, landed: true}, {hinted: true, helped: true}].map(o => w.points(blk(o), 1, 1)), [20, 10, 5, 0]);

  // Varje svar i varje paket genom run() i en ny runda: blocket löses utan fel och något skrivs ut
  const el = {querySelector: () => ({}), remove: noop, classList: {add: noop, remove: noop}, style: {}};
  for (const ps of [false, true]) for (const T of TASKS) for (let k = 0; k < 5 && (!ps || T[5]); k++) {
    const mk = () => Object.assign(fill(T, x => x[k % x.length], ps), {step: 0, y: 0, lane: 0, landed: false, el});
    for (let a = 0; a < Math.max(...mk().steps.map(s => s.length)); a++) {
      w.ps(ps, T[0]);
      const b = mk(), raw0 = b.steps[0][0].raw;
      if (isSQL(raw0)) { // paketet SQL: öppna databasen, och ställ till det som blocket ska reda ut
        w.play(null, 'sqlite3 butik.db'); if (raw0 === 'ROLLBACK;') w.play(null, 'BEGIN;'); if (raw0.startsWith('.restore')) w.play(null, 'DELETE FROM kunder;');
        if (!w.can(b)) { assert.match(b.text, /^Flytta kunden/); continue; } // bor redan där: spelet släpper inte blocket
        if (OOPS[T[2]]) w.oops(b);
      }
      if (!w.can(b)) continue;
      for (const st of b.steps) {
        const raw = (st[a] ?? st[0]).raw.replace('{any}', 'x'), said = w.play(b, raw).filter(l => !String(l[1]).startsWith('# +'));
        assert.ok(!said.some(l => l[0] === 'err'), `${ps ? 'PS>' : '$'} ${raw}: ${said.map(l => l[1]).join(' / ')}`);
        assert.match(said.map(l => l[1]).join(''), /\S/, raw);
        assert.doesNotMatch(said.map(l => l[1]).join(' '), /undefined|NaN|\[object/, raw);
      }
      assert.strictEqual(b.step, b.steps.length, b.text);
    }
  }

  // ---------- SQL-paketet i spelet: felet händer, vägen ut löser blocken, och ett förstört läge går alltid att rädda ----------
  for (const ps of [false, true]) {
    const sql = (...l) => l.map(x => w.play(null, x).map(y => y[1]).join('\n')).at(-1), mk = (re, blk = {}) => Object.assign(fill(TASKS.find(t => t[0] === 'sql' && re.test(t[2])), x => x[0], ps), {step: 0, y: 0, lane: 0, landed: false, el}, blk);
    S = w.ps(ps, 'sql');
    assert.match(sql('SELECT * FROM kunder;'), ps ? /accepts argument .FROM./ : /SELECT: command not found/); assert.match(sql('sqlite3 butik.db'), /^SQLite version/); assert.match(sql('.tables'), /^kunder     ordrar$/);
    // utan ; händer inget, och Ctrl+C eller resten av satsen tar en vidare
    assert.match(sql('SELECT count(*)'), /väntar på resten/); assert.match(sql('FROM kunder;'), /│ +8 │/);
    // en okänd fil är en ny tom databas, inget fel
    sql('.quit', 'sqlite3 butk.db'); assert.match(sql('.tables'), /inga tabeller/); assert.ok(!('butk.db' in S.fs.projekt)); sql('.quit', 'sqlite3 butik.db');
    // Claude med BEGIN: ROLLBACK räddar, och inget nådde filen
    const file = S.fs.projekt['butik.db'];
    let b = mk(/skrev BEGIN först/); assert.ok(w.can(b)); w.oops(b); assert.strictEqual(new Set(S.sql.db.t.kunder.rows.map(r => r[2])).size, 1); assert.strictEqual(S.fs.projekt['butik.db'], file);
    w.play(b, 'select namn, ort from kunder;'); w.play(b, 'ROLLBACK;'); assert.strictEqual(b.step, 2); w.play(b, "UPDATE kunder SET ort = 'Kiruna';"); assert.strictEqual(b.step, 2, 'samma misstag löser inte blocket');
    // och nu är databasen förstörd på riktigt: ROLLBACK är för sent, nattens kopia fungerar
    assert.match(sql('ROLLBACK;'), /cannot rollback - no transaction is active/); let r = mk(/ingen transaktion är öppen/); assert.ok(w.can(r)); w.play(r, '.restore natt.db'); assert.strictEqual(r.step, 1); assert.strictEqual(S.fs.projekt['butik.db'], file);
    w.play(b, "update kunder set ort='Kiruna' where id=1;"); assert.strictEqual(b.step, 3, 'WHERE id = 1 är också Ada');
    // COMMIT på Claudes misstag gör ROLLBACK omöjligt: blocket ber om kopian i stället
    sql('.restore natt.db'); b = mk(/skrev BEGIN först/); w.oops(b); w.play(b, 'SELECT * FROM kunder;'); w.play(b, 'COMMIT;'); assert.strictEqual(b.steps[1][0].raw, '.restore natt.db'); w.play(b, '.restore natt.db'); assert.strictEqual(b.step, 2);
    // utan BEGIN: ROLLBACK ger fel, .restore räddar
    b = mk(/utan BEGIN/); w.oops(b); w.play(b, 'SELECT * FROM kunder;'); assert.match(w.play(b, 'ROLLBACK;').map(x => x[1]).join('\n'), /no transaction is active/); w.play(b, '.restore natt.db'); assert.strictEqual(b.step, 2);
    // .quit mitt i en transaktion kastar den, och en kopia gjord i skalet går att hämta
    sql('BEGIN;', 'DELETE FROM kunder;'); assert.match(sql('.restore natt.db'), /destination database is in use/); assert.match(sql('.quit'), /kastas allt sedan BEGIN/); sql(ps ? 'Copy-Item butik.db min.db' : 'cp butik.db min.db', 'sqlite3 butik.db'); assert.match(sql('SELECT count(*) FROM kunder;'), /8/);
    sql('DROP TABLE kunder;'); assert.match(sql('SELECT * FROM kunder;'), /no such table: kunder/); sql('.restore min.db'); assert.match(sql('SELECT count(*) FROM kunder;'), /8/); sql('.quit');
    assert.match(sql('sqlite3 butik.db "SELECT namn FROM kunder WHERE id = 1"'), /Ada/); assert.strictEqual(S.sql, undefined ?? null); assert.match(sql('sqlite3 notes.txt'), /file is not a database/); assert.match(sql('sqlite3 spel'), /unable to open/);
    // fel mapp, eller en överskriven kopia: räddningsblocket går ändå att lösa
    sql('cd ..', 'sqlite3 butik.db'); assert.match(sql('.tables'), /inga tabeller/); w.night(); r = mk(/ingen transaktion är öppen/); assert.ok(w.can(r)); w.play(r, '.restore natt.db'); assert.strictEqual(r.step, 1); assert.match(sql('SELECT count(*) FROM kunder;'), /8/);
    sql('DELETE FROM kunder;', '.backup natt.db'); w.night(); sql('.restore natt.db'); assert.match(sql('SELECT count(*) FROM kunder;'), /8/); sql('.quit', 'cd projekt');
    // fel visas med en pil under platsen, och ett skalkommando utan ; får en förklaring i stället för tystnad
    sql('sqlite3 butik.db'); assert.match(sql('SELECT * FORM kunder;'), /^Parse error near line \d+: near "FORM": syntax error\n {2}SELECT \* FORM kunder;\n {11}\^--- error here/m); assert.match(sql('exit'), /\.quit, med punkt/); assert.match(sql('.foo'), /unknown command/);
  }

  // ---------- genomläsningen 2026-12-23: fria kommandon som kraschade, tappade filer eller svarade fel ----------
  const go = (...lines) => lines.map(l => w.play(null, l).map(x => x[1]).join('\n')).at(-1), isDir = f => typeof S.fs.projekt[f] === 'object';
  // Ord som finns på varje objekt i JavaScript är vanliga ord. En fil som heter constructor stoppade varje kommando efter den, och git add la x på alla objekt.
  for (const ps of [false, true]) for (const word of ['constructor', 'toString', '__proto__', 'valueOf']) {
    S = w.ps(ps);
    for (const c of ['', '-v ', 'echo $', '$', 'ping ', 'Test-Connection ', 'Get-Command ', 'where.exe ', 'code ', 'type ']) assert.doesNotMatch(go(c === '-v ' ? word + ' -v' : c + word), /native code|\[object|is not a function/, c + word);
    S.fs.projekt[word + '.' + word] = 'x'; go('code ' + word + '.' + word);
    S = w.ps(ps); go('mkdir __proto__'); go(ps ? 'New-Item __proto__/lackt' : 'touch __proto__/lackt'); go('git add __proto__/lackt'); go('git add .');
    assert.strictEqual(/** @type {any} */ ({}).lackt, undefined, 'git add ändrar inte alla objekt');
    assert.match(go('git status'), /new file: +__proto__\/lackt/);
  }
  // Utan argument, eller med en adress utan http://: ett svar, ingen krasch (texterna avlästa i git 2.55, gh, npm och OpenSSH)
  for (const ps of [false, true]) {
    S = w.ps(ps);
    for (const c of ['npx', 'wget', 'wget example.com', 'wget -q', 'git clone', 'gh repo clone', 'scp', 'npm run', 'git switch', 'Out-File']) assert.doesNotMatch(go(c), /undefined|Cannot read|branch 'switch'/, c);
    assert.match(go('git clone'), /^fatal: You must specify a repository to clone\./); assert.match(go('git clone budget'), /^fatal: repository 'budget' does not exist/);
    assert.match(go('git switch'), /^fatal: missing branch or commit argument/); assert.match(go('git switch -c'), /^error: switch `c' requires a value/);
    assert.match(go('gh repo clone'), /^cannot clone: repository argument required/); assert.match(go('npm run'), /^\s*Lifecycle scripts included in projekt@1\.0\.0:\n  test\n/);
  }
  S = w.ps(false);
  assert.match(go('wget'), /^wget: missing URL/); assert.match(go('wget example.com'), /http:\/\/example\.com\nResolving example\.com\.\.\.[^]*Saving to: 'index\.html'/);
  assert.match(go('wget https://example.com/a/data.json'), /Saving to: 'data\.json'/);
  // En mapp skrivs aldrig över av en fil eller tvärtom, och cp av en mapp till en likadan slår ihop dem (avläst i GNU coreutils 8.32 och PowerShell 5.1)
  for (const [ps, c, re, left] of /** @type {[boolean, string, RegExp, string[]][]} */ ([
    [false, 'cat notes.txt | tee spel', /^tee: spel: Is a directory/, ['spel/', 'notes.txt']], [false, 'cat notes.txt | tee ~', /^tee: ~: Is a directory|^tee: \/home\/du: Is a directory/, ['spel/']],
    [false, 'mv spel notes.txt', /^mv: cannot overwrite non-directory 'notes\.txt' with directory 'spel'/, ['spel/', 'notes.txt']], [false, 'cp -r spel notes.txt', /^cp: cannot overwrite non-directory 'notes\.txt' with directory 'spel'/, ['notes.txt']],
    [false, 'mv notes.txt notes.txt', /^mv: 'notes\.txt' and 'notes\.txt' are the same file/, ['notes.txt']], [false, 'cp notes.txt .', /^cp: 'notes\.txt' and '\.\/notes\.txt' are the same file/, ['notes.txt']],
    [true, 'Get-Content notes.txt | Out-File spel', /^Out-File : Access to the path 'C:\\Users\\du\\projekt\\spel' is denied\./, ['spel/']], [true, 'Get-Content notes.txt | Set-Content spel', /^Set-Content : Access to the path/, ['spel/']],
    [true, 'Copy-Item spel notes.txt -Recurse', /^Copy-Item : Container cannot be copied onto existing leaf item\./, ['notes.txt']], [true, 'Move-Item spel notes.txt -Force', /^Move-Item : Cannot create a file when that file already exists\./, ['spel/', 'notes.txt']],
    [true, 'Copy-Item notes.txt notes.txt', /^Copy-Item : Cannot overwrite the item C:\\Users\\du\\projekt\\notes\.txt with itself\./, ['notes.txt']]])) {
    S = w.ps(ps); assert.match(go(c), re, c);
    for (const f of left) assert.strictEqual(isDir(f.replace('/', '')), f.endsWith('/'), `${c}: ${f}`);
    assert.ok(!Object.hasOwn(S.fs, 'undefined'), c);
  }
  S = w.ps(true); go('Get-Content todo.md | Set-Content NOTES.TXT'); assert.strictEqual(S.fs.projekt['notes.txt'], S.fs.projekt['todo.md'], 'samma fil oavsett skiftläge'); assert.ok(!('NOTES.TXT' in S.fs.projekt));
  S = w.ps(false); go('mkdir q', 'mkdir q/notes.txt'); assert.match(go('cp notes.txt q'), /^cp: cannot overwrite directory 'q\/notes\.txt' with non-directory/); assert.match(go('mv notes.txt q'), /^mv: cannot overwrite directory/);
  go('mkdir q/spel', 'touch q/spel/egen.txt'); assert.match(go('mv spel q'), /^mv: cannot move 'spel' to 'q\/spel': Directory not empty/);
  go('cp -r spel q'); assert.deepStrictEqual(Object.keys(S.fs.projekt.q.spel).sort(), ['egen.txt', 'highscore.txt', 'spel.py']);
  go('mkdir q/musik'); go('mv musik q'); assert.ok(!('musik' in S.fs.projekt) && 'lista.txt' in S.fs.projekt.q.musik, 'en tom mapp får ersättas');
  S = w.ps(true); go('Move-Item notes.txt TODO.MD -Force'); assert.ok(!('TODO.MD' in S.fs.projekt) && /mjölk/.test(S.fs.projekt['todo.md']), 'filen byter inte skiftläge');
  // Spara i editorn när filen hunnit bli en mapp
  S = w.ps(false); w.save('projekt/notes.txt', 'ny'); assert.strictEqual(S.fs.projekt['notes.txt'], 'ny'); go('rm notes.txt', 'mkdir -p notes.txt/kvar'); w.save('projekt/notes.txt', 'nyare'); assert.deepStrictEqual(S.fs.projekt['notes.txt'], {kvar: {}});
  // git restore och checkout -- på . och på mappar hämtar varje fil ur index, även när mappen är borta (git 2.55); förut hände ingenting
  for (const ps of [false, true]) for (const c of ['git restore .', 'git restore spel', 'git checkout -- .', 'git checkout spel']) {
    S = w.ps(ps); const was = structuredClone(S.fs.projekt.spel); go(ps ? 'Remove-Item spel -Recurse' : 'rm -r spel');
    const said = go(c); assert.deepStrictEqual(S.fs.projekt.spel, was, c); assert.match(said, c === 'git checkout spel' ? /^Updated 2 paths from the index/ : /^# \(inget svar/, c);
    S.fs.projekt.spel['spel.py'] = 'x'; S.fs.projekt.spel.egen = 'ospårad'; go(c); assert.strictEqual(S.fs.projekt.spel['spel.py'], was['spel.py'], c); assert.strictEqual(S.fs.projekt.spel.egen, 'ospårad', c);
    assert.match(go('git checkout notes.txt'), /^Updated 0 paths from the index/);
  }
  assert.match(go('git status'), /spel\/egen/); assert.doesNotMatch(go('git status'), /deleted|modified/);
  // git add, rm och restore med jokertecken: bash byter dem mot filnamn, annars letar git i hela trädet. -u tar bara det git redan känner till.
  for (const ps of [false, true]) {
    S = w.ps(ps); const st = () => go('git status').split('Changes not staged')[0];
    Object.assign(S.fs.projekt, {'a.txt': 'x', 'b.txt': 'y'}); S.fs.projekt.spel['spel.py'] = 'ny'; S.fs.projekt['notes.txt'] = 'ny';
    go('git add *.txt'); for (const re of [/new file: +a\.txt/, /new file: +b\.txt/, /modified: +notes\.txt/]) assert.match(st(), re); assert.doesNotMatch(st().split('Changes to be')[1], /spel/);
    go('git add *.py'); assert.match(st(), /modified: +spel\/spel\.py/);
    go('git restore --staged *.txt'); assert.doesNotMatch(st().split('Changes to be')[1], /\.txt/);
    assert.match(go('git add *.finnsinte'), /pathspec '\*\.finnsinte' did not match any files/);
    S = w.ps(ps); S.fs.projekt['a.txt'] = 'x'; S.fs.projekt['notes.txt'] = 'ny'; delete S.fs.projekt['todo.md'];
    assert.match(go('git add -u'), /^# \(inget svar/); assert.match(st(), /modified: +notes\.txt/); assert.match(st(), /deleted: +todo\.md/); assert.match(go('git status'), /Untracked files:[^]*a\.txt/);
    assert.match(go('git add'), /^Nothing specified, nothing added\./);
    S = w.ps(ps); go('git add *'); assert.match(go('git status'), /nothing to commit, working tree clean/);
    S = w.ps(ps); assert.match(go('git rm *.log'), /^rm 'app\.log'/); assert.ok(!('app.log' in S.fs.projekt));
  }
  S = w.ps(true); S.fs.projekt['notes.txt'] = 'ny'; go('git add NOTES.TXT'); assert.match(go('git status'), /Changes to be committed:[^]*modified: +notes\.txt/); assert.doesNotMatch(go('git status'), /NOTES\.TXT/);
  // .gitignore gäller också för git status och git add (avläst i git 2.55): otrackade filer den nämner syns inte och läggs inte till, -f går förbi. Världens .env är redan spårad.
  for (const ps of [false, true]) {
    S = w.ps(ps); S.fs.projekt.node_modules = {a: 'x'}; S.fs.projekt.spel.node_modules = {b: 'x'};
    assert.match(go('git status'), /nothing to commit, working tree clean/);
    go('git add .'); assert.match(go('git status'), /working tree clean/);
    assert.match(go('git add node_modules'), /^The following paths are ignored by one of your \.gitignore files:\nnode_modules\nhint: Use -f if you really want to add them\./); assert.match(go('git status'), /working tree clean/);
    S.fs.projekt['z.txt'] = 'z'; go('git add z.txt node_modules'); assert.match(go('git status'), /new file: +z\.txt/);
    S.fs.projekt.spel['ny.txt'] = 'x'; go('git add spel'); assert.match(go('git status'), /spel\/ny\.txt/); assert.doesNotMatch(go('git status'), /node_modules/);
    go('git add -f node_modules'); assert.match(go('git status'), /new file: +node_modules\/a/);
    S = w.ps(ps); S.fs.projekt['.env'] = 'API_KEY=ny'; assert.match(go('git status'), /modified: +\.env/); go('git add .env'); assert.match(go('git status'), /Changes to be committed:[^]*\.env/);
  }
  // Noll rader är noll rader, inte hela filen, och tail -n +2 efter en pipe hoppar över första raden (avläst i GNU coreutils 8.32 och PowerShell 5.1)
  { const b = shell(false), p = shell(true), all = b.out('cat notes.txt');
    for (const c of ['head -n 0 notes.txt', 'tail -n 0 notes.txt', 'head -0 notes.txt', 'tail -0 notes.txt', 'cat notes.txt | tail -n 0', 'cat notes.txt | head -n 0']) assert.strictEqual(b.out(c), '', c);
    for (const c of ['Get-Content notes.txt -Tail 0', 'Get-Content notes.txt -TotalCount 0', 'gc notes.txt -Head 0']) assert.strictEqual(p.out(c), '', c);
    for (const c of ['head notes.txt', 'tail notes.txt', 'tail -n +1 notes.txt', 'tail -n +0 notes.txt', 'cat notes.txt | tail', 'cat notes.txt | tail -n +0', 'tail -n 99 notes.txt']) assert.strictEqual(b.out(c), all, c);
    assert.strictEqual(p.out('Get-Content notes.txt'), all); assert.strictEqual(b.out('cat notes.txt | tail -n +2'), 'lär dig terminalen\nring mormor'); assert.strictEqual(b.out('cat notes.txt | tail -n 1'), 'ring mormor'); }
  // Sökvägar utanför repot (avläst i git 2.55): git add .. la en namnlös fil i världen, git mv notes.txt .. flyttade ut filen
  for (const ps of [false, true]) for (const [c, f] of [['add ..', '..: '], ['add ~', '~: '], ['rm ../recept', '../recept: '], ['restore ..', '..: '], ['checkout -- ..', '..: '], ['reset ..', '..: '], ['mv ../recept x', ''], ['mv notes.txt ..', '']]) {
    S = w.ps(ps); const said = go('git ' + c); assert.ok(said.startsWith('fatal: ' + f) && said.includes(`is outside repository at '${ps ? 'C:/Users/du' : '/home/du'}/projekt'`), c + ': ' + said);
    assert.deepStrictEqual([S.fs, S.index], [WORLD, WORLD], c);
  }
  // [ utan ] är vanlig text (bash 5.3), ett filnamn med [ går att använda, [ab] och [!ab] är klasser
  S = w.ps(false); for (const [f, v] of [['a1', ''], ['b1', ''], ['c1', ''], ['x[1', '']]) S.fs.projekt[f] = v;
  assert.match(go('ls ['), /ls: cannot access '\[': No such file or directory/); assert.match(go('cat foo['), /cat: 'foo\[': No such file or directory|cat: foo\[: No such file or directory/);
  assert.strictEqual(go('echo [x').split('\n')[0], '[x'); assert.strictEqual(go('echo x[*').split('\n')[0], 'x[1');
  assert.strictEqual(go('echo [ab]1').split('\n')[0], 'a1 b1'); assert.strictEqual(go('echo [!ab]1').split('\n')[0], 'c1'); assert.strictEqual(go('echo [z-a]1').split('\n')[0], '[z-a]1');
  S = w.ps(true); assert.doesNotMatch(go('ls ['), /regular expression/);
  // git clone: värdet efter --depth och -b är inte adressen (mappen hette https://github.com/a/b)
  for (const [c, d] of [['--depth 1 https://github.com/a/b', 'b'], ['-b dev https://github.com/a/c.git', 'c'], ['https://github.com/a/b.git --depth 1 egen', 'egen']]) { assert.match(go('git clone ' + c), new RegExp(`^Cloning into '${d}'`), c); assert.ok(isDir(d), c); }
  // ---------- runda 5, 2026-12-23: granskningen av dagens ändringar (allt avläst i git 2.55) ----------
  for (const ps of [false, true]) {
    // En klon i projekt är ett eget repo: pull, switch, merge och reset --hard i projekt raderade den
    const clone = 'git clone https://github.com/a/b.git', whole = {'.git': {HEAD: 'ref: refs/heads/main'}, 'README.md': '# b\n'};
    for (const c of [['git pull'], ['git switch dark-mode'], ['git switch dark-mode', 'git switch main'], ['git merge origin/dark-mode'], ['git reset --hard HEAD~1'], ['git stash']]) {
      S = w.ps(ps); go(clone); if (c[0] === 'git stash') S.fs.projekt['notes.txt'] = 'ny';
      const said = go(...c); assert.deepStrictEqual(S.fs.projekt.b, whole, c.join()); assert.doesNotMatch(said, / b\//, c.join());
      S.cwd = ['projekt', 'b']; assert.match(go('git status'), /working tree clean/, 'klonen är fortfarande ren: ' + c.join());
    }
    S = w.ps(ps); go(clone); S.fs.projekt['notes.txt'] = 'ny'; go('git commit -am y');
    assert.doesNotMatch(go('git show --stat'), / b\//); go('git switch dark-mode', 'git switch main'); assert.deepStrictEqual(S.fs.projekt.b, whole);
    delete S.fs.projekt.b; go('git reset --hard HEAD~1'); assert.ok(!('b' in S.fs.projekt), 'en raderad klon kommer inte tillbaka');
    S = w.ps(ps); go(clone); delete S.fs.projekt.b['.git']; S.fs.projekt.b.egen = 'x'; go('git reset --hard'); assert.deepStrictEqual(S.fs.projekt.b, {'README.md': '# b\n', egen: 'x'}, 'utan .git är klonen en vanlig mapp');
    // Orden efter --author, --grep, --since och -S är värden, inga grenar
    S = w.ps(ps);
    for (const c of ['--author Du', '--since "2 days ago"', '-S API']) assert.match(go('git log --oneline ' + c), /^3f9c2a1 /, c);
    assert.match(go('git log nope'), /ambiguous argument 'nope'/); assert.strictEqual(go('git log --oneline --max-count 1').split('\n').filter(l => /^[0-9a-f]{7} /.test(l)).length, 1);
    // git i ett rör: resten av röret får raderna
    const said = c => go(c).split('\n# rätt kommando')[0];
    assert.strictEqual(said(`git log --oneline | ${ps ? 'Select-Object -First 2' : 'head -2'}`).split('\n').length, 2);
    assert.strictEqual(said(`git branch -a | ${ps ? 'Select-String' : 'grep'} dark`), '  remotes/origin/dark-mode');
    S.fs.projekt['notes.txt'] = 'ny'; assert.strictEqual(said(`git status | ${ps ? 'Select-String' : 'grep'} modified`), '        modified:   notes.txt');
    // Eget repo med git init: första pushen skapar grenen på GitHub, förut "Everything up-to-date"
    S = w.ps(ps); go('mkdir ny', 'cd ny', 'git init'); S.fs.projekt.ny.f = 'x'; go('git add .', 'git commit -m start');
    assert.match(go('git push'), /has no upstream branch/); assert.match(go('git push -u origin main'), /\[new branch\] +main -> main\nbranch 'main' set up to track/);
    assert.match(go('git push'), /^Everything up-to-date/); assert.match(go('git status'), /up to date with 'origin\/main'/);
    S = w.ps(ps); go('mkdir ny', 'cd ny', 'git init'); S.fs.projekt.ny.f = 'x'; go('git add .', 'git commit -m start', 'gh repo create ny --public --source=. --push');
    assert.match(go('git push'), /^Everything up-to-date/);
    // git init i hemmappen: git add . la allt i en mapp som hette undefined
    S = w.ps(ps); S.cwd = []; go('git init', 'git add .'); for (const t of [S.fs, S.index, S.base]) assert.ok(!Object.hasOwn(t, 'undefined'));
    S.fs.x = '1'; assert.match(go('git add .', 'git status'), /new file: +x$/m); go('git reset --hard'); assert.ok('projekt' in S.fs && !('undefined' in S.fs));
    // Blocket "Slå ihop grenen" dras inte när git skulle vägra
    const mb = {pack: 'git', steps: [[{raw: 'git merge a'}]]};
    S = w.ps(ps); go('git branch a'); assert.ok(w.can(mb)); S.fs.projekt['notes.txt'] = 'ny'; go('git add notes.txt'); assert.ok(!w.can(mb));
  }
  // ---------- runda 4, 2026-12-23: förenklingar i git-världen som lärde ut fel (allt avläst i git 2.55 och GNU coreutils 8.32) ----------
  for (const ps of [false, true]) {
    const said = (...c) => go(...c).split('\n# rätt kommando')[0], ids = c => said(c).split('\n').filter(l => /^[0-9a-f]{7} /.test(l)).map(l => l.replace(/^\w+ (\([^)]*\) )?/, ''));
    // git log fil, --grep och --author väljer bland commits
    S = w.ps(ps); S.fs.projekt['notes.txt'] = 'ny'; go('git commit -am ett'); S.fs.projekt['todo.md'] = 'ny'; go('git commit -am tva'); S.fs.projekt.spel['spel.py'] = 'ny'; go('git commit -am tre');
    const root = ids('git log --oneline').at(-1);
    assert.deepStrictEqual(ids('git log --oneline notes.txt'), ['ett', root]); assert.deepStrictEqual(ids('git log --oneline -- todo.md'), ['tva', root]);
    assert.deepStrictEqual(ids('git log --oneline spel'), ['tre', root]); assert.deepStrictEqual(ids('git log --oneline -1 notes.txt'), ['ett']);
    assert.doesNotMatch(said('git log -p notes.txt'), /todo\.md/); assert.match(said('git log -p notes.txt'), /\+\+\+ b\/notes\.txt/);
    assert.deepStrictEqual(ids('git log --oneline --grep fixa'), ['fixa menyn']); assert.deepStrictEqual(ids('git log --oneline --grep=FIXA -i'), ['fixa menyn']);
    assert.strictEqual(said('git log --oneline --author Annan'), '# (inget svar: ingen commit matchar)'); assert.strictEqual(ids('git log --oneline --author Du').length, 6);
    assert.match(said('git log --grep "["'), /^fatal: command line, '\[': Invalid regular expression/);
    // git log > fil skriver filen, och efter ett rör också
    go('git log --oneline > ut.txt'); assert.match(S.fs.projekt['ut.txt'], /^\w{7} .*tre\n/); go('git branch >> ut.txt'); assert.match(S.fs.projekt['ut.txt'], /tre\n[^]*\n\* main$/);
    go(`git log --oneline | ${ps ? 'Select-Object -First 1' : 'head -1'} > en.txt`); assert.match(S.fs.projekt['en.txt'], /tre$/); assert.match(go('git log > spel'), ps ? /is denied/ : /^bash: spel: Is a directory/);
    // checkout <commit> -- fil och restore --source hämtar filen ur commiten
    const was = WORLD.projekt['notes.txt'], st = () => said('git status --short');
    S = w.ps(ps); S.fs.projekt['notes.txt'] = 'ny'; go('git commit -am ett'); go('git checkout HEAD~1 -- notes.txt'); assert.strictEqual(S.fs.projekt['notes.txt'], was); assert.strictEqual(st(), 'M  notes.txt');
    assert.match(said('git checkout HEAD notes.txt'), /^Updated 1 path from [0-9a-f]{7}$/); assert.strictEqual(S.fs.projekt['notes.txt'], 'ny');
    for (const c of ['--source HEAD~1', '--source=HEAD~1', '-s HEAD~1']) { S.fs.projekt['notes.txt'] = 'ny'; go(`git restore ${c} notes.txt`); assert.strictEqual(S.fs.projekt['notes.txt'], was, c); assert.strictEqual(st(), ' M notes.txt', c); }
    assert.match(go('git restore --source nope notes.txt'), /^fatal: could not resolve 'nope'/); assert.match(go('git checkout nope -- notes.txt'), /^fatal: invalid reference: nope/);
    assert.match(go('git checkout HEAD -- nope'), /^error: pathspec 'nope' did not match any file\(s\) known to git/); assert.match(go('git checkout HEAD -- ../x'), /outside repository/); assert.strictEqual(S.branch, 'main');
    // switch -C och checkout -B flyttar grenen hit, --create är -c
    S = w.ps(ps); assert.match(said('git switch -C ny'), /^Switched to a new branch 'ny'/); S.fs.projekt['notes.txt'] = 'ny'; go('git commit -am ett');
    assert.match(go('git switch --create ny'), /^fatal: a branch named 'ny' already exists/); assert.match(said('git switch --create ny2'), /^Switched to a new branch 'ny2'/);
    S.fs.projekt['todo.md'] = 'ny'; go('git commit -am tva'); assert.match(said('git switch -C ny'), /^Switched to and reset branch 'ny'/); assert.deepStrictEqual(ids('git log --oneline').slice(0, 2), ['tva', 'ett']);
    assert.match(said('git switch -C ny'), /^Reset branch 'ny'/); assert.match(said('git checkout -B ny HEAD~1'), /^Reset branch 'ny'/); assert.deepStrictEqual(ids('git log --oneline')[0], 'ett'); assert.strictEqual(S.fs.projekt['todo.md'], WORLD.projekt['todo.md']);
    go('git switch ny2'); assert.strictEqual(ids('git log --oneline')[0], 'tva', 'grenen man kom från är orörd');
    // stash -u tar med otrackade filer, och skriver inte över en som finns när den kommer tillbaka
    S = w.ps(ps); S.fs.projekt['notes.txt'] = 'ny'; S.fs.projekt['z.txt'] = 'z'; S.fs.projekt.mapp = {a: 'a'}; S.fs.projekt.node_modules = {b: 'b'};
    go('git stash'); assert.ok('z.txt' in S.fs.projekt); go('git stash pop'); assert.match(said('git stash -u'), /^Saved working directory/); assert.ok(!('z.txt' in S.fs.projekt) && !('mapp' in S.fs.projekt) && 'node_modules' in S.fs.projekt); assert.strictEqual(S.fs.projekt['notes.txt'], was);
    assert.doesNotMatch(said('git stash show'), /z\.txt/); assert.match(said('git stash show -u'), /z\.txt/);
    S.fs.projekt['z.txt'] = 'annat'; assert.match(go('git stash pop'), /z\.txt already exists, no checkout\nerror: could not restore untracked files from stash[^]*The stash entry is kept/); assert.strictEqual(S.fs.projekt['z.txt'], 'annat'); assert.strictEqual(S.stash.length, 1);
    go('git restore .'); delete S.fs.projekt['z.txt']; delete S.fs.projekt.mapp; assert.match(go('git stash pop'), /Dropped/); assert.strictEqual(S.fs.projekt['z.txt'], 'z'); assert.deepStrictEqual(S.fs.projekt.mapp, {a: 'a'}); assert.strictEqual(S.fs.projekt['notes.txt'], 'ny');
    // git status i gits ordning, inte i den ordning filerna skapades
    S = w.ps(ps); for (const f of ['ö.txt', 'b.txt', 'C.txt', 'a.txt']) S.fs.projekt[f] = 'x';
    assert.deepStrictEqual(st().split('\n'), ['?? C.txt', '?? a.txt', '?? b.txt', '?? ö.txt']);
    S.fs.projekt['todo.md'] = 'ny'; go('git add todo.md'); S.fs.projekt['notes.txt'] = 'ny'; S.fs.projekt.mapp = {a: 'a'}; assert.deepStrictEqual(st().split('\n').filter(l => !/\.txt$/.test(l) || /notes/.test(l)), [' M notes.txt', 'M  todo.md', '?? mapp/']);
    // merge -m: texten är meddelandet, inte grenen
    S = w.ps(ps); go('git switch -c g'); S.fs.projekt['g.txt'] = 'g'; go('git add g.txt', 'git commit -m g', 'git switch main'); assert.match(said('git merge --no-ff -m "slår ihop g" g'), /Merge made by/); assert.strictEqual(ids('git log --oneline')[0], 'slår ihop g');
    assert.match(go('git merge -m'), /^error: switch `m' requires a value/); assert.doesNotMatch(go('firebase use'), /project use/);
  }
  { const b = shell(false);
    for (const c of ['head -n -1 notes.txt', 'head --lines -1 notes.txt', 'head -n-1 notes.txt', 'cat notes.txt | head -n -1']) assert.strictEqual(b.out(c), WORLD.projekt['notes.txt'].split('\n').slice(0, -1).join('\n'), c);
    for (const c of ['tail -n -1 notes.txt', 'cat notes.txt | tail -n -1', 'tail -1 notes.txt']) assert.strictEqual(b.out(c), WORLD.projekt['notes.txt'].split('\n').at(-1), c); }
}

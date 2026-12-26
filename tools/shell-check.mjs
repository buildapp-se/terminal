// Jämför låtsasskalet (fake i index.html) med riktig Git Bash och Windows PowerShell 5.1. Kör lokalt på Windows: node tools/shell-check.mjs
// Varje ofarligt svar ur TASKS körs i en tillfällig kopia av låtsasvärlden, som är hemmapp så länge, och sedan i fake.
// Skriver ut skillnader i utskrift, mapp och filer. Exit 1 vid avvikelse. Det som ska skilja står i KNOWN. terminal.test.js kräver det inte.
import {readFileSync, writeFileSync, mkdirSync, mkdtempSync, readdirSync, rmSync, statSync, existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const src = html.slice(html.indexOf('/* pure:start'), html.indexOf('/* pure:end */'));
const {TASKS, WORLD, danger, fill, fake, tokenize, canon, look} = new Function(src + '; return {TASKS, WORLD, danger, fill, fake, tokenize, canon, look};')();

// Bara kommandon som läser, eller som skriver i mappen de står i. Allt annat (kill, curl, winget, git) hoppas över: listan är spärren, inte danger()
const SAFE = {
  bash: 'ls cd pwd mkdir touch cat rm rmdir mv cp head tail echo wc du sort uniq grep find sed node python',
  ps: 'Get-ChildItem Set-Location Get-Location New-Item Get-Content Remove-Item Rename-Item Move-Item Copy-Item Write-Output Set-Content Add-Content Measure-Object Sort-Object Select-Object Select-String Group-Object node python',
};
const safe = (raw, ps) => !danger(raw) && !/server\.js|spel\.py|tail -f|-Wait|--follow/.test(raw) // de här står kvar och väntar, eller är påhittade program
  && tokenize(raw, ps).every((t, i, a) => i && a[i - 1] !== '|' ? /^(cd|Set-Location)$/.test(a[0]) || !/^([~/\\]|[a-z]:|.*\.\.|.*\$)/i.test(t) : SAFE[ps ? 'ps' : 'bash'].split(' ').includes(t));

// Avsiktliga skillnader: [svar, skäl, vad som tas bort i båda utskrifterna innan de jämförs]. Resten av utskriften ska fortfarande stämma.
/** @type {[RegExp, string, (s: string) => string][]} */
const KNOWN = [
  [/^ls -\w*a/i, 'spelet sorterar dolda namn som Linux (punkten räknas inte), Git Bash lägger dem först', s => s.split(' ').sort().join(' ')],
  [/^du /, 'storlekarna är världens påhitt: 4,0K per fil, som ett vanligt Linux-filsystem', s => s.replace(/[\d.]+K \S+/g, 'K')],
  [/-Property Length -Sum/, 'testets filer har BOM och radslut som världens saknar', s => s.replace(/Sum : \d+/, 'Sum')],
  [/Sort-Object Count/, 'alla antal är 1, och ordningen mellan lika är inte bestämd i PowerShell 5.1', s => s.replace(/ 1 2026.*/, '')],
];

// Svar som inte går att köra i världen som den ser ut från början: musik är inte tom och ligger i projekt, todo.md finns redan, och sed har bara en typisk utskrift.
const NOTHERE = /^(rmdir|rm -d|Remove-Item) musik$|^(cd|Set-Location) \S+\/musik$|^(Rename|Move)-Item notes\.txt todo\.md$|^sed /;

// PowerShell 5.1 läser UTF-8 utan BOM som Windows-1252, så där får filerna en BOM
const write = (dir, tree, bom) => { mkdirSync(dir, {recursive: true}); for (const [n, v] of Object.entries(tree)) typeof v === 'string' ? writeFileSync(join(dir, n), bom + v + '\n') : write(join(dir, n), v, bom); };
const text = b => (b[0] === 0xFF && b[1] === 0xFE ? b.toString('utf16le') : b.toString('utf8')).replace(/^\uFEFF|\r|\0/g, '').trimEnd(); // > i PowerShell 5.1 skriver UTF-16, och >> gör det även i en UTF-8-fil (nollor mellan tecknen), vilket spelet inte visar
const read = dir => Object.fromEntries(readdirSync(dir).sort().map(n => { const p = join(dir, n); return [n, statSync(p).isDirectory() ? read(p) : text(readFileSync(p))]; }));
const flat = (tree, at = '') => Object.entries(tree).flatMap(([n, v]) => typeof v === 'string' ? [[at + n, v.trimEnd()]] : [[at + n + '/', ''], ...flat(v, at + n + '/')]);
// Storlek, ägare och tid är världens påhitt; kolumnbredd och radbrytning beror på fönstret. Orden, talen och ordningen ska stämma.
const words = s => s.replace(/\r/g, '').replace(/[dl-][rwxst-]{9}\S*\s.*?\d\d:\d\d(?=\s)/g, 'RÄTTIGHETER').replace(/([d-][a-z-]{5})\s+\d{4}-\d\d-\d\d\s+\d\d:\d\d\s+\d*/g, '$1').replace(/^total [\d.]+(K?)$/m, 'total$1').split(/\s+/).filter(Boolean).join(' ');

let bad = 0, n = 0, known = 0, skipped = 0;
for (const ps of [false, true]) {
  const seen = new Set();
  for (const t of TASKS) {
    if (ps && !t[5]) continue;
    const b = fill(t, a => a[0], ps);
    for (let alt = 0; alt < Math.max(...b.steps.map(s => s.length)); alt++) {
      const lines = b.steps.map(s => (s[alt] ?? s[0]).raw), raw = lines.join(ps ? '; ' : ' && ');
      if (seen.has(raw)) continue;
      seen.add(raw);
      if (!lines.every(l => safe(l, ps))) { skipped++; continue; }
      // Första mappen där svaret går att köra i spelet
      let r = null, fs, at;
      for (at of [['projekt'], ['projekt', 'server'], ['projekt', 'spel'], []]) try {
        fs = structuredClone(WORLD);
        let cwd = at, out = [];
        for (const s of b.steps) { const x = fake(fs, cwd, canon(tokenize((s[alt] ?? s[0]).raw, ps), ps, true), ps); if (!x) throw new Error('fake svarar inte'); cwd = x.cwd; out.push(...x.out); }
        r = {cwd, out: out.join('\n')};
        break;
      } catch { /* nästa mapp */ }
      if (!r && NOTHERE.test(raw)) { skipped++; continue; }
      if (!r) { bad++; console.log(`${ps ? 'PS>' : '$'} ${raw}\n  spelet svarar inte i någon mapp`); continue; } // räknades förut som överhoppat: en trasig fake gav "ok av 0 svar"
      n++;
      const home = mkdtempSync(join(tmpdir(), 'skal-'));
      try {
        write(home, WORLD, ps ? '\uFEFF' : '');
        if (ps) for (const d of ['.git', '.hemligt']) spawnSync('attrib', ['+h', join(home, 'projekt', d)]); // dolda på Windows, som PSHIDDEN
        const env = {...process.env, HOME: home, USERPROFILE: home, HOMEDRIVE: home.slice(0, 2), HOMEPATH: home.slice(2), MSYS2_ARG_CONV_EXCL: '*', PYTHONUTF8: '1', LC_ALL: 'en_US.UTF-8'};
        const opt = {cwd: join(home, ...at), env, encoding: /** @type {const} */ ('utf8'), timeout: 30000};
        const p = ps ? spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', `[Console]::OutputEncoding = [Text.Encoding]::UTF8; ${raw} | Out-String -Width 120; '@@' + (Get-Location).Path`], opt)
          : spawnSync('C:/Program Files/Git/bin/bash.exe', ['--noprofile', '--norc', '-c', `${raw}; echo "@@$(pwd -W)"`], opt);
        if (p.error) throw p.error;
        const [out, cwd] = (p.stdout + '').split('@@');
        rmSync(join(home, 'AppData'), {recursive: true, force: true}); // powershell.exe skapar den i en ny hemmapp
        const real = {out: words((p.stderr + out).replaceAll(home, 'C:\\Users\\du').replace(/\/tmp\/skal-\w+/g, '/home/du')), cwd: cwd.trim().replace(/\\/g, '/').slice(home.length + 1), files: flat(read(home))};
        const mine = {out: words(r.out), cwd: look(fs, r.cwd, ps).real.join('/'), files: flat(Object.fromEntries(Object.entries(fs)))};
        const only = (x, y) => x.filter(([k, v]) => !y.some(([k2, v2]) => k === k2 && v === v2)).map(([k]) => k).join(', ');
        const diff = [], [, , norm] = KNOWN.find(([re]) => re.test(raw)) ?? [];
        if (norm && real.out !== mine.out) { known++; real.out = norm(real.out); mine.out = norm(mine.out); }
        if (real.out !== mine.out) diff.push(`  riktigt: ${real.out.slice(0, 300)}\n  spelet:  ${mine.out.slice(0, 300)}`);
        if (real.cwd !== mine.cwd) diff.push(`  mapp: ${real.cwd} mot ${mine.cwd}`);
        const [a, c] = [only(real.files, mine.files), only(mine.files, real.files)];
        if (a || c) diff.push(`  filer bara på riktigt: ${a}\n  filer bara i spelet: ${c}`);
        if (!diff.length) continue;
        bad++;
        console.log(`${ps ? 'PS>' : '$'} ${raw}   (i ${at.join('/') || '~'})\n${diff.join('\n')}`);
      } finally { if (existsSync(home)) rmSync(home, {recursive: true, force: true}); }
    }
  }
}
console.log(`${bad ? `${bad} avvikelser` : 'ok: inga oväntade avvikelser'} av ${n} svar, ${known} med kända skillnader, ${skipped} överhoppade (inte i SAFE, farliga eller i NOTHERE)`);
process.exit(bad ? 1 : 0);

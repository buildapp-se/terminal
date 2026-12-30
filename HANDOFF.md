---
schemaVersion: 1
status: active
currentGoal: Spelet ./terminal som eget projekt på buildapp.se/terminal/
nextAction: Restlistan i BACKLOG (utkast-PR #1 stängd 2026-12-28, grenen ligger kvar)
blockers: []
reviewedAt: 2026-12-30
---
**2026-11-02:** kontaktadressen är nu `kontakt@buildapp.se` (förut `kontakt@orgutveckling.se`). Integritetstexten version 1.3.

# Handoff: ./terminal

**2026-12-29, SQL-paketet provat av någon annan än byggaren** (gren `prov/2026-12-29`, reviewedAt 2026-12-29, klar). Hela diffen `ce376a3` läst: inget nytt beroende, inget externt anrop, ingen ändrad CI. Fel i SQL-motorn, feltexterna, `?` i sökrutan och en återvändsgränd rättade, listan i BACKLOG under "Prov 2026-12-29". Verifierat lokalt: `terminal.test.js` (nya tester röda före), `typecheck.mjs`, `dcg-check.mjs`, `uicheck.js`, `stallcheck.js` (sql, fs), alla 28 uppgifter spelade med tangentbord i Chromium och WebKit, 393 och 1 280 px, båda skalen, och svaren lika med sqlite3 3.53.4. Skript i `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\prov-terminal\work\`. Inte provat: riktig telefon, skärmläsare.

**2026-12-28, SQL-paketet och Bits bubbla på telefon** (gren `kvot/2026-12-28`, reviewedAt 2026-12-28, klar). Nytt paket med 28 uppgifter i `sqlite3`, se CONTEXT. `DANGER` varnar nu också för UPDATE utan WHERE, och `?` i sökrutan förklarar inklistrad SQL. Bubblan och ägget täcker inte längre loggen på telefon (BACKLOG). Verifierat: `terminal.test.js`, `typecheck.mjs`, `dcg-check.mjs` (1 141 rader), `uicheck.js` (16 kontroller, 393 och 1280 px, båda skalen), `stallcheck.js` (alla paket, SQL med satser som förstör databasen), skärmbilder 393 och 1280 px. `shell-check.mjs` kördes inte: `fake` är orörd.

**2026-10-28, granskningens a11y- och UX-fynd fixade.** Kontrast, `#pet`-namnet, klickytor (44 px under 700 px), `<main>` och rubriklösa sektioner; på köpet `aria-valuenow` på draglisten, dold förhandsflik som visades tom, skalvalet 24 px på dator och lekytans lampor. axe 0 överträdelser lokalt på 390 och 1280 px (även best-practice), Fitts 0 under 44 px på 390 px. Kvar i BACKLOG: renderblockerande typsnitt och gmail i historiken.

**2026-10-28, Audits-kolumnerna ifyllda.** Secrets, Actions, UX och WCAG med aifabrikens `audit-run.mjs`; OG image, Markup (W3C nu, länkar med GET), Lighthouse (Chrome DevTools MCP, mobil, plus prestandaspår), Git history och Search Console (gsc MCP) för hand; TLS via SSL Labs-API:t. Mutation hoppades över: ingen package.json eller Stryker-uppsättning, inte snabbt. Fynd i BACKLOG under "Granskning 2026-10-28" (kontrast, `#pet`-etikett, klickytor, main-landmärke, gmail i historiken). Inga kodändringar.

**2026-10-18, licens.** GPL-3.0 (`LICENSE`, texten från GitHubs licens-API) och en `README.md` för den publika repo-sidan, på Patriks begäran.

**2026-10-17 kväll, efter Patriks speltest.** dcg 0.15.3: `DANGER` följer nya regelnamn (PowerShell-raderna `core.filesystem:powershell-remove-item-recursive`, `branch -d` `core.git:branch-delete`), `dcg-check` överens om 1 006 rader. Kugghjulet ritat med kuggar (såg ut som en sol), ljudvalen på en rad. `land()` räknar om blockets höjd, annars hamnade svaret under kanten. Hjälpkortet och inställningarna säger hur de öppnas. Kedjor: `STEPTEXT` + `chainParts` ger ett block per steg efter varandra (nästa släpps när steget före är löst, så a && b && c på en rad löser alla), samlat block med "steg x av y" och långsammare fall från nivå svårighet + 2. OG-bild `og.png` med taggar, genereras med `tools/og.cjs`. `node app.js` som Patrik fick fel på gick inte att återskapa: blocket med app.js ger rätt. Verifierat: `terminal.test.js`, hela Playwright-sviten, `landed.js`, `split-game.js`, `combo-game.js` i scratchpad.

**2026-10-17, andra agentomgången (prioritet 3).** E: `DANGER`-tabellen ersätter `PET_FEAR`, Bit säger "Här hade dcg stoppat Claude: … Säkrare: …", ⚠ på farliga block, `tools/dcg-check.mjs` mot riktiga dcg. F: Vad Claude gör ombyggt ur 2 520 Claude Code-loggar (23 uppgifter, inga hemligheter in i spelet, kontrollerat med sökning i diffen). G: klickbara lampor, port 3000 ledig efter kill (`nodeGone`, flaggan i `S.env['?killed']`), piratlapp, riktig `git diff` (`udiff`). Krockar F/G i `OUT` lösta för hand (F:s ps | grep, get-ciminstance, netstat följer `nodeGone`), E/test-importraden ihopslagen. Verifierat: `terminal.test.js`, hela Playwright-sviten, agenternas egna skript mot main, `gone.js` (node borta i båda skalen), dcg-check.

**2026-10-17, prioritetslistan med fyra agenter.** Patrik bad om en priolista och att dela ut jobbet. Brain: ljudmotor i inställningarna (`?ljud=`), fria giltiga kommandon visar utskrift men räknas som fel (mellanläge, låst beslut kvar), högst nivå + 1 fallande block och `maxLvFor` 7 (låst beslut omprövat, Patrik ja), Bit varnar när ett fritt kommando gör ett block olösbart, `explain` säger när bara något saknas, färre Lista filerna, paketen i svårighetsordning. Agenter i egna worktrees, sammanslagna efter granskning: A likvärdiga former i rättningen, B git-världen som riktig git plus staging/stash/reset, C låtsasskalet (PS-uttryck, Windows-program, bash), D mobil och småfel. Två testkonflikter (båda sidor behölls). Verifierat efter varje sammanslagning: `terminal.test.js`, alla Playwright-skript i sessionens scratchpad samt B:s och C:s egna kontroller mot main. Worktrees ligger kvar i `.claude/worktrees/` (ignorerat).

**2026-10-17, Bit i panelen och Antigravitys granskning.** Bit bor i ett sidofält till höger från 1 000 px (`9bce473`), med lampor, mätare och etiketterad logg; mobilen har kvar hörnet. Antigravity (gemini-4-argon-high, plan-läge i sandlåda, 14 min) granskade `4caaf67`; rapporten kontrollerades mot koden, ett påstående var fel (`-Conmanmad` godkändes inte). Åtgärdat: rättningen (`powershell -c`, `\` i sökvägar efter program i PowerShell, långa flaggor med värde, `-D` på flera grenar, `-m "- text"`), låtsasskalet (`Select-String | Measure-Object` räknade luftraderna, `ii`/`start` gav "cmdlet undefined", `> fil` efter en pipe, `Measure-Object -Line` hoppar över tomma rader, `git commit -am` visade inte meddelandet, `$?` efter syntaxfel), dubbel-Tab i PowerShell kraschade, landade kedjeblock visade fel steg, brunnen kunde krympa till noll (game over) när redigeraren drogs ner, fokusfällor, README dold för skärmläsare, Bit hoppade över stadier och föreslog ogiltiga flaggor, nollornas kontrast. Resten i BACKLOG. Verifierat: `terminal.test.js` med nya regressionstester, Playwright (`fixes.js`, `petgame.js`, `browser.js`).

**2026-10-17, Bit och Tab.** Terminaldjuret Bit (Patriks idé, binärräkningen och 0000-formen hans), Tab-komplettering och fyra fel som lärde ut fel (`4caaf67`). Speltestaren (en subagent) hittade inga krascher; resten av fynden i BACKLOG. En Antigravity-granskning av hela projektet kördes på `4caaf67` (`review-lane.mjs`, kopia av aifabrikens `tools/owasp-lane.mjs`). Verifierat: `terminal.test.js` (nu även att hela skriptet går att tolka, efter ett syntaxfel som bara webbläsaren såg), Playwright 1280 och 390 px (kläckning, binärräknare, sparning, Tab, rädsla, klapp, blicken, inga JS-fel).

**2026-10-17, testagenternas småfynd.** Allt i BACKLOG-avsnittet åtgärdat (`5616bec`): låtsasskalet kan globbar, variabler, find/grep/tree, nano och code öppnar redigeraren, PowerShell-parametrarna och fyra riktiga buggar (Move-Item in i mapp, New-Item -ItemType Directory gav fil, echo $PATH, ls -l i PowerShell). Små paket upprepade samma tre uppgifter på låg nivå (Patrik: ping fyra gånger); `maxLvFor` rotfix. winget står kvar i båda skalen med förklaring i bash. Verifierat: `terminal.test.js` (med mutationskoll på spärren) och Playwright i Chromium på 1280 och 390 px (meny, historik, syntaxfel, $?, which, man, nano, smala tabeller, inga JS-fel).

**2026-10-17, flytt till eget repo.** Spelet låg som `terminal.html` i `buildapp-se/ai`; nu `index.html` här, historiken kvar via `git filter-repo` (12 commits). Den gamla adressen togs bort, ingen vidarebefordran (aldrig länkad). `localStorage` delas med `/ai/` (samma ursprung), så topplista och skalval följde med. Egen dörr på `buildapp.se`. Struktur i `CONTEXT.md`.

**2026-10-17, nya paket och utskrifter.** Terminalvett och Cloudflare & Firebase, 15 uppgifter vardera (`d82d1e9`). Rätt svar utanför Filer & mappar visar nu en typisk utskrift (Patrik: rätt kommando visade inget). Debug-flikens fuskskämt larmar på riktigt (rött blink, siren, 999 999 i statusraden, sedan riktiga poängen). Små paket frös när alla uppgifter låg landade; rotfix i `draw`/`spawn` (`7fdb26d`). Verifierat: testet (146 uppgifter), `solveall.js` (varje uppgift i fem paket och båda skalen visar något), `alarmcheck.js`, `stallcheck.js` (7 paket, båda skalen, inga stopp), klick-, ägg-, quiz- och tildetesterna i scratchpad.

**2026-10-17, man och Get-Help.** Hjälpkortet går att öppna med riktiga hjälpkommandon i stället för klick: `man` i bash, `Get-Help`/`help`/`man` i PowerShell, med eller utan kommandonamn. Verifierat: `terminal.test.js` och `mancheck.js` (scratchpad) i Chromium, båda skalen, rätt block, okänt namn, bash `help` orörd.

**2026-10-17, småäggen.** vim-fällan, sl, sudo, Konami och kommandopaletten. `eggcheck.js` grönt i tre motorer.

**2026-10-17, VS Code-ramen.** Sidofält med riktiga vyer, README som flik, filer öppnas i redigeraren, dragbar panel. Klicktest `chromecheck.js` grönt i tre motorer.

**2026-10-17, quizläget.** Eget läge i menyn: tio frågor per paket ur `TASKS`, flerval åt båda hållen och para ihop, resultat och bästa per paket (`term-quiz`). Bossfrågan läser ai-quizet som förut (Patrik gillade dem); `git --help` med flera fungerar nu i PowerShell också. Spelet har egen `integritet.html`; ai:s text är version 2.8 och hänvisar hit. Verifierat i Chromium, Firefox och WebKit (`quizmode.js`) och i `terminal.test.js`.

**2026-10-17, formatera om datorn.** Påskägget byggt: krasch, ominstallation i fyra steg, ny nyckel `term-crash`, integritetstexten i ai-repot version 2.7. Verifierat i Chromium och Firefox (krasch, kvar efter F5, fel steg börjar om, ominstallation, Ctrl+F5, vanlig `rm -rf /` orörd).

**2026-10-17, bossfrågan.** Varje ny nivå ställer en fråga ur quizet på buildapp.se/ai; frågorna ligger sedan i dag i `ai/quiz-data.js`, som båda sidorna läser. Rätt svar ger en `clear`-laddning. Verifierat med `bosscheck.js` i Chromium och Firefox (nivå upp, frysta block, rätt, fel, inga upprepningar) och quizet oförändrat mot den publicerade versionen.

**2026-10-17, agentläge och paketet När agenten stannar.** `claude`, `codex`, `opencode` eller `gemini` mitt i en runda byter prompten mot agentens `>`: text går till agenten som tänker och svarar roligt utan att hjälpa, `!` kör skalet, Esc avbryter, `/exit` eller Ctrl+C två gånger går ut, och svarar man `y` på dess fråga rensas ett block innan användningsgränsen slår till. Nytt paket nummer 4, När agenten stannar: 18 uppgifter ur loggarna (logga in, pusha, merga, radera grenar, wrangler, winget, öppna filer, mellan skal) där förklaringen säger varför agenten stannade. Verifierat: testet (116 uppgifter), `agentcheck.js` och `stopcheck.js` i Chromium och Firefox, klicktestet i tre motorer.

**2026-10-17, VS Code-ramen klickbar.** Menyerna, sidofältet, flikarna, panelflikarna och fönsterknapparna gör något, alla med en lärdom: sök hittar kommandot för det du vill göra, PORTS lär ut Stop-Process, Ångra påminner om att rm saknar papperskorg. Hjälp ger 0 poäng för blocket i stället för att stänga ute rundan. Klicktest i Chromium, Firefox och WebKit (`chromecheck.js` i sessionens scratchpad): alla menyer, vyer, sök, påskägg, Esc, 0 poäng med hjälp, 390 px utan sidledsscroll.

**2026-10-17, före flytten.** Tre paket (Filer & mappar, Git & GitHub, Som Claude Code) plus Allt, 98 uppgifter, svar i bash och PowerShell 5.1, låtsasfilsystem, hjälpkort, topplista, två ljudmotorer plus lokala Lyria-spår. Tre testagenter (bash, PowerShell, en nyfiken spelare i webbläsaren) knäckte spelet samma dag; krascher, fusk, mobil och de största PowerShell-avvikelserna fixade (`db47b77`), hjälpen följer skalet (`ccf1962`), Ctrl+C kopierar markerad text (`588b547`). Resten av fynden står i `BACKLOG.md`.

## 2026-10-26: OWASP

OWASP-granskning (Gemini 3.8 Flash, granskad av Claude): highscores, quizresultat och husdjurets bits ur localStorage escapas eller tvingas till heltal innan de hamnar i innerHTML (`39dba14`), provat i Chromium med förgiftad localStorage.

## Verification

- `node terminal.test.js`: rättningen, alla svar i `TASKS` mot sig själva, låtsasskalet i båda skalen, testagenternas fynd.
- Webbläsare: Playwright i Chromium, Firefox och WebKit mot en lokal server (se `CONTEXT.md`).
- `node tools/typecheck.mjs`: `tsc` strict över hela skriptet (radnumren gäller `index.html`).

## Session: backloggsvep 2026-11-24 (gren `sweep/2026-11-24`, worktree `C:\dev\terminal-sweep-1124`), klar

Typkontroll utan byggsteg (BACKLOG P2): `tools/typecheck.mjs`, `tsconfig.json`, `tools/globals.d.ts`. 107 fel rättade i `index.html`, inga beteendeändringar. `noImplicitAny` kvar som P3 (cirka 1 400 platser). Skriptet flyttades inte till `terminal.js`, så utkast-PR #1 (kandidatgranskningen 2026-11-04) går fortfarande att slå ihop; den krockar bara där båda ändrat samma rad. Verifierat: typkontrollen, `terminal.test.js`, `stallcheck.js` (fs, git, stop, båda skalen) och ett röktest i Chromium mot både gamla och nya sidan.

## Session: djuppass 2026-11-24 (gren `deep/2026-11-24`, worktree `C:\dev\terminal-deep-1124`), klar

Omfång: P3 och oprioriterade BACKLOG-rader som går att verifiera utan Patrik, sedan mutationstest och UX-granskning av buildapp.se/terminal/. Rör inte PS-tabellerna, typsnitten eller `OUT`-testerna (utkast-PR #1 äger dem).

Gjort och pushat till `main`: dcg 0.16.0-reglerna i `DANGER`, `Select-Object -Skip`, pkill/killall, `git push origin HEAD`, `git diff --stat` och `git diff HEAD`, `git push origin --delete` och `git fetch --prune` som uppgifter i git-paketet (`S.gone`), `git branch -m/-M/-c/-C` (GitHubs `git branch -M main` gav fel), integritetssidans tillbakalänk 45 px. UX-granskningen (ux-audit, 390 och 1440 px) står i BACKLOG; Bits pratbubbla på telefon är Patriks val (P2). Mutation: Stryker på git-grenarna 79,75 till 94,79 % (Audits i `CONTEXT.md`), `udiff`/`diffCls` med handmutation. Verifierat: `terminal.test.js`, `tools/typecheck.mjs`, `dcg-check.mjs` (1 048 rader), `term-deletecheck.js` i scratchpad lokalt och live i båda skalen.

## Session: funktionspass 2026-11-24 (gren `feat/2026-11-24`, worktree `C:\dev\_wt\terminal-1124f`), klar

Omfång: öppna "Kvar" i BACKLOG som spelaren märker, utan Patriks val. Gjort: raden efter `powershell -Command` rättas som PowerShell (`-Force`, `spps`), findstr:s egna reguljära uttryck (avlästa i Windows findstr), fel text inom citattecken färgas röd (`lineParts`). Verifierat: `terminal.test.js` (nya tester röda före ändringen), `tools/typecheck.mjs`, Chromium mot lokal server. Inte gjort: de fem kommandona "Kvar ur underlaget" i När agenten stannar; `git worktree remove` kräver arbetsträd i git-världen (`gitWorld`, `gitOk`) för att inte lära ut fel, och skälen till att agenten stannar vid `codex mcp add`, `claude plugin install`, `wsl.exe -e bash -lc` och `MSYS_NO_PATHCONV=1` är inte belagda.

## Session: buggjakt 2026-11-24 (gren `hunt/2026-11-24`, worktree `C:\dev\_wt\terminal-1124h`), klar

Omfång: spela som eleven gör (390 och 1440 px, båda skalen, alla paket, quizet, bara tangentbord, konstig inmatning) och rätta buggar spelaren märker. Gjort: bossfrågan besvarades av en bokstav i nästa kommando (frågan kommer 700 ms efter nivån; `d` i `cd` svarade d), nu räknas en bokstav först efter 400 ms utan tangenttryck. Shift+Tab lämnar kommandoraden (förut fångade raden både Tab och Shift+Tab, så läget quiz och andra knappar gick bara att nå med mus); Tab kompletterar som förut. Verifierat: `terminal.test.js`, `tools/typecheck.mjs`, Playwright i Chromium lokalt (`boss-typing.js` röd före och grön efter, `kbd.js` röd före och grön efter på 390 och 1440 px, skripten i `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\hunt-terminal\`). Inte gjort: `echo` med streck (BACKLOG).

## Session: andra buggjakten 2026-11-24 (gren `hunt2/2026-11-24`, worktree `C:\dev\_wt\terminal-1124k`), klar

Omfång: det som den första buggjakten inte gick igenom: sällsynta flöden (menyraden, DO-åtgärderna i alla lägen, inställningar, game over, integritetssidan), andra besöket med sparat läge, nät som inte svarar, länkar och siffror som ska stämma. Gjort: Bits hälsning efter tre dagar syntes aldrig, topplistans datum var UTC, "Plats 0" för 0 p, Avsluta i menyn kraschade och sparade rundan två gånger efter game over, Debug Console kastade under quiz och bossfråga, README:s antal, och den parkerade `echo` med streck (utom `echo 12,5` i PowerShell). Verifierat: `terminal.test.js` (nya tester röda före), `tools/typecheck.mjs`, `stallcheck.js` (fs, git, stop i båda skalen), Playwright i Chromium lokalt (`walk.js`, `return.js`, `menus.js`, `dos.js`, `echo.js` i `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\hunt2-terminal\`). Detaljer i BACKLOG.

## Session: fart-, a11y- och metadatapass 2026-11-25 (gren `speed/2026-11-25`, worktree `C:\dev\_wt\terminal-1125s`), klar

Omfång: mät spelet och integritetssidan live (390 px med 4x CPU och Slow 4G, 1440 px), axe i båda bredderna, metadata, billiga fixar. Typsnittsraden tas med exakt samma ändring som utkast-PR #1, så att PR:en fortfarande går att slå ihop utan konflikt där (provat med `git merge-tree`: bara den gamla HANDOFF-konflikten).

Gjort och live: typsnittsmallen utan blockering och en Consolas-reserv i JetBrains Monos mått (`JBM fb`, uppmätt 1 200 mot 1 199,7 px på 100 tecken), stats.json-ytan, sökvägsraden och prompten med höjd innan skriptet kört (annars CLS 0,1244 på 1440 px när sidan målas tidigare), Open Graph på integritetssidan, favicon med mått. Siffror före och efter i BACKLOG under "Fartpass 2026-11-25" och Speed i `CONTEXT.md`. Verifierat: `terminal.test.js`, `tools/typecheck.mjs`, skripten i `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\speed-terminal\` (`measure.cjs` med axe, `prescript2.cjs`, `smoke.cjs`) lokalt och live. Kvar: spelets LCP på telefon styrs av det inbäddade skriptet (BACKLOG P3).

## Session: scenariojakt 2026-11-25 (gren `scen/2026-11-25`, worktree `C:\dev\_wt\terminal-1125c`), klar

Omfång: realistiska flöden i flera steg (två flikar, gårdagens sparade läge i stor mängd, en vecka hoptryckt med redigeraren, bredbyte mitt i rundan, lagring som försvinner), sedan typsnittet från egen server. Gjort: Bit tappade bitar med två flikar öppna, osparad text ur förra rundan sparades in i nästa, trasigt `term-crash` låste sidan, JetBrains Mono från egen server (siffror i BACKLOG under "Scenariojakt 2026-11-25"). Verifierat: `terminal.test.js`, `tools/typecheck.mjs`, skripten i `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\scen-terminal\` lokalt (röda före, gröna efter) och live (`fontcheck.cjs`: typsnittet laddat i båda vikterna med åäö; enda andra ursprunget är Cloudflare Web Analytics, se BACKLOG). Utkast-PR #1 krockar nu på typsnittsraderna i båda sidorna: ta main:s version.

## Session: P3-funktionspass 2026-11-25 (gren `p3/2026-11-25`, worktree `C:\dev\_wt\terminal-1125p`), klar

Omfång: öppna P3 och oprioriterade BACKLOG-rader som spelaren märker, utan Patriks val. Gjort: `git stash pop`/`apply` vägrar som git 2.55 när en fil i stashen har en ostagad ändring (förut skrevs ändringen över), `echo 12,5` i PowerShell skriver 12 och 5 på var sin rad (med citat är det text). Kontrollerat utan ändring: källkontrollens ruta växer i Firefox 157 (`field-sizing` stöds). Inte gjort: `git diff` mot en gren (grenarna delar `S.commits` och har inga egna träd, kräver en ny git-modell). Verifierat: `terminal.test.js` (nytt test rött före), `tools/typecheck.mjs`, `stallcheck.js` (fs, git, stop i båda skalen), skripten `stash.cjs`, `comma.cjs` och `scm.cjs` i `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\p3-terminal\` lokalt (röda före, gröna efter) och live.

## Session: webbläsarpass 2026-11-25 (gren `xb/2026-11-25`, worktree `C:\dev\_wt\terminal-1125x`), klar

Omfång: spelets flöden i WebKit (Playwright 1.64.1, iPhone 13-profilen) och Firefox 1440 px mot Chromium. Inga funktionella skillnader mellan motorerna. Gjort: kommandoraden 16 px på pekskärm (iOS zoomar fält under 16 px; texten syns ändå i 13 px via `#mirror`), `autocapitalize`/`autocorrect` av i de fyra andra skrivfälten. iOS är inte testat, bara WebKit på Windows. Verifierat: `terminal.test.js`, `tools/typecheck.mjs`, skripten i `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\xb-terminal\` (`ios.cjs` röd live före, grön efter). Detaljer i BACKLOG under "Webbläsarpass 2026-11-25".

## Session: preferens- och språkpass 2026-11-25 (gren `prefs/2026-11-25`, worktree `C:\dev\_wt\terminal-1125t`), klar

Omfång: svensk text i sidorna (stavning, särskrivning, decimalkomma, tusentalsavgränsare, tankstreck), sedan mörkt läge, reducerad rörelse, 200 % textzoom på 1280 och 390 px och forced colors med headless Playwright. Skripten i `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\prefs-terminal\`.

Gjort: integritetstexten 1.4 (Google Fonts-raden var fel sedan typsnittet flyttade till egen server), statusraden och integritetssidan utan sidledsscroll vid 200 % text på 390 px, draglistens fokus syns i forced colors, Bits nya loggrader glider inte in med reducerad rörelse. Den svenska texten hade inga fel att rätta. Verifierat: `terminal.test.js`, `tools/typecheck.mjs`, `prefs.cjs` (9 FAIL före, 26 PASS efter), `status.cjs` (statusraden oförändrad mot live vid vanlig storlek). Detaljer i BACKLOG under "Preferens- och språkpass 2026-11-25". Pushat till `main` (`55a5460`), men Pages-deployen gav HTTP 500 hos GitHub (githubstatus: Pages och Actions degraderade 2026-11-25 kl 16.55) och omkörningen gav 500 tre gånger: inte verifierat live. Nästa push eller `gh run rerun 45649192327 --failed` deployar.

## Session: funktionspass 2026-12-02 (gren `feat/2026-12-02`, worktree `C:\dev\_wt\terminal-1202a`), klar

Omfång: godkända förslag i `elwyn-dash/docs/proposals.json` (tio för terminal, inget besvarat, så inget byggt ur dem), sedan öppna BACKLOG-rader som spelaren märker och som går att bygga utan Patriks val. Gjort: `git stash pop`/`apply` slår ihop stashen med en fil som stagats under tiden, och ger konflikt med gits markörer när det inte går ihop (förut skrevs det stagade över); detaljer i BACKLOG under "Mer git i världen". Verifierat: `terminal.test.js` (nytt test rött före), `tools/typecheck.mjs`, `tools/dcg-check.mjs`, `stallcheck.js` (fs, git, stop i båda skalen), `stashmerge.cjs` i `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\feat-terminal\` (rött mot `911dea1`, grönt efter) och förra passets `stash.cjs`. Inte gjort: övriga öppna rader kräver Patriks val (Bits bubbla på telefon, 13 px-fälten, analysen, ljudmotorn), en ny git-modell (diff mot gren) eller är underhåll som utkast-PR #1 äger.

Pushat till `main` (`c971b61`, `30efea7`) och live 2026-12-02: Pages-deployen gick igenom (körning 46846731974), `stashmerge.cjs` grön mot buildapp.se/terminal/. Samma deploy tog med preferenspasset från 2026-11-25 som fastnade på GitHubs 500: integritetssidan visar nu version 1.4 live (1.3 före pushen).

## Session: nattpass 2026-12-08 (gren `natt2/2026-12-08`, worktree `C:\dev\_wt\terminal-1208m`), klar

Omfång: BACKLOG hade inga öppna rader som går att bygga utan Patrik (resten är hans val, PR #1:s underhåll eller en ny git-modell), så spelet kördes headless som en elev i båda skalen och fynden rättades. Gjort: PowerShell-tabellerna var smala även på dator (`COLS` mättes till 20), `sort`/`uniq`/`wc -w` och Sort-Object/Group-Object/Measure-Object -Word visade en påhittad logg i stället för filens rader, `git revert` och andra riktiga git-kommandon gav "is not a git command", `git rm` och `git mv` gjorde ingenting. Detaljer och kvarvarande förenklingar i BACKLOG under "Nattpass 2026-12-08". Verifierat: `terminal.test.js` (nytt test rött före), `tools/typecheck.mjs`, `stallcheck.js`, skripten `sortcheck.cjs`, `gitcmd.cjs` och `gitrmmv.cjs` i `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\natt2-terminal\` (röda mot `6813560`, gröna efter), förra passens `stashmerge.cjs` och `stash.cjs` gröna.

Pushat till `main` (`e146b19`) och live 2026-12-08: Pages-körningen 48176153293 gick igenom, `sortcheck.cjs`, `gitcmd.cjs` och `gitrmmv.cjs` gröna mot buildapp.se/terminal/.

## Session: femte nattpasset 2026-12-08 (gren `natt5/2026-12-08`, worktree `C:\dev\_wt\terminal-1208q`), klar

Omfång: den öppna P3-raden om git rm/mv från `natt2`, sedan en headless runda i git-paketet. Gjort: `git mv` med flera källor in i en mapp, en mapp som rad per fil i status, diff och commit, flyttar som `rename {a => b}/fil (100%)` i commit-sammanfattningen, `git restore --staged` efter `git rm --cached` (förut pathspec-fel) och `git log -1`/`-n`/`--max-count` (förut alla commits). Detaljer i BACKLOG under "Nattpass 2026-12-08". Verifierat: `terminal.test.js` (nya tester röda före), `tools/typecheck.mjs`, `stallcheck.js`, `gitmulti.cjs` och `restorelog.cjs` i `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\natt5-terminal\` (röda före, gröna efter, båda skalen, 1440 och 390 px), `natt2`-passets `gitrmmv.cjs` och `gitcmd.cjs` och `stash.cjs` gröna.

Pushat till `main` (`771e789`) och live 2026-12-08: Pages-körningen 48180562346 gick igenom, `gitmulti.cjs` och `restorelog.cjs` gröna mot buildapp.se/terminal/.

## Session: sjunde nattpasset 2026-12-09 (gren `natt7/2026-12-09`, worktree `C:\dev\_wt\terminal-1209a`), klar

Omfång: den öppna P3-raden om flyttar i git (från femte nattpasset), sedan en headless runda i git-paketet. En Windows-omstart 01.29 avbröt första körningen; dess två commits och halvfärdiga ändring granskades och verifierades i sin helhet innan pushen. Gjort: `git mv` plus ändring är en flytt från 50 % likhet (status, commit-sammanfattningen, `git diff --staged` och `git diff HEAD`), `source directory is empty`, och `git ls-files`, `check-ignore`, `tag` och `blame` läser världen (förut "is not a git command", tomt eller påhittat). Detaljer och kvarvarande förenklingar i BACKLOG under "Nattpass 2026-12-08". Verifierat: `terminal.test.js` (nytt test för `ignoreRule`), `tools/typecheck.mjs`, `stallcheck.js`, `renamesim.cjs`, `gitread.cjs` och `diffhead.cjs` i `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\natt7-terminal\` (röda live mot `57dbe1c`, gröna lokalt, Chromium och WebKit, båda skalen, 360, 390 och 1440 px). Formerna avlästa i git 2.55.0.windows.3.

Pushat till `main` (`6b7b753`) och live 2026-12-09: Pages-körningen 48258141579 gick igenom, `renamesim.cjs`, `gitread.cjs` och `diffhead.cjs` utan fel mot buildapp.se/terminal/ utom att WebKit loggar ett åtkomstfel för Cloudflare Web Analytics-beaconen (`/cdn-cgi/rum`, inte spelets kod).

## Session: nionde nattpasset 2026-12-09 (gren `natt9/2026-12-09`, worktree `C:\dev\_wt\terminal-1209c`), klar

Omfång: BACKLOG hade inga öppna rader som går att bygga utan Patrik utom de som kräver en ny git-modell (diff mot gren, `git merge` utan nytt) och underhåll som utkast-PR #1 äger, så paketen Terminalvett, Vad Claude gör och Cloudflare & Firebase spelades headless som elev i båda skalen. Gjort: `true`/`false`/`:` i bash och `$true`/`$false` i PowerShell, nätverkskommandona svarar för värden man skrev och ping visar så många svar som statistiken säger, `node -e`/`-p`, `python -c` och `bash -c` kör koden, curl/wget/Invoke-WebRequest mot port 3000 misslyckas efter `kill 4821`, och `wrangler`/`firebase`/`npx --version` är versionsfrågor. Detaljer i BACKLOG under "Nionde nattpasset 2026-12-09". Verifierat: `terminal.test.js` (nya tester röda före), `tools/typecheck.mjs`, `stallcheck.js` (vett, all, fs, cc i båda skalen), skripten i `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\natt9-terminal\` (röda live mot `f7d5fba`, gröna lokalt i Chromium och WebKit, 360, 390 och 1440 px).

Pushat till `main` (`6d65abc`) och live 2026-12-09: Pages-körningen 48267865088 gick igenom, `truefalse.cjs`, `nethost.cjs`, `evalcode.cjs`, `curldead.cjs` och `versions.cjs` gröna mot buildapp.se/terminal/.

## Session: elfte nattpasset 2026-12-09 (gren `natt11/2026-12-09`, worktree `C:\dev\_wt\terminal-1209e`), klar

Omfång: den öppna P3-raden om flyttar i git (girig parning, rader över 64 byte, `@@`-sammanhanget), sedan en headless runda kring diff och stash. Gjort: `@@`-raderna har gits funktionssammanhang, flyttar paras med det mest lika paret först, långa rader delas i bitar om 64 byte i likheten, och `git stash show`/`drop`/`clear` gör som git 2.55 (förut pushens text). Detaljer i BACKLOG under "Nattpass 2026-12-08" och "Elfte nattpasset 2026-12-09". Hittat men inte rättat: `git show` och `git log -p`/`--stat` (BACKLOG). Verifierat: `terminal.test.js` (nya tester röda före), `tools/typecheck.mjs`, `stallcheck.js` (git), skripten i `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\natt11-terminal\` (röda live mot `2e6737d`, gröna lokalt i Chromium, WebKit och Firefox), förra passens `renamesim.cjs`, `diffhead.cjs`, `gitread.cjs`, `stash.cjs` och `stashmerge.cjs` gröna. Formerna avlästa i git 2.55.0.windows.3.

Pushat till `main` (`8b799f6`) och live 2026-12-09: Pages-körningen 48272559526 gick igenom, `hunkctx.cjs`, `renamebest.cjs`, `longline.cjs` och `stashshow.cjs` utan fel mot buildapp.se/terminal/ utom att WebKit loggar ett åtkomstfel för Cloudflare Web Analytics-beaconen (`/cdn-cgi/rum`, inte spelets kod).

## Session: tolfte nattpasset 2026-12-09 (gren `natt12/2026-12-09`, worktree `C:\dev\_wt\terminal-1209f`), klar

Omfång: de två öppna raderna från elfte nattpasset, `git show` och `git log -p`/`--stat`. Körningen dog vid hårdomstarten 14.20 med ändringen ocommittad; den granskades i sin helhet, verifierades och slutfördes i ett uppsamlingspass samma dag. Gjort: `git show` (HEAD-former, id, `--stat`, gits fel för okänd ref) och `git log -p`/`--stat` med diffen mot föräldern; de tre första commitsen visar bara huvudet (val, se BACKLOG under "Elfte nattpasset 2026-12-09"). Verifierat: `terminal.test.js`, `tools/typecheck.mjs`, `stallcheck.js` (git), `gitshow.cjs` i `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\natt12-terminal\` (rött live mot `47ee1c7`, grönt lokalt i Chromium, WebKit och Firefox), elfte passets `stashshow.cjs`, `hunkctx.cjs` och `renamebest.cjs` gröna. Ute 2026-12-09 14.33: `a4dcdd2` på `main`, Pages byggd; `gitshow.cjs` mot buildapp.se/terminal/ grönt utom en `pageerror` från Cloudflares RUM-beacon (`/cdn-cgi/rum`, CORS i WebKit 360 px), som inte hör till spelet.

## 2026-12-22: gammal gren sammanslagen

Testerna från grenen `compute/2026-12-02` (syntaxfel, komplettering, merge3) är sammanslagna till main. Bara tester, `node terminal.test.js` grön.

## Session: kvotpass 2026-12-23 (gren `kvot/2026-12-23`, worktree `C:\dev\_wt\terminal-1223a`), klar

Omfång: arbetslistan i `aifabriken/runs/2026-12-23-kvotbatch/uppgifter/terminal.md`. Gjort: egen svensk `404.html`, tester för `OUT`, `sample`, `gitWorld`, `changes` och `petTip` plus varje svar i varje paket (hela skriptet mot en DOM-attrapp), och en ny git-modell där varje gren har egna commits och filer (switch, merge med konflikt och `--abort`, push, pull, diff mot gren, `git show` med rename och `origin/main`). Inte gjort: `noImplicitAny` (488 rader bara i `pure`, krockar med utkast-PR #1). Detaljer, val och förenklingar i BACKLOG under "Kvotpass 2026-12-23". Verifierat: `terminal.test.js`, `tools/typecheck.mjs`, `tools/dcg-check.mjs`, `stallcheck.js`, skripten i `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\kvot-terminal\` (`branch.cjs` och `p404.cjs` röda live före, gröna lokalt; `diffgit.cjs` jämför slumpade flöden med riktig git 2.55).

## Session: kvotpass 2, 2026-12-23 (gren `kvot2/2026-12-23`, worktree `C:\dev\_wt\terminal-1223b`), klar

reviewedAt: 2026-12-23

Omfång: de fem godkända förslagen från 2026-12-02 och granskningsraderna. Gjort: ledtråd för halva poängen, `?` förklarar ett inklistrat kommando, Ctrl+R/A/E/U, tangentrad på telefon, `tools/shell-check.mjs`. Detaljer, val och det som är kvar i BACKLOG under "Kvotpass 2, 2026-12-23", mätningar i `CONTEXT.md` (Audits). Verifierat: `terminal.test.js`, `tools/typecheck.mjs`, `tools/dcg-check.mjs`, `tools/shell-check.mjs`, `stallcheck.js` (fs, git, vett), `feat.cjs` och `a11y.cjs` i `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\kvot2-terminal\` lokalt och live. Pushat till `main` (`0b58671`) och live 2026-12-23, Pages-körningen 51234545583. Inte provat: riktig telefon, skärmläsare. Utkast-PR #1 rör samma `index.html` och krockar mer nu.

## Session: kvotpass 3, 2026-12-23 (gren `kvot3/2026-12-23`, worktree `C:\dev\_wt\terminal-1223e`), klar

reviewedAt: 2026-12-23

Omfång: läs hela projektet och rätta det som är fel. Läst i sin helhet: `index.html`, `terminal.test.js`, `stallcheck.js`, båda ljudmotorerna, `integritet.html`, `404.html`, `README.md` och `tools/`. Inte läst: `LICENSE`, `fonts/` och bilderna. Elva fel rättade, ett per commit med test, listan i BACKLOG under "Genomläsning 2026-12-23". Verifierat lokalt: `terminal.test.js`, `tools/typecheck.mjs`, `tools/dcg-check.mjs`, `tools/shell-check.mjs`, `stallcheck.js` (fs, git, all), 96 000 slumpade kommandorader utan krasch eller trasig filvärld (samma prov gav 2 108 fynd på 31 829 rader i förra versionen) och ett flöde i headless Chromium i 393 och 1 280 px. Ingen separat granskare: verktyget för underagenter fanns inte, så diffen lästes om av samma session.

## Session: round 5 review, 2026-12-23 (gren `kvot5/2026-12-23`, worktree `C:\dev\_wt\terminal-1223j`), klar

reviewedAt: 2026-12-23

Omfång: oberoende granskning av dagens commits (`756ee75` till `a941b94`), hela kod- och testdiffen läst och samma kommandon körda i versionen före i dag och i dagens. Sex fel rättade, varav ett raderade klonade repon, listan i BACKLOG under "Runda 5". Inget återställt. Granskat utan fler fynd: ledtråden, `?` i sökrutan, Ctrl+R och radredigeringen, tangentraden (bara efterhärmad `visualViewport`), skrivskyddet mellan filer och mappar, jokertecken, `.gitignore`, `term-pet`, `404.html`. Verifierat lokalt: `terminal.test.js`, `tools/typecheck.mjs`, `tools/dcg-check.mjs`, `tools/shell-check.mjs`, `stallcheck.js` (fs, git), jämförelsen med riktig git (900 steg), 13 600 slumpade blocksvar i långa rundor, och `flow.cjs`, `feat.cjs` och `branch.cjs` i `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\kvot5-terminal\` i 393 och 1 280 px (`flow.cjs` röd live före).

## Session: runda 4, 2026-12-23 (gren `kvot4/2026-12-23`, worktree `C:\dev\_wt\terminal-1223t`), klar

reviewedAt: 2026-12-23

Omfång: spela som en användare och rätta det som märks, stänga de git-rader som stod som kvar, och testa det som inget test såg. Listan i BACKLOG under "Runda 4". Nytt i repot: `uicheck.js` (se `CONTEXT.md`). Verifierat lokalt: `terminal.test.js`, `tools/typecheck.mjs`, `tools/dcg-check.mjs`, `tools/shell-check.mjs`, `stallcheck.js` (fs, git, all), `uicheck.js` i Chromium, Firefox och WebKit, axe 0 fel (meny, spel, quiz i 393 och 1 280 px), `feat.cjs`, `flow.cjs` och `branch.cjs` från runda 5, 13 700 slumpade blocksvar utan trasig filvärld och jämförelsen med riktig git (`dg.cjs`). Skript i `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\kvot4-terminal\`. Ingen separat granskare: verktyget för underagenter fanns inte. Inte provat: riktig telefon, skärmläsare.

## Session: round 6, fault injection, 2026-12-26 (gren `kvot/2026-12-26`, worktree `C:\dev\_wt\terminal-1226c`), klar

reviewedAt: 2026-12-26

Omfång: ha sönder med flit: lagring som inte tar emot, trasig indata, kontroller som säger ok ändå, och farliga kommandon som sökrutans `?` inte varnar för. Gjort: varningar för fler farliga kommandon, `?` förklarar dubbelt så mycket av vanliga agentrader, resultatet säger när det inte sparades, bossfrågan tål en trasig quizfil, `shell-check` larmar när spelet inte svarar, `mv`/`cp`/`>>` säger vad de gör med en fil som finns. Listan i BACKLOG under "Runda 6". Alla godkända förslag i elwyn-dash är redan byggda. Verifierat lokalt: `terminal.test.js` (nya tester röda före), `tools/typecheck.mjs`, `tools/dcg-check.mjs`, `tools/shell-check.mjs`, `stallcheck.js` (fs, git, stop), `uicheck.js`, skärmbilder i 393 och 1 280 px. Inte provat: riktig telefon, skärmläsare.

Pushat till `main` (`74a1231`) och live 2026-12-26: Pages-körningen 51962446043 gick igenom, `uicheck.js` grön mot buildapp.se/terminal/.


## Session: mot Claude, 2026-12-29 (gren `forska3/2026-12-29`, worktree `C:\dev\_wt\terminal-1229f`), klar

reviewedAt: 2026-12-29

Omfång: ett nytt spelläge där du tävlar mot en simulerad Claude. Regler, tempo och avsteg i CONTEXT ("Mot Claude"), verifiering och kvar i BACKLOG ("Mot Claude 2026-12-29"). Ny lagringsnyckel `term-duel`, integritetstexten 1.5. Skript i `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\forska3-terminal\` (`sim.cjs` simulerar spelare för tempot, `play.cjs` spelar med tangenttryck, `shots.cjs` skärmbilder och axe). Inte provat: riktig telefon, skärmläsare.

## Session: prov av läget mot Claude, 2026-12-29 (gren `forska3-prov/2026-12-29`, worktree `C:\dev\_wt\terminal-1229fr`), klar

reviewedAt: 2026-12-29

Omfång: `9bae943` provad av någon annan än byggaren. Hela diffen läst: inget nytt beroende, inget externt anrop, ingen ändrad CI. Fynden och rättningarna står i BACKLOG ("Prov av läget mot Claude 2026-12-29"). Verifierat lokalt: `terminal.test.js`, `tools/typecheck.mjs`, `tools/dcg-check.mjs`, `uicheck.js`, `stallcheck.js`, dueller i realtid med tangenttryck i Chromium och WebKit, 393 och 1 280 px, båda skalen. Skript i `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\forska3-prov-terminal\`. Inte provat: riktig telefon, skärmläsare.

## Session: nya kommandon på blocket, 2026-12-29 (gren `forska6/2026-12-29`, worktree `C:\dev\_wt\terminal-1229i`), klar

reviewedAt: 2026-12-29

Omfång: första gången du möter ett kommando står det på blocket, andra gången bara namnet, sedan inget, plus räknaren "Du kan 4 av 32". Regler i CONTEXT ("Nya kommandon"), verifiering och kvar i BACKLOG. Ny lagringsnyckel `term-known`, integritetstexten 1.6. Skript i `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\forska6-terminal\` (`novice.cjs` spelar en runda genom att skriva av blocken, `axe.cjs`, `shots.cjs`). Inte provat: riktig telefon, skärmläsare.

## Session: prov av nya kommandon på blocket, 2026-12-29 (gren `forska6-prov/2026-12-29`, worktree `C:\dev\_wt\terminal-1229ir`), klar

reviewedAt: 2026-12-29

Omfång: `67afb8e` och `6b63908` provade av någon annan än byggaren. Hela diffen läst: inget nytt beroende, inget externt anrop, ingen ändrad CI. Fynden och rättningarna står i BACKLOG ("Prov av nya kommandon 2026-12-29"). Verifierat lokalt: `terminal.test.js`, `tools/typecheck.mjs`, `tools/dcg-check.mjs`, `uicheck.js` (27 kontroller, de sju om nya kommandon även i WebKit), `stallcheck.js` (fs, all). Skript i `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\forska6-prov-terminal\`. Inte provat: riktig telefon, skärmläsare.

## Session: blocken svarar på tangentbordet, 2026-12-30 (gren `forska10/2026-12-29`, worktree `C:\dev\_wt\terminal-1229n`), klar

reviewedAt: 2026-12-30

Omfång: bokstäverna på blocket tänds medan man skriver, kommandot flyger till blocket och poängen visas där. Regler i CONTEXT ("Blocket svarar"), verifiering och kvar i BACKLOG. Ingen ny lagringsnyckel. Skript i `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\forska10-terminal\` (`shots.cjs`, `edge.cjs`, `commit.cjs`). Inte provat: riktig telefon, skärmläsare, WebKit och Firefox.

## Session: prov av blocken som svarar, 2026-12-30 (gren `forska10-prov/2026-12-29`, worktree `C:\dev\_wt\terminal-1229nr`), klar

reviewedAt: 2026-12-30

Omfång: `7ef8e54` provad av någon annan än byggaren. Hela diffen läst: inget nytt beroende, inget externt anrop, ingen ändrad CI. Fynden och rättningarna står i BACKLOG ("Prov av blocken som svarar 2026-12-30"). Verifierat lokalt: `terminal.test.js`, `tools/typecheck.mjs`, `uicheck.js` (32 kontroller, de fyra om blocken även i WebKit), `stallcheck.js` (fs, git, sql, all). Skript i `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\forska10-prov-terminal\`. Inte provat: riktig telefon, skärmläsare, Firefox.


## Session: trädet reagerar på kommandona, 2026-12-30 (gren `forska13/2026-12-30`, worktree `C:\dev\_wt\terminal-1230d`), klar

reviewedAt: 2026-12-30

Omfång: filträdet öppet bredvid blocken på dator och en animation för vad varje kommando ändrade, en loggrad när trädet inte syns. Regler i CONTEXT ("Trädet reagerar"), verifiering och kvar i BACKLOG. Ingen ny lagringsnyckel. Skript i `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\forska13-terminal\` (`edge.cjs`, `axe.cjs`, `shots.cjs`, `s2.cjs` fryser animationen). Inte provat: riktig telefon, skärmläsare, Firefox.

## Session: prov av trädet, 2026-12-30 (gren `forska13-prov/2026-12-30`, worktree `C:\dev\_wt\terminal-1230dr`), klar

reviewedAt: 2026-12-30

Omfång: `a716ddf` provad av någon annan än byggaren. Hela diffen läst: inget nytt beroende, inget externt anrop, ingen ändrad CI. Fynden och rättningarna står i BACKLOG ("Prov av trädet 2026-12-30"). Verifierat lokalt: `terminal.test.js`, `tools/typecheck.mjs`, `tools/shell-check.mjs`, `uicheck.js` (35 kontroller, de tre om trädet även i WebKit), `stallcheck.js` (fs, git, sql, all). Skript i `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\forska13-prov-terminal\`. Inte provat: riktig telefon, skärmläsare, Firefox.

## Session: bonusblock, 2026-12-30 (gren `forska16/2026-12-30`, worktree `C:\dev\_wt\terminal-1230g`), klar

reviewedAt: 2026-12-30

Omfång: det tredje blocket och sedan vart sjunde ger en kort bonus. Regler i CONTEXT ("Bonusblock"), verifiering och kvar i BACKLOG. Ingen ny lagringsnyckel. På köpet: ett block som hinner ikapp ett annat väntar ovanför i stället för att landa i luften, och Bits logg går att rulla med tangentbordet. Skript i `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\forska16-terminal\` (`shots.cjs`, `play.cjs`). Inte provat: riktig telefon, skärmläsare, WebKit och Firefox.

## Session: prov av bonusblocken, 2026-12-30 (gren `forska16-prov/2026-12-30`, worktree `C:\dev\_wt\terminal-1230gr`), klar

reviewedAt: 2026-12-30

Omfång: `9693de7` provad av någon annan än byggaren. Hela diffen läst: inget nytt beroende, inget externt anrop, ingen ändrad CI. Fynden och rättningarna står i BACKLOG ("Prov av bonusblocken 2026-12-30"). Verifierat lokalt: `terminal.test.js`, `tools/typecheck.mjs`, `uicheck.js` (40 kontroller, de fem om bonusen även i WebKit). Skript i `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\forska16-prov-terminal\`. Inte provat: riktig telefon, skärmläsare, Firefox.
